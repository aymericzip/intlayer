import {
  i18nextToIntlayerFormatter,
  icuToIntlayerFormatter,
  intlayerToI18nextFormatter,
  intlayerToICUFormatter,
  intlayerToPortableObjectFormatter,
  intlayerToVueI18nFormatter,
  type MessageFormatDialect,
  portableObjectToIntlayerFormatter,
  resolveMessage,
  resolveMessageNode,
  vueI18nToIntlayerFormatter,
} from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';
import { parseIntlayerHelperExpression } from './intlayerHelperParser';
import type { ConversionResult, MessageDialect } from './types';

/**
 * Attempts to parse an input as JSON if formatted as such, otherwise returns raw string.
 */
export const parseInputContent = (rawInput: string): unknown => {
  const trimmed = rawInput.trim();
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // Not valid JSON (e.g. ICU message string starting with '{'), treat as string
      return rawInput;
    }
  }
  return rawInput;
};

/**
 * Parses Intlayer helper function syntax into Intlayer AST nodes.
 *
 * The input is user-supplied and is therefore parsed, never executed: only the
 * literal + helper-call grammar of {@link parseIntlayerHelperExpression} is
 * accepted. Anything else falls back to being treated as raw content.
 */
export const parseIntlayerHelperCode = (code: string): unknown => {
  const trimmed = code.trim();
  if (!trimmed) return code;

  try {
    return parseIntlayerHelperExpression(trimmed);
  } catch {
    return parseInputContent(code);
  }
};

/**
 * Transforms an input from its source dialect into Intlayer's internal AST representation.
 */
export const convertSourceToIntlayer = (
  parsedInput: unknown,
  sourceDialect: MessageDialect
): unknown => {
  switch (sourceDialect) {
    case 'intlayer':
      return typeof parsedInput === 'string'
        ? parseIntlayerHelperCode(parsedInput)
        : parsedInput;
    case 'icu':
      return icuToIntlayerFormatter(parsedInput as any);
    case 'i18next':
      return i18nextToIntlayerFormatter(parsedInput as any);
    case 'vue-i18n':
      return vueI18nToIntlayerFormatter(parsedInput as any);
    case 'po':
      return portableObjectToIntlayerFormatter(parsedInput as any);
    default:
      return parsedInput;
  }
};

/**
 * Transforms an Intlayer AST representation into the target dialect.
 */
export const convertIntlayerToTarget = (
  intermediateAst: unknown,
  targetDialect: MessageDialect
): unknown => {
  switch (targetDialect) {
    case 'intlayer':
      return intermediateAst;
    case 'icu':
      return intlayerToICUFormatter(intermediateAst as any);
    case 'i18next':
      return intlayerToI18nextFormatter(intermediateAst as any);
    case 'vue-i18n':
      return intlayerToVueI18nFormatter(intermediateAst as any);
    case 'po':
      return intlayerToPortableObjectFormatter(intermediateAst as any);
    default:
      return intermediateAst;
  }
};

const formatKey = (key: string): string => {
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) || /^\d+$/.test(key)) {
    return key;
  }
  return JSON.stringify(key);
};

const formatStringLiteral = (str: string): string => {
  if (str.includes('\n')) {
    const escaped = str.replace(/`/g, '\\`').replace(/\${/g, '\\${');
    return `\`${escaped}\``;
  }
  const escaped = str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `'${escaped}'`;
};

/**
 * Transforms Intlayer AST nodes into idiomatic TypeScript code using Intlayer helpers:
 * `t()`, `enu()`, `plural()`, `cond()`, `gender()`, `select()`, `html()`, `md()`.
 *
 * Mirrors the canonical transformation logic from `@intlayer/engine`'s `transformJSFile`.
 */
export const serializeIntlayerNodeToTs = (
  node: unknown,
  indent: string = '  ',
  usedHelpers: Set<string> = new Set()
): string => {
  if (node === null) return 'null';
  if (node === undefined) return 'undefined';

  if (typeof node === 'string') {
    return formatStringLiteral(node);
  }

  if (typeof node === 'number' || typeof node === 'boolean') {
    return String(node);
  }

  if (Array.isArray(node)) {
    if (node.length === 0) return '[]';
    const nextIndent = `${indent}  `;
    const items = node
      .map(
        (item) =>
          `${nextIndent}${serializeIntlayerNodeToTs(item, nextIndent, usedHelpers)},`
      )
      .join('\n');
    return `[\n${items}\n${indent}]`;
  }

  if (typeof node === 'object') {
    const rawObj = node as Record<string, unknown>;

    // Handle Typed Intlayer Nodes
    const nodeType = NodeTypes.getContentNodeType(rawObj);

    if (nodeType !== undefined) {
      const nodeContent = NodeTypes.getNodeContent(rawObj, nodeType);
      const serializedContent = (): string =>
        serializeIntlayerNodeToTs(nodeContent, indent, usedHelpers);

      if (nodeType === NodeTypes.TRANSLATION) {
        usedHelpers.add('t');
        return `t(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.ENUMERATION) {
        usedHelpers.add('enu');
        return `enu(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.PLURAL) {
        usedHelpers.add('plural');
        return `plural(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.CONDITION) {
        usedHelpers.add('cond');
        return `cond(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.GENDER) {
        usedHelpers.add('gender');
        return `gender(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.SELECT) {
        usedHelpers.add('select');
        const variableName = NodeTypes.getNodeAttribute(rawObj, 'variable');
        const variable =
          typeof variableName === 'string' && variableName.length > 0
            ? `, '${variableName}'`
            : '';
        return `select(${serializedContent()}${variable})`;
      }

      if (nodeType === NodeTypes.HTML) {
        usedHelpers.add('html');
        return `html(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.MARKDOWN) {
        usedHelpers.add('md');
        return `md(${serializedContent()})`;
      }

      if (nodeType === NodeTypes.INSERTION) {
        return serializedContent();
      }
    }

    // Plain Object (e.g. key-value dictionary, variant mapping, etc.)
    const entries = Object.entries(rawObj).filter(
      ([key]) => !key.startsWith('__intlayer_') && key !== 'tags'
    );
    if (entries.length === 0) return '{}';

    const nextIndent = `${indent}  `;
    const lines = entries.map(([key, value]) => {
      const formattedKey = formatKey(key);
      const formattedValue = serializeIntlayerNodeToTs(
        value,
        nextIndent,
        usedHelpers
      );
      return `${nextIndent}${formattedKey}: ${formattedValue},`;
    });

    return `{\n${lines.join('\n')}\n${indent}}`;
  }

  return String(node);
};

/**
 * Formats an Intlayer AST into an idiomatic Intlayer .content.ts code declaration
 * with appropriate helper function imports (`t`, `enu`, `plural`, `cond`, `gender`, `select`, `html`, `md`).
 */
export const generateContentDeclarationCode = (
  content: unknown,
  dictionaryKey: string = 'converted-message'
): string => {
  const usedHelpers = new Set<string>();
  const serializedContent = serializeIntlayerNodeToTs(
    content,
    '  ',
    usedHelpers
  );

  const helpersList = Array.from(usedHelpers).sort();
  const imports = ['type Dictionary', ...helpersList].join(', ');

  const validVarName = dictionaryKey
    .replace(/[^a-zA-Z0-9_]/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word, index) =>
      index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');

  const variableName = validVarName
    ? `${validVarName}Content`
    : 'convertedMessageContent';

  return `import { ${imports} } from 'intlayer';

const ${variableName} = {
  key: '${dictionaryKey}',
  content: ${serializedContent},
} satisfies Dictionary;

export default ${variableName};
`;
};

/**
 * Generates idiomatic .content.json declaration code.
 */
export const generateContentJsonCode = (
  contentAst: unknown,
  dictionaryKey: string = 'converted-message'
): string => {
  const jsonDeclaration = {
    $schema: 'https://intlayer.org/schema.json',
    key: dictionaryKey,
    content: contentAst,
  };

  return JSON.stringify(jsonDeclaration, null, 2);
};

/**
 * Recursively cleans Intlayer nodes for display and code export.
 * For typed nodes (`{ $t: … }`), keeps the node key and the attributes an
 * author writes (`$variable`, `$path`), stripping computed ones (`$tags`,
 * `$fields`…) and `__intlayer_*` flags.
 */
export const sanitizeIntlayerNode = (node: unknown): unknown => {
  if (node === null || node === undefined || typeof node !== 'object') {
    return node;
  }

  if (Array.isArray(node)) {
    return node.map(sanitizeIntlayerNode);
  }

  const rawObj = node as Record<string, unknown>;
  const nodeType = NodeTypes.getContentNodeType(rawObj);

  if (nodeType !== undefined) {
    const authorAttributes = Object.fromEntries(
      Object.entries(NodeTypes.getNodeAttributes(rawObj)).filter(
        ([attributeName]) =>
          !NodeTypes.COMPUTED_NODE_ATTRIBUTES.includes(
            attributeName as NodeTypes.NodeAttributeName
          )
      )
    );

    return NodeTypes.formatNodeType(
      nodeType,
      sanitizeIntlayerNode(NodeTypes.getNodeContent(rawObj, nodeType)),
      authorAttributes
    );
  }

  // Plain objects (e.g. dictionaries, mapping tables, variable records)
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rawObj)) {
    if (key.startsWith('__intlayer_') || key === 'tags') {
      continue;
    }
    cleaned[key] = sanitizeIntlayerNode(value);
  }

  return cleaned;
};

/**
 * Performs full bidirectional conversion between any two dialects.
 */
export const convertMessage = (
  rawInput: string,
  sourceDialect: MessageDialect,
  targetDialect: MessageDialect
): ConversionResult => {
  if (!rawInput || rawInput.trim().length === 0) {
    return {
      success: true,
      output: '',
      cleanString: '',
    };
  }

  try {
    const parsedInput = parseInputContent(rawInput);
    const rawIntermediateAst = convertSourceToIntlayer(
      parsedInput,
      sourceDialect
    );
    const convertedTarget = convertIntlayerToTarget(
      rawIntermediateAst,
      targetDialect
    );

    const intermediateAst = sanitizeIntlayerNode(rawIntermediateAst);
    const finalTarget =
      targetDialect === 'intlayer'
        ? sanitizeIntlayerNode(convertedTarget)
        : convertedTarget;

    let output = '';
    let cleanString = '';

    if (typeof finalTarget === 'string') {
      output = finalTarget;
      cleanString = finalTarget;
    } else {
      output = JSON.stringify(finalTarget, null, 2);
      cleanString = output;
    }

    const contentDeclaration = generateContentDeclarationCode(intermediateAst);
    const contentJsonDeclaration = generateContentJsonCode(intermediateAst);

    return {
      success: true,
      output,
      cleanString,
      contentDeclaration,
      contentJsonDeclaration,
      intermediateAst,
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      output: '',
      error: errorMessage,
    };
  }
};

/**
 * Extracts variable names from a message string to pre-fill test variables.
 */
export const extractVariableNames = (text: string): string[] => {
  const variables = new Set<string>();

  // 1. Double braces: {{var}}
  const doubleBracesRegex = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;
  let match: RegExpExecArray | null = doubleBracesRegex.exec(text);
  while (match !== null) {
    variables.add(match[1]);
    match = doubleBracesRegex.exec(text);
  }

  // 2. Single braces ICU / Vue: {var} or {var, plural, ...}
  const singleBracesRegex = /\{\s*([a-zA-Z0-9_.]+)(?:\s*,\s*|\s*\})/g;
  match = singleBracesRegex.exec(text);
  while (match !== null) {
    variables.add(match[1]);
    match = singleBracesRegex.exec(text);
  }

  // 3. Gettext PO: %(var)s or %(var)d
  const poRegex = /%\(([a-zA-Z0-9_.]+)\)[sdf]/g;
  match = poRegex.exec(text);
  while (match !== null) {
    variables.add(match[1]);
    match = poRegex.exec(text);
  }

  // 4. Intlayer select: select({...}, 'variableName')
  const selectRegex =
    /select\s*\(\s*\{[\s\S]*?\}\s*,\s*['"]([a-zA-Z0-9_]+)['"]\s*\)/g;
  match = selectRegex.exec(text);
  while (match !== null) {
    variables.add(match[1]);
    match = selectRegex.exec(text);
  }

  // 5. Intlayer helpers auto-vars
  if (/\bplural\s*\(/.test(text) || /\benu\s*\(/.test(text)) {
    variables.add('count');
  }
  if (/\bgender\s*\(/.test(text)) {
    variables.add('gender');
  }
  if (/\bcond\s*\(/.test(text)) {
    variables.add('condition');
  }

  return Array.from(variables);
};

/**
 * Resolves an Intlayer AST node or string using provided variables and locale.
 */
export const resolveIntlayerMessage = (
  node: unknown,
  values: Record<string, unknown>,
  locale: LocalesValues = 'en' as LocalesValues
): string => {
  if (node === null || node === undefined) return '';

  if (typeof node === 'string') {
    const resolved = resolveMessageNode(node, values, locale);
    return typeof resolved === 'string' ? resolved : String(resolved ?? '');
  }

  if (typeof node === 'number' || typeof node === 'boolean') {
    return String(node);
  }

  if (typeof node === 'object') {
    const raw = node as Record<string, unknown>;

    const nodeType = NodeTypes.getContentNodeType(raw);
    const nodeContent =
      nodeType === undefined
        ? undefined
        : NodeTypes.getNodeContent(raw, nodeType);

    // 1. Translation node
    if (
      nodeType === NodeTypes.TRANSLATION &&
      nodeContent &&
      typeof nodeContent === 'object'
    ) {
      const trans = nodeContent as Record<string, unknown>;
      const selected =
        trans[locale] ??
        trans[locale.split('-')[0]] ??
        trans.en ??
        Object.values(trans)[0];
      return resolveIntlayerMessage(selected, values, locale);
    }

    // 2. Condition node
    if (
      nodeType === NodeTypes.CONDITION &&
      nodeContent &&
      typeof nodeContent === 'object'
    ) {
      const condState = nodeContent as Record<string, unknown>;
      const boolVal =
        values.condition === true ||
        values.condition === 'true' ||
        values.condition === 1 ||
        values.condition === '1' ||
        values.value === true ||
        values.value === 'true';
      const selected = boolVal
        ? (condState.true ?? condState.fallback)
        : (condState.false ?? condState.fallback);
      return resolveIntlayerMessage(selected, values, locale);
    }

    // 3. Markdown node
    if (nodeType === NodeTypes.MARKDOWN && typeof nodeContent === 'string') {
      return resolveIntlayerMessage(nodeContent, values, locale);
    }

    // 4. HTML node
    if (nodeType === NodeTypes.HTML && typeof nodeContent === 'string') {
      return resolveIntlayerMessage(nodeContent, values, locale);
    }

    // 5. Plural with exact numeric match check (=0, 0, etc.)
    if (
      nodeType === NodeTypes.PLURAL &&
      nodeContent &&
      typeof nodeContent === 'object'
    ) {
      const pluralState = nodeContent as Record<string, unknown>;
      const count = Number(values.count ?? values.n ?? 1);
      const exactMatch = pluralState[`=${count}`] ?? pluralState[String(count)];
      if (exactMatch !== undefined) {
        return resolveIntlayerMessage(exactMatch, values, locale);
      }
    }

    // 6. Plural / Enumeration / Select / Gender
    try {
      const resolved = resolveMessageNode(node, values, locale);
      return typeof resolved === 'string' ? resolved : String(resolved ?? '');
    } catch {
      return JSON.stringify(node, null, 2);
    }
  }

  return String(node);
};

/**
 * Completes the test variables with those the message reads and which have no
 * value yet.
 */
export const fillMissingVariables = (
  testVariables: Record<string, string>,
  message: string,
  getDefaultValue: (variableName: string) => string
): Record<string, string> => ({
  ...testVariables,
  ...Object.fromEntries(
    extractVariableNames(message)
      .filter((variableName) => !(variableName in testVariables))
      .map((variableName) => [variableName, getDefaultValue(variableName)])
  ),
});

/**
 * The editors store every test variable as text; numeric strings are
 * evaluated as numbers so plural and number formats behave.
 */
export const parseTestVariables = (
  testVariables: Record<string, string>
): Record<string, unknown> => {
  const parsedValues: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(testVariables)) {
    parsedValues[key] = /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value;
  }

  return parsedValues;
};

/**
 * Resolves a message using provided interpolation variables and locale.
 */
export const evaluateMessagePreview = (
  message: unknown,
  values: Record<string, unknown>,
  locale: LocalesValues = 'en' as LocalesValues,
  sourceDialect: MessageDialect = 'icu'
): string => {
  try {
    if (sourceDialect === 'po') {
      // Gettext PO evaluation via Intlayer AST
      const intlayerAst = portableObjectToIntlayerFormatter(message as any);
      return resolveMessage(intlayerAst, values, locale, 'icu');
    }

    if (sourceDialect === 'intlayer') {
      const parsed =
        typeof message === 'string'
          ? parseIntlayerHelperCode(message)
          : message;
      return resolveIntlayerMessage(parsed, values, locale);
    }

    const dialectMap: Record<string, MessageFormatDialect> = {
      icu: 'icu',
      i18next: 'i18next',
      'vue-i18n': 'vue-i18n',
    };

    const dialect = dialectMap[sourceDialect] ?? 'icu';
    return resolveMessage(message, values, locale, dialect);
  } catch (error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
};
