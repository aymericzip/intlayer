import { readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import {
  applySourceEdits,
  collapseHtmlWhitespace,
  collectVariableNames,
  createComponentExtraction,
  createContentReader,
  findExistingContentCall,
  getExtractionIgnoreDirectives,
  getReadFieldNames,
  isImported,
  type FoundText,
  type ScriptNode,
  type SourceSpan,
  type TextPart,
  trimHtmlWhitespaceSpan,
} from '@intlayer/config/extract';
import type { Locale } from '@intlayer/types/allLocales';
import MagicString, { type SourceMap } from 'magic-string';
import { parse } from 'svelte/compiler';

export type ExtractedContent = Record<string, string>;

export type ExtractResult = {
  dictionaryKey: string;
  filePath: string;
  content: ExtractedContent;
  locale: Locale;
};

export type ExtractPluginOptions = {
  defaultLocale?: Locale;
  packageName?: string;
  filesList?: string[];
  shouldExtract?: (text: string) => boolean;
  onExtract?: (result: ExtractResult) => void;
  dictionaryKey?: string;
  attributesToExtract?: readonly string[];
  /** Decides which attribute values are copy, in place of `attributesToExtract`. */
  isTranslatableAttribute?: TranslatableAttributePredicate;
  extractDictionaryKeyFromPath?: (path: string) => string;
  generateKey?: (text: string, existingKeys: Set<string>) => string;
  /**
   * Field each text is already stored under in a dictionary, as generated →
   * stored name, so adding or moving a text never swaps translations.
   */
  getStableKeys?: StableKeysResolver;
  /** Replace only the texts overlapping this span (offsets of the file). */
  selection?: SourceSpan;
  /** Called with each text the extraction finds, selected or not. */
  onText?: (text: FoundText) => void;
};

/** Fields to rename, given the content extracted for a dictionary. */
export type StableKeysResolver = (
  dictionaryKey: string,
  content: ExtractedContent,
  reservedFields: ReadonlySet<string>
) => ReadonlyMap<string, string>;

export const shouldProcessFile = (
  filename: string | undefined,
  filesList?: string[]
): boolean => {
  if (!filename) return false;
  if (!filesList || filesList.length === 0) return true;

  const normalizedFilename = filename.replace(/\\/g, '/');
  return filesList.some((f) => {
    const normalizedF = f.replace(/\\/g, '/');
    return normalizedF === normalizedFilename;
  });
};

/** Whether the string `value` of `attributeName` on `elementName` is copy. */
export type TranslatableAttributePredicate = (
  elementName: string | undefined,
  attributeName: string,
  value: string
) => boolean;

type SvelteNode = ScriptNode & {
  start: number;
  end: number;
  /** Element or attribute name. */
  name?: string;
  /** Text with its entities decoded. */
  data?: string;
  expression?: ScriptNode | null;
  attributes?: SvelteNode[];
  children?: SvelteNode[];
  /** Attribute value: texts and expressions, `true` without a value. */
  value?: SvelteNode[] | boolean;
  /** Other branches of `{#if}`, `{#each}` and `{#await}`. */
  else?: SvelteNode | null;
  pending?: SvelteNode | null;
  then?: SvelteNode | null;
  catch?: SvelteNode | null;
};

/** Syntax tree of `svelte/compiler`, in the form Svelte 4 and 5 share. */
type SvelteAst = {
  html: SvelteNode;
  instance?: { start: number; content: ScriptNode } | null;
};

/** Elements whose text is code the browser runs, not copy. */
const RAW_TEXT_ELEMENTS = new Set<string | undefined>(['style', 'script']);

export const intlayerSvelteExtract = (
  code: string,
  filename: string,
  options: ExtractPluginOptions = {}
): {
  code: string;
  map?: SourceMap;
  extracted: boolean;
  dictionaryKey: string;
} | null => {
  const {
    defaultLocale = DEFAULT_LOCALE,
    packageName = 'svelte-intlayer',
    filesList,
    shouldExtract,
    onExtract,
    dictionaryKey: dictionaryKeyOption,
    attributesToExtract = [],
    isTranslatableAttribute,
    extractDictionaryKeyFromPath,
    generateKey,
    getStableKeys,
    selection,
    onText,
  } = options;

  if (!shouldProcessFile(filename, filesList)) return null;
  if (!filename.endsWith('.svelte') || !shouldExtract || !generateKey)
    return null;

  const ignoreDirectives = getExtractionIgnoreDirectives(code);

  if (ignoreDirectives.isFileIgnored) return null;

  let ast: SvelteAst;

  try {
    ast = parse(code) as unknown as SvelteAst;
  } catch (error) {
    console.warn(
      `Svelte extraction: Failed to parse Svelte AST for ${filename}`,
      error
    );
    return null;
  }

  // Script run for each instance, not `<script module>`. Its syntax tree holds
  // offsets of the whole file.
  const program = ast.instance?.content;
  const existingCall = program && findExistingContentCall(program);
  const dictionaryKey =
    existingCall?.key ??
    dictionaryKeyOption ??
    extractDictionaryKeyFromPath?.(filename) ??
    '';
  const extraction = createComponentExtraction({
    code,
    shouldExtract,
    generateKey,
    isOffsetIgnored: ignoreDirectives.isOffsetIgnored,
    reservedFields: existingCall && getReadFieldNames(code, existingCall),
    selection,
    onText,
  });

  /** Whether the `value` of `attributeName` on `elementName` is copy. */
  const isExtractedAttribute = (
    elementName: string | undefined,
    attributeName: string,
    value: string
  ): boolean =>
    isTranslatableAttribute
      ? isTranslatableAttribute(elementName, attributeName, value)
      : attributesToExtract.includes(attributeName);

  /** Extracts a text mixed with expressions (`Hello {name}`) as one. */
  const addMixedText = (
    nodes: SvelteNode[],
    start: number,
    end: number,
    prefix = ''
  ): boolean => {
    const parts: TextPart[] = [];

    for (const { type, data = '', expression } of nodes) {
      if (type === 'Text') {
        parts.push({ text: collapseHtmlWhitespace(data) });
      } else if (type === 'MustacheTag' && expression) {
        const { start: expressionStart, end: expressionEnd } =
          expression as SvelteNode;

        parts.push({
          expression: code.slice(expressionStart, expressionEnd),
          start: expressionStart,
          end: expressionEnd,
        });
      } else {
        return false;
      }
    }

    return (
      parts.some((part) => 'expression' in part) &&
      extraction.addInsertion(parts, start, end, {
        prefix: `${prefix}{`,
        suffix: '}',
      })
    );
  };

  const addExpressions = (nodes: SvelteNode[]): void => {
    for (const { type, expression } of nodes)
      if (type === 'MustacheTag' && expression)
        extraction.addScript(expression);
  };

  const addAttribute = (
    { type, name = '', value, start, end }: SvelteNode,
    elementName: string | undefined
  ): void => {
    if (type !== 'Attribute' || !Array.isArray(value)) return;

    const text = value
      .map((part) => part.data ?? code.slice(part.start, part.end))
      .join('');

    if (!isExtractedAttribute(elementName, name, text)) return;

    const [firstPart] = value;

    if (value.length === 1 && firstPart?.type === 'Text')
      extraction.addText(text, start, end, {
        prefix: `${name}={`,
        suffix: '}',
      });
    else {
      if (value.length > 1) addMixedText(value, start, end, `${name}=`);
      addExpressions(value);
    }
  };

  /**
   * Walks the markup; `isParentIgnored` is true when an ignore directive
   * covers the opening tag of the enclosing element.
   */
  const walkMarkup = (node: SvelteNode, isParentIgnored = false): void => {
    if (node.type === 'Text') {
      // The whitespace around the text renders: `Hello <b>` keeps its space
      const { start, end } = trimHtmlWhitespaceSpan(code, node.start, node.end);

      if (!isParentIgnored && !ignoreDirectives.isOffsetIgnored(start))
        extraction.addText(
          collapseHtmlWhitespace(node.data ?? ''),
          start,
          end,
          { prefix: '{', suffix: '}' }
        );
      return;
    }

    if (node.type === 'MustacheTag') {
      if (!isParentIgnored) addExpressions([node]);
      return;
    }

    const isElement = node.name !== undefined;

    if (isElement && RAW_TEXT_ELEMENTS.has(node.name)) return;

    // `translate="no"`: the element and its attributes stay as written
    if (
      node.attributes?.some(
        ({ type, name, value }) =>
          type === 'Attribute' &&
          name === 'translate' &&
          Array.isArray(value) &&
          value.length === 1 &&
          value[0]?.data === 'no'
      )
    )
      return;

    // Only elements pass their ignored state down, not the root fragment or
    // logic blocks, which may start on an ignored line
    const isIgnored = isElement
      ? ignoreDirectives.isOffsetIgnored(node.start)
      : isParentIgnored;
    const children = node.children ?? [];
    const firstChild = children[0];
    const lastChild = children.at(-1);

    if (firstChild && lastChild && !isIgnored) {
      const { start, end } = trimHtmlWhitespaceSpan(
        code,
        firstChild.start,
        lastChild.end
      );

      if (addMixedText(children, start, end)) addExpressions(children);
      else for (const child of children) walkMarkup(child);
    } else {
      for (const child of children) walkMarkup(child, isIgnored);
    }

    for (const branch of [node.else, node.pending, node.then, node.catch])
      if (branch) walkMarkup(branch, isIgnored);

    for (const attribute of node.attributes ?? [])
      if (!isIgnored && !ignoreDirectives.isOffsetIgnored(attribute.start))
        addAttribute(attribute, node.name);
  };

  walkMarkup(ast.html);

  if (program)
    extraction.addScript(program, {
      availableFrom: existingCall?.availableFrom,
    });

  /** Variable names the markup and script mention. */
  const usedNames = new Set<string>();

  collectVariableNames(ast.html, usedNames);
  if (program) collectVariableNames(program, usedNames);

  const contentReader = createContentReader(existingCall, usedNames, {
    // `useIntlayer` returns a store, `getIntlayer` the content itself
    accessPrefix: existingCall?.hook === 'getIntlayer' ? '' : '$',
  });
  const { content, edits } = extraction.finish(
    contentReader.getContentAccess,
    getStableKeys &&
      ((generatedContent, reservedFields) =>
        getStableKeys(dictionaryKey, generatedContent, reservedFields))
  );

  if (edits.length === 0) return null;

  const magic = new MagicString(code);

  applySourceEdits(magic, [...edits, ...contentReader.getDestructuringEdits()]);

  const { declaredName } = contentReader;

  if (declaredName) {
    const statements = [
      ...(program && isImported(program, 'useIntlayer')
        ? []
        : [`import { useIntlayer } from '${packageName}';`]),
      `const ${declaredName} = useIntlayer('${dictionaryKey}');`,
    ].join('\n  ');

    // The program starts right after the opening tag
    if (program) magic.appendLeft(program.start ?? 0, `\n  ${statements}\n`);
    else magic.prepend(`<script>\n  ${statements}\n</script>\n\n`);
  }

  onExtract?.({
    dictionaryKey,
    filePath: filename,
    content,
    locale: defaultLocale,
  });

  return {
    code: magic.toString(),
    // Built on demand: not every caller needs it
    get map() {
      return magic.generateMap({ source: filename, includeContent: true });
    },
    extracted: true,
    dictionaryKey,
  };
};

type Tools = {
  generateKey: (text: string, existingKeys: Set<string>) => string;
  shouldExtract: (text: string) => boolean;
  extractDictionaryKeyFromPath: (path: string) => string;
  attributesToExtract: readonly string[];
  isTranslatableAttribute?: TranslatableAttributePredicate;
  getStableKeys?: StableKeysResolver;
  selection?: SourceSpan;
  onText?: (text: FoundText) => void;
};

export const processSvelteFile = (
  filePath: string,
  componentKey: string,
  packageName: string,
  tools: Tools,
  save: boolean = true,
  providedCode?: string
): {
  extractedContent: ExtractedContent;
  code: string;
  map?: SourceMap;
  /** Key the component reads: its existing call's, or `componentKey`. */
  dictionaryKey: string;
} | null => {
  const code = providedCode ?? readFileSync(filePath, 'utf-8');
  let extractedContent: ExtractedContent = {};

  const result = intlayerSvelteExtract(code, filePath, {
    ...tools,
    packageName,
    dictionaryKey: componentKey,
    onExtract: ({ content }) => {
      extractedContent = content;
    },
  });

  if (!result) return null;

  if (save) {
    writeFileSync(filePath, result.code);
  }

  return {
    extractedContent,
    code: result.code,
    get map() {
      return result.map;
    },
    dictionaryKey: result.dictionaryKey,
  };
};
