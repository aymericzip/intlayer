import { readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import {
  applySourceEdits,
  collapseHtmlWhitespace,
  collectVariableNames,
  createComponentExtraction,
  createContentReader,
  findExistingContentCall,
  getCalleeName,
  getChild,
  getExtractionIgnoreDirectives,
  getIdentifierName,
  getReadFieldNames,
  isImported,
  type FoundText,
  type ScriptNode,
  type SourceSpan,
  type TextPart,
  trimHtmlWhitespaceSpan,
  walkScript,
} from '@intlayer/config/extract';
import type { Locale } from '@intlayer/types/allLocales';
import vueSfc from '@vue/compiler-sfc';
import MagicString, { type SourceMap } from 'magic-string';
import { addPugTemplate, loadPugLexer } from './pugTemplate';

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
  /**
   * Decides which attribute values are copy, in place of
   * `attributesToExtract`. Components get their PascalCase name
   * (`<settings-row>` → `SettingsRow`).
   */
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

type VueLocation = { start: { offset: number }; end: { offset: number } };

type VueExpression = { content: string; loc: VueLocation };

type VueAstProp = {
  type: number;
  /** Attribute name, or directive name (`bind`, `for`, `slot`). */
  name: string;
  value?: { content: string };
  /** Argument of a directive (`title` in `:title="…"`). */
  arg?: VueExpression;
  /** Expression of a directive. */
  exp?: VueExpression;
  loc: VueLocation;
};

type VueAstNode = {
  type: number;
  /** Tag name of an element (`div`, `settings-row`). */
  tag?: string;
  /** Element kind: 0 element, 1 component, 2 slot, 3 template. */
  tagType?: number;
  /** Text, or expression of an interpolation. */
  content?: string | VueExpression;
  children?: VueAstNode[];
  props?: VueAstProp[];
  loc: VueLocation;
};

type VueScriptBlock = {
  content: string;
  lang?: string;
  /** Path of `<script src="…">`. */
  src?: string;
  loc: VueLocation;
};

type VueDescriptor = {
  template?: {
    ast?: VueAstNode;
    lang?: string;
    /** Source between the tags, from `loc.start`. */
    content: string;
    loc: VueLocation;
  } | null;
  script?: VueScriptBlock | null;
  scriptSetup?: VueScriptBlock | null;
};

/** Parts of `@vue/compiler-sfc` the extraction relies on. */
const { parse: parseVue, babelParse } = vueSfc as unknown as {
  parse: (
    code: string,
    options: { sourceMap: boolean }
  ) => { descriptor: VueDescriptor };
  /** Exported since Vue 3.2. */
  babelParse?: (
    code: string,
    options: { sourceType: 'module'; plugins: string[] }
  ) => { program: ScriptNode };
};

const parseScript = (code: string, lang?: string): ScriptNode =>
  babelParse!(code, {
    sourceType: 'module',
    // `<Type>value` casts and JSX exclude each other
    plugins: lang === 'ts' ? ['typescript'] : ['typescript', 'jsx'],
  }).program;

/** Whether the string `value` of `attributeName` on `elementName` is copy. */
export type TranslatableAttributePredicate = (
  elementName: string | undefined,
  attributeName: string,
  value: string
) => boolean;

/** Vue `tagType` of a component element. */
const COMPONENT_TAG_TYPE = 1;

/** `settings-row` → `SettingsRow`; PascalCase names are kept. */
const toPascalCase = (tagName: string): string =>
  tagName.replace(/(?:^|-)([a-z\d])/g, (_match, character: string) =>
    character.toUpperCase()
  );

const NODE_TYPES = {
  ELEMENT: 1,
  TEXT: 2,
  INTERPOLATION: 5,
  ATTRIBUTE: 6,
  DIRECTIVE: 7,
};

/**
 * Compiler macros of `<script setup>`. Vue moves their arguments out of the
 * setup function, where the content variable does not exist.
 */
const HOISTED_MACROS = new Set<string>([
  'defineProps',
  'withDefaults',
  'defineEmits',
  'defineModel',
  'defineOptions',
]);

/** Whether Vue compiles the node out of the setup function. */
const isHoistedByVue = (node: ScriptNode): boolean =>
  HOISTED_MACROS.has(getCalleeName(node) ?? '') ||
  // `const { label = 'Save' } = defineProps()`: the default is hoisted too
  (node.type === 'VariableDeclarator' &&
    HOISTED_MACROS.has(getCalleeName(getChild(node, 'init')) ?? ''));

/** Whether an Options API component already declares its own `setup()`. */
const hasSetupOption = (program: ScriptNode): boolean => {
  let isFound = false;

  walkScript(program, (node) => {
    if (
      /^Object(?:Method|Property)$/.test(node.type) &&
      getIdentifierName(getChild(node, 'key')) === 'setup'
    )
      isFound = true;

    return !isFound;
  });

  return isFound;
};

export const intlayerVueExtract = (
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
    packageName = 'vue-intlayer',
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
  if (!filename.endsWith('.vue') || !shouldExtract || !generateKey) return null;

  if (!babelParse) {
    console.warn('Vue extraction: requires @vue/compiler-sfc 3.2 or later.');
    return null;
  }

  const ignoreDirectives = getExtractionIgnoreDirectives(code);

  if (ignoreDirectives.isFileIgnored) return null;

  const { template, script, scriptSetup } = parseVue(code, {
    // Not `parse(code)`: Vue caches the descriptor per source and options, and
    // compiling a component rewrites its template tree in place
    sourceMap: false,
  }).descriptor;
  // `<template lang="pug">` is not HTML: read through the Pug lexer below
  const templateAst =
    template?.lang && template.lang !== 'html' ? undefined : template?.ast;
  const scriptBlock = scriptSetup ?? script;
  const scriptOffset = scriptBlock?.loc.start.offset ?? 0;
  /** Options API component: its script runs outside of `setup()`. */
  const isOptionsApi = Boolean(script && !scriptSetup);

  // The template of `<script src>` reads a module that is not at hand
  if (scriptBlock?.src) return null;

  let program: ScriptNode | undefined;

  try {
    program = scriptBlock
      ? parseScript(scriptBlock.content, scriptBlock.lang)
      : undefined;
  } catch (error) {
    console.warn(
      `Vue extraction: Failed to parse script content for ${filename}`,
      error
    );
    return null;
  }

  // Vue runs either the component's own `setup()` or a `<script setup>`
  if (isOptionsApi && program && hasSetupOption(program)) return null;

  const existingCall =
    program && !isOptionsApi
      ? findExistingContentCall(program, scriptOffset)
      : undefined;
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

  /** Variable names the template and scripts mention. */
  const usedNames = new Set<string>();

  if (program) collectVariableNames(program, usedNames);

  /** Whether `value` of the attribute `name` of `element` is copy. */
  const isExtractedAttribute = (
    element: VueAstNode,
    name: string,
    value: string
  ): boolean =>
    isTranslatableAttribute
      ? isTranslatableAttribute(
          element.tag && element.tagType === COMPONENT_TAG_TYPE
            ? toPascalCase(element.tag)
            : element.tag,
          name,
          value
        )
      : attributesToExtract.includes(name);

  /** Extracts the strings of a template expression (`{{ busy ? 'Saving' : … }}`). */
  const addExpression = ({ loc }: VueExpression): void => {
    const source = code.slice(loc.start.offset, loc.end.offset);

    if (!/['"`]/.test(source)) return;

    try {
      extraction.addScript(parseScript(`(${source})`), {
        offset: loc.start.offset - 1,
      });
    } catch {
      // Not a plain expression (filters, escaped quotes): left untouched
    }
  };

  const addProp = (element: VueAstNode, prop: VueAstProp): void => {
    if (prop.type === NODE_TYPES.ATTRIBUTE && prop.value) {
      const { content } = prop.value;

      if (isExtractedAttribute(element, prop.name, content))
        extraction.addText(
          content,
          prop.loc.start.offset,
          prop.loc.end.offset,
          {
            prefix: `:${prop.name}="`,
            suffix: '"',
          }
        );
    } else if (
      prop.type === NODE_TYPES.DIRECTIVE &&
      prop.name === 'bind' &&
      prop.arg &&
      prop.exp &&
      isExtractedAttribute(element, prop.arg.content, prop.exp.content)
    ) {
      addExpression(prop.exp);
    }
  };

  /** Extracts a text mixed with interpolations (`Hello {{ name }}`) as one. */
  const addMixedText = (children: VueAstNode[]): boolean => {
    const parts: TextPart[] = [];

    for (const { type, content } of children) {
      if (type === NODE_TYPES.TEXT) {
        parts.push({ text: collapseHtmlWhitespace(content as string) });
      } else if (type === NODE_TYPES.INTERPOLATION) {
        const { loc } = content as VueExpression;
        const { offset: start } = loc.start;
        const { offset: end } = loc.end;

        parts.push({ expression: code.slice(start, end), start, end });
      } else {
        return false;
      }
    }

    const { start, end } = trimHtmlWhitespaceSpan(
      code,
      children[0]!.loc.start.offset,
      children.at(-1)!.loc.end.offset
    );

    return (
      parts.some((part) => 'expression' in part) &&
      extraction.addInsertion(parts, start, end, {
        prefix: '{{ ',
        suffix: ' }}',
      })
    );
  };

  /**
   * Walks the template; `isParentIgnored` is true when an ignore directive
   * covers the opening tag of the enclosing element.
   */
  const walkTemplate = (node: VueAstNode, isParentIgnored = false): void => {
    const { start, end } = trimHtmlWhitespaceSpan(
      code,
      node.loc.start.offset,
      node.loc.end.offset
    );

    if (node.type === NODE_TYPES.TEXT) {
      if (!isParentIgnored && !ignoreDirectives.isOffsetIgnored(start))
        extraction.addText(
          collapseHtmlWhitespace(node.content as string),
          start,
          end,
          { prefix: '{{ ', suffix: ' }}' }
        );
      return;
    }

    if (node.type === NODE_TYPES.INTERPOLATION) {
      if (!isParentIgnored) addExpression(node.content as VueExpression);
      return;
    }

    const children = node.children ?? [];
    const isElement = node.type === NODE_TYPES.ELEMENT;
    const isIgnored = isElement
      ? ignoreDirectives.isOffsetIgnored(start)
      : isParentIgnored;

    if (isElement) {
      const openingTag = code.slice(
        start,
        children[0]?.loc.start.offset ?? end
      );

      // Vue renders the braces of a `v-pre` element as text
      if (/\sv-pre[\s/>=]/.test(openingTag)) return;

      // `translate="no"`: the element and its attributes stay as written
      if (
        node.props?.some(
          (prop) =>
            prop.type === NODE_TYPES.ATTRIBUTE &&
            prop.name === 'translate' &&
            prop.value?.content === 'no'
        )
      )
        return;
    }

    if (
      children.length > 0 &&
      !isIgnored &&
      isElement &&
      addMixedText(children)
    ) {
      for (const child of children)
        if (child.type === NODE_TYPES.INTERPOLATION) walkTemplate(child);
    } else {
      for (const child of children) walkTemplate(child, isIgnored);
    }

    for (const prop of node.props ?? []) {
      if (
        !isIgnored &&
        !ignoreDirectives.isOffsetIgnored(prop.loc.start.offset)
      )
        addProp(node, prop);
    }
  };

  /** Collects the variables of directives, `v-for` and slot scopes included. */
  const collectTemplateNames = (node: VueAstNode): void => {
    const expressions = [
      typeof node.content === 'object' ? node.content.content : '',
      ...(node.props ?? []).map((prop) => prop.exp?.content ?? ''),
    ];

    for (const [name] of expressions
      .join('\n')
      .matchAll(/(?<![\w$.])[\p{L}_$][\p{L}\p{N}_$]*/gu))
      usedNames.add(name);

    node.children?.forEach(collectTemplateNames);
  };

  if (templateAst) {
    walkTemplate(templateAst);
    collectTemplateNames(templateAst);
  } else if (template?.lang === 'pug') {
    const lex = loadPugLexer(filename);

    if (lex) {
      const expressions = addPugTemplate({
        lex,
        extraction,
        template: template.content,
        offset: template.loc.start.offset,
        isOffsetIgnored: ignoreDirectives.isOffsetIgnored,
        isExtractedAttribute: (elementName, name, value) =>
          isTranslatableAttribute
            ? isTranslatableAttribute(elementName, name, value)
            : attributesToExtract.includes(name),
        addExpression: (start, end) =>
          addExpression({
            content: code.slice(start, end),
            loc: { start: { offset: start }, end: { offset: end } },
          }),
      });

      for (const [name] of expressions
        .join('\n')
        .matchAll(/(?<![\w$.])[\p{L}_$][\p{L}\p{N}_$]*/gu))
        usedNames.add(name);
    } else {
      console.warn(
        `Vue extraction: install pug to extract the template of ${filename}.`
      );
    }
  }

  /** Whether the template or setup script reads the content variable. */
  let isContentRead = false;
  const contentReader = createContentReader(existingCall, usedNames, {
    patternOffset: scriptOffset,
  });

  if (program)
    extraction.addScript(program, {
      offset: scriptOffset,
      isSkipped: isHoistedByVue,
      availableFrom: existingCall?.availableFrom,
      // The Options API runs its script outside of `setup()`
      getContentAccess: isOptionsApi
        ? (field) => `getIntlayer('${dictionaryKey}').${field}`
        : undefined,
    });

  const { content, edits } = extraction.finish(
    (field) => {
      isContentRead = true;
      return contentReader.getContentAccess(field);
    },
    getStableKeys &&
      ((generatedContent, reservedFields) =>
        getStableKeys(dictionaryKey, generatedContent, reservedFields))
  );

  if (edits.length === 0) return null;

  const magic = new MagicString(code);

  /** Import and declaration giving the component its content variable. */
  const getSetupStatements = (setupProgram?: ScriptNode): string[] => {
    const { declaredName } = contentReader;

    if (!declaredName || !isContentRead) return [];

    return [
      ...(setupProgram && isImported(setupProgram, 'useIntlayer')
        ? []
        : [`import { useIntlayer } from '${packageName}';`]),
      `const ${declaredName} = useIntlayer('${dictionaryKey}');`,
    ];
  };

  const scriptStatements = !isOptionsApi
    ? getSetupStatements(program)
    : edits.some(({ replacement }) => replacement.includes('getIntlayer(')) &&
        program &&
        !isImported(program, 'getIntlayer')
      ? [`import { getIntlayer } from '${packageName}';`]
      : [];

  applySourceEdits(magic, [...edits, ...contentReader.getDestructuringEdits()]);

  if (scriptBlock && scriptStatements.length > 0)
    magic.appendLeft(scriptOffset, `\n${scriptStatements.join('\n')}\n`);

  if (!scriptBlock || (isOptionsApi && isContentRead)) {
    // Both scripts of a component must share the same language
    const lang = script?.lang ? ` lang="${script.lang}"` : '';

    magic.prepend(
      `<script setup${lang}>\n${getSetupStatements().join('\n')}\n</script>\n`
    );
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

export const processVueFile = (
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

  const result = intlayerVueExtract(code, filePath, {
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
