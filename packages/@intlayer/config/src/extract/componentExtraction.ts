import {
  getDestructuredLocalName,
  getDestructuredLocalNames,
  getDestructuringInsertion,
} from './destructuredFields';
import { createInsertionVariableNamer } from './insertionVariables';
import { isPropertyName, isTechnicalString } from './isTechnicalString';
import {
  getCalleeName,
  getChild,
  getChildren,
  getField,
  getIdentifierName,
  getStringValue,
  type ScriptAncestors,
  type ScriptNode,
  walkScript,
} from './scriptAst';

/** Existing `useIntlayer('key')` / `getIntlayer('key')` call of a component. */
export type ExistingContentCall = {
  key: string;
  hook: 'useIntlayer' | 'getIntlayer';
  /** Pattern of `const { title } = useIntlayer('key')`. */
  pattern?: ScriptNode;
  /** Variable of `const content = useIntlayer('key')`. */
  variableName?: string;
  /** Offset from which the content can be read. */
  availableFrom: number;
};

/** Text replacement, in offsets of the source. */
export type SourceEdit = { start: number; end: number; replacement: string };

/** Offsets of a span of the source, end exclusive. */
export type SourceSpan = { start: number; end: number };

/** A text the extraction would replace, with the span it replaces. */
export type FoundText = SourceSpan & { text: string };

/** Part of a text: static, or an expression kept in place in the code. */
export type TextPart =
  | { text: string }
  | { expression: string; start: number; end: number };

/** Code written around a content read (`{{ ` and ` }}` in a Vue template). */
export type Delimiters = { prefix: string; suffix: string };

/** Functions whose string argument is a key, not a text. */
const KEY_READER_FUNCTIONS = new Set<string>([
  'useIntlayer',
  'getIntlayer',
  'require',
  't',
  '$t',
]);

/** Adds every variable name a script or expression mentions to `names`. */
export const collectVariableNames = (
  node: ScriptNode,
  names: Set<string>
): void =>
  walkScript(node, (current, ancestors) => {
    const name = getIdentifierName(current);

    if (name && !isPropertyName(current, ancestors.at(-1))) names.add(name);
  });

/** Whether a script imports the value `name`, from any module. */
export const isImported = (program: ScriptNode, name: string): boolean =>
  getChildren(program, 'body').some(
    (statement) =>
      statement.type === 'ImportDeclaration' &&
      getField(statement, 'importKind') !== 'type' &&
      getChildren(statement, 'specifiers').some(
        (specifier) =>
          getField(specifier, 'importKind') !== 'type' &&
          getIdentifierName(getChild(specifier, 'local')) === name
      )
  );

/**
 * First content a component reads in a variable of its script's top level,
 * the only ones its template can see.
 *
 * @param offset - Offset of the syntax tree in the source.
 */
export const findExistingContentCall = (
  program: ScriptNode,
  offset = 0
): ExistingContentCall | undefined => {
  for (const statement of getChildren(program, 'body')) {
    for (const declarator of getChildren(statement, 'declarations')) {
      const call = getChild(declarator, 'init');
      const hook = getCalleeName(call);
      const key = getStringValue(getChildren(call, 'arguments')[0]);

      if ((hook !== 'useIntlayer' && hook !== 'getIntlayer') || !key) continue;

      const target = getChild(declarator, 'id');
      const variableName = getIdentifierName(target);
      const pattern = target?.type === 'ObjectPattern' ? target : undefined;

      if (variableName || pattern)
        return {
          key,
          hook,
          variableName,
          pattern,
          availableFrom: offset + (statement.end ?? 0),
        };
    }
  }

  return undefined;
};

type ComponentExtractionOptions = {
  code: string;
  shouldExtract: (text: string) => boolean;
  generateKey: (text: string, existingKeys: Set<string>) => string;
  /** Whether an `intlayer-ignore-*` directive covers an offset. */
  isOffsetIgnored: (offset: number) => boolean;
  /** Fields the component already reads, which a new text must not take. */
  reservedFields?: Iterable<string>;
  /** Replace only the texts overlapping this span; leave the others as written. */
  selection?: SourceSpan;
  /** Called with each text the extraction would replace, selected or not. */
  onText?: (text: FoundText) => void;
};

/** Code reading a field of the content (`content.title`). */
export type ContentAccess = (field: string) => string;

/** How one text of a script is read, when it differs from the script's. */
export type TextResolution = {
  getContentAccess?: ContentAccess;
  /** Written after the read of a plain text (`.value`), not of an insertion. */
  textSuffix?: string;
  /** Edits around the text (a property turned into a getter). */
  edits?: SourceEdit[];
};

type ScriptOptions = {
  /** Offset of the syntax tree in the source. */
  offset?: number;
  /** Nodes left untouched with everything they hold. */
  isSkipped?: (node: ScriptNode) => boolean;
  /** Offset before which only functions, called later, can read the content. */
  availableFrom?: number;
  /** How this script reads the content, when it differs from the template. */
  getContentAccess?: ContentAccess;
  /** How each text reads the content, over `getContentAccess`. */
  resolveText?: (
    node: ScriptNode,
    ancestors: ScriptAncestors
  ) => TextResolution | undefined;
};

type PendingReplacement = {
  field: string;
  getContentAccess?: ContentAccess;
  /** Edits of the source once the code reading the field is known. */
  getEdits: (contentAccess: string) => SourceEdit[];
};

/** Whitespace around a text, written back around its content read. */
const getEdgeWhitespace = (text: string): [string, string] => {
  const trimmedStart = text.trimStart();

  return [
    text.slice(0, text.length - trimmedStart.length),
    trimmedStart.slice(trimmedStart.trimEnd().length),
  ];
};

/**
 * Collects the texts of a single-file component (Vue, Svelte) and the edits
 * replacing them. A text repeated in the component shares one field.
 */
export const createComponentExtraction = ({
  code,
  shouldExtract,
  generateKey,
  isOffsetIgnored,
  reservedFields = [],
  selection,
  onText,
}: ComponentExtractionOptions) => {
  const usedFields = new Set<string>(reservedFields);
  const fieldByText = new Map<string, string>();
  const replacements: PendingReplacement[] = [];
  /** Edits of the source that read no field. */
  const surroundingEdits: SourceEdit[] = [];

  /** Whether a span overlaps the selection, when there is one. */
  const isSelected = (start: number, end: number): boolean =>
    !selection || (start < selection.end && end > selection.start);

  /** Reports a text found, and whether it is replaced. */
  const isTextReplaced = (
    text: string,
    start: number,
    end: number
  ): boolean => {
    onText?.({ start, end, text });

    return isSelected(start, end);
  };

  const getFieldOfText = (text: string): string => {
    const field = fieldByText.get(text) ?? generateKey(text, usedFields);

    usedFields.add(field);
    fieldByText.set(text, field);

    return field;
  };

  /** Replaces the source between two offsets by the content of `text`. */
  const addText = (
    text: string,
    start: number,
    end: number,
    { prefix, suffix }: Delimiters,
    getContentAccess?: ContentAccess
  ): boolean => {
    const value = text.trim();

    if (!shouldExtract(value)) return false;

    // An unselected text counts as handled, so the walk goes on as it would
    if (!isTextReplaced(value, start, end)) return true;

    replacements.push({
      field: getFieldOfText(value),
      getContentAccess,
      getEdits: (contentAccess) => [
        { start, end, replacement: `${prefix}${contentAccess}${suffix}` },
      ],
    });

    return true;
  };

  /**
   * Replaces a text holding expressions by `content.field({ name: expression })`.
   * The expressions stay in place, so the strings in them are extracted too.
   */
  const addInsertion = (
    parts: TextPart[],
    start: number,
    end: number,
    { prefix, suffix }: Delimiters,
    getContentAccess?: ContentAccess
  ): boolean => {
    const getVariableName = createInsertionVariableNamer();
    const variables = new Map<string, { start: number; end: number }>();
    let text = '';

    for (const part of parts) {
      if ('text' in part) {
        text += part.text;
        continue;
      }

      const name = getVariableName(part.expression);

      text += `{{${name}}}`;
      if (!variables.has(name)) variables.set(name, part);
    }

    const value = text.trim();

    if (
      !parts.some((part) => 'text' in part && part.text.trim()) ||
      // `{{{name}}}`: a brace of the text would merge with the placeholder
      /\{{3}|\}{3}/.test(value) ||
      !shouldExtract(value)
    )
      return false;

    if (!isTextReplaced(value, start, end)) return true;

    replacements.push({
      field: getFieldOfText(value),
      getContentAccess,
      getEdits: (contentAccess) => {
        const edits: SourceEdit[] = [];
        let cursor = start;
        let opening = `${prefix}${contentAccess}({ `;

        for (const [name, expression] of variables) {
          edits.push({
            start: cursor,
            end: expression.start,
            replacement: `${opening}${name}: `,
          });
          cursor = expression.end;
          opening = ', ';
        }

        edits.push({ start: cursor, end, replacement: ` })${suffix}` });

        return edits;
      },
    });

    return true;
  };

  /** Extracts the strings and template literals of a script or expression. */
  const addScript = (
    script: ScriptNode,
    {
      offset = 0,
      isSkipped,
      availableFrom = 0,
      getContentAccess,
      resolveText,
    }: ScriptOptions = {}
  ): void =>
    walkScript(script, (node, ancestors) => {
      if (isSkipped?.(node)) return false;

      const text = getStringValue(node);
      const isTemplate = node.type === 'TemplateLiteral';

      if (text === undefined && !isTemplate) return true;

      const start = offset + (node.start ?? 0);
      const end = offset + (node.end ?? 0);
      const parent = ancestors.at(-1);

      if (
        (start < availableFrom &&
          !ancestors.some(({ type }) => /Function|Method/.test(type))) ||
        isOffsetIgnored(start) ||
        KEY_READER_FUNCTIONS.has(getCalleeName(parent) ?? '') ||
        isTechnicalString(node, ancestors)
      )
        return isTemplate;

      const texts = isTemplate
        ? getChildren(node, 'quasis').map(
            (quasi) =>
              (getField(quasi, 'value') as { cooked?: string }).cooked ?? ''
          )
        : [text ?? ''];

      // `{{name}}` in the source belongs to another template engine
      if (texts.some((chunk) => /\{\{[^{}]+\}\}/.test(chunk))) return false;

      const expressions = getChildren(node, 'expressions');
      const parts = texts.flatMap((chunk, index): TextPart[] => {
        const expression = expressions[index];

        if (!expression) return [{ text: chunk }];

        const expressionStart = offset + (expression.start ?? 0);
        const expressionEnd = offset + (expression.end ?? 0);

        return [
          { text: chunk },
          {
            expression: code.slice(expressionStart, expressionEnd),
            start: expressionStart,
            end: expressionEnd,
          },
        ];
      });

      // `'Hello ' + name` concatenates: the space is part of the code. It is
      // written with the string's own quote, valid in an attribute binding.
      const quote = code[start];
      const toLiteral = (whitespace: string): string =>
        `${quote}${JSON.stringify(whitespace).slice(1, -1)}${quote}`;
      const [leading] = getEdgeWhitespace(texts[0] ?? '');
      const [, trailing] = getEdgeWhitespace(texts.at(-1) ?? '');
      const delimiters: Delimiters =
        leading || trailing
          ? {
              prefix: `(${leading && `${toLiteral(leading)} + `}`,
              suffix: `${trailing && ` + ${toLiteral(trailing)}`})`,
            }
          : { prefix: '', suffix: '' };

      const resolution = resolveText?.(node, ancestors);
      const textAccess = resolution?.getContentAccess ?? getContentAccess;
      const isAdded =
        expressions.length > 0
          ? addInsertion(parts, start, end, delimiters, textAccess)
          : addText(
              texts[0] ?? '',
              start,
              end,
              {
                prefix: delimiters.prefix,
                suffix: `${resolution?.textSuffix ?? ''}${delimiters.suffix}`,
              },
              textAccess
            );

      // Texts of one property share its getter edits
      for (const edit of isAdded && isSelected(start, end)
        ? (resolution?.edits ?? [])
        : []) {
        const isKnown = surroundingEdits.some(
          ({ start, end, replacement }) =>
            start === edit.start &&
            end === edit.end &&
            replacement === edit.replacement
        );

        if (!isKnown) surroundingEdits.push(edit);
      }

      return true;
    });

  /**
   * Extracted content and edits of the source.
   *
   * @param getDefaultContentAccess - How the component reads its content.
   * @param getStableKeys - Field each text is already stored under, as
   *   generated → stored name.
   */
  const finish = (
    getDefaultContentAccess: ContentAccess,
    getStableKeys?: (
      content: Record<string, string>,
      reservedFields: ReadonlySet<string>
    ) => ReadonlyMap<string, string>
  ): { content: Record<string, string>; edits: SourceEdit[] } => {
    const generatedContent = Object.fromEntries(
      [...fieldByText].map(([text, field]) => [field, text])
    );
    const stableKeys = getStableKeys?.(
      generatedContent,
      new Set(reservedFields)
    );
    const getFinalField = (field: string): string =>
      stableKeys?.get(field) ?? field;

    return {
      content: Object.fromEntries(
        Object.entries(generatedContent).map(([field, text]) => [
          getFinalField(field),
          text,
        ])
      ),
      edits: [
        ...replacements.flatMap(
          ({ field, getEdits, getContentAccess = getDefaultContentAccess }) =>
            getEdits(getContentAccess(getFinalField(field)))
        ),
        ...surroundingEdits,
      ],
    };
  };

  return { addText, addInsertion, addScript, finish };
};

export type ComponentExtraction = ReturnType<typeof createComponentExtraction>;

type ContentReaderOptions = {
  /** Written before the variable (`$` of a Svelte store). */
  accessPrefix?: string;
  /** Offset of the existing pattern's syntax tree in the source. */
  patternOffset?: number;
};

type ContentReader = {
  /** Code reading a field: `content.title`, or its destructured variable. */
  getContentAccess: ContentAccess;
  /** Variable to declare, when the component reads no content yet. */
  declaredName?: string;
  /** Edits adding the fields read since to an existing destructuring. */
  getDestructuringEdits: () => SourceEdit[];
};

/**
 * Resolves how the fields of a component are read: through its existing call,
 * or through a new variable (`content`, or `content1` when the name is taken).
 *
 * @param usedNames - Variable names of the script and template.
 */
export const createContentReader = (
  existingCall: ExistingContentCall | undefined,
  usedNames: ReadonlySet<string>,
  { accessPrefix = '', patternOffset = 0 }: ContentReaderOptions = {}
): ContentReader => {
  const pattern = existingCall?.pattern;

  if (pattern) {
    const boundNames = getDestructuredLocalNames(pattern);
    const addedNames = new Map<string, string>();
    const takenNames = new Set(usedNames);

    return {
      getContentAccess: (field) => {
        const boundName = boundNames.get(field) ?? addedNames.get(field);

        if (boundName) return boundName;

        const name = getDestructuredLocalName(
          field,
          (candidate) => !takenNames.has(candidate)
        );

        addedNames.set(field, name);
        takenNames.add(name);

        return name;
      },
      getDestructuringEdits: () => {
        if (addedNames.size === 0) return [];

        const insertion = getDestructuringInsertion(pattern, addedNames);
        const position = patternOffset + insertion.position;

        return [
          { start: position, end: position, replacement: insertion.code },
        ];
      },
    };
  }

  let variableName = existingCall?.variableName ?? 'content';

  if (!existingCall) {
    for (let index = 1; usedNames.has(variableName); index++) {
      variableName = `content${index}`;
    }
  }

  return {
    getContentAccess: (field) => `${accessPrefix}${variableName}.${field}`,
    declaredName: existingCall ? undefined : variableName,
    getDestructuringEdits: () => [],
  };
};

/** Fields a component reads on a variable (`content.title`), anywhere in it. */
export const getReadFieldNames = (
  code: string,
  { variableName, pattern }: ExistingContentCall
): string[] =>
  pattern
    ? [...getDestructuredLocalNames(pattern).keys()]
    : [
        ...code.matchAll(
          new RegExp(
            `(?<![\\w.])\\$?${variableName?.replace(/\$/g, '\\$&')}\\??\\.([\\w$]+)`,
            'g'
          )
        ),
      ].map((match) => match[1]!);

/**
 * Applies edits to a source, through the methods of a `MagicString`. An edit
 * inside an already replaced range is dropped with it (the strings of an
 * expression repeated in a text).
 */
export const applySourceEdits = (
  source: {
    overwrite: (start: number, end: number, replacement: string) => unknown;
    appendLeft: (position: number, replacement: string) => unknown;
  },
  edits: SourceEdit[]
): void => {
  const sortedEdits = [...edits].sort(
    (first, second) => first.start - second.start || second.end - first.end
  );
  let replacedUntil = 0;

  for (const { start, end, replacement } of sortedEdits) {
    if (start < replacedUntil) continue;

    if (start === end) source.appendLeft(start, replacement);
    else source.overwrite(start, end, replacement);

    replacedUntil = end;
  }
};
