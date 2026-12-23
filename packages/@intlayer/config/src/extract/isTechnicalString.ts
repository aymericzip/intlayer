import {
  getCalleeName,
  getChild,
  getChildren,
  getField,
  getIdentifierName,
  getStringValue,
  type ScriptAncestors,
  type ScriptNode,
} from './scriptAst';

/**
 * Operators whose string operand is a code constant or enum value (e.g.
 * `msg.step === 'ERROR'`, `'Some key' in record`) rather than display text.
 */
const COMPARISON_OPERATORS = new Set<unknown>(['===', '!==', '==', '!=', 'in']);

/**
 * Object property names whose string values are technical/non-translatable
 * (e.g. `icon: 'Globe'`, `variant: 'primary'`). String values under other
 * property names (e.g. `label: 'Language'`) are still extracted.
 */
export const TECHNICAL_KEYS = new Set<string>([
  'icon',
  'className',
  'class',
  'style',
  'cssText',
  'id',
  'type',
  'variant',
  'color',
  'theme',
  'size',
  'align',
  'placement',
  'target',
  'rel',
  'method',
  'mode',
  'direction',
  'orientation',
  'scope',
  'role',
  'lang',
  'locale',
  'href',
  'src',
  'width',
  'height',
  'as',
  'to',
  'key',
  'value',
  'defaultValue',
  'prop',
  'property',
  'state',
  'action',
  'event',
  'handler',
  'callback',
  'url',
  'uri',
  'path',
  'route',
  'slug',
  'endpoint',
  'headers',
  'contentType',
  'toolName',
  'toolDescription',
  'toolParamDescription',
  // Discriminants of tagged unions (`{ _tag: 'Success' }`)
  '_tag',
  '__typename',
  'kind',
  // SVG props, reached through compiled `jsx('svg', { … })` calls
  'viewBox',
  'd',
  'points',
  'transform',
  'xmlns',
  'preserveAspectRatio',
  // Inline style props
  'transition',
  'animation',
  'clipPath',
  'fontFamily',
  'boxShadow',
  'gridTemplateColumns',
  'gridTemplateRows',
]);

/** HTTP header names, compared lowercased (`authorization`, `'User-Agent'`). */
const HTTP_HEADER_KEYS = new Set<string>([
  'accept',
  'accept-language',
  'authorization',
  'cache-control',
  'content-type',
  'cookie',
  'user-agent',
  'useragent',
  'x-api-key',
]);

/**
 * Functions and objects that only log (`log = console.log`, `logger.warn()`):
 * their arguments are developer output, not display text.
 */
const LOGGING_NAMES = new Set<string>(['console', 'log', 'logger', 'debug']);

/**
 * Sibling keys marking an AI tool definition (`tool({ description,
 * inputSchema, execute })`): its `description` is a prompt for the model.
 */
const AI_TOOL_DEFINITION_KEYS = new Set<string>([
  'inputSchema',
  'parameters',
  'execute',
]);

/**
 * Method names whose string arguments are technical operands — lookups,
 * comparisons, DOM queries, storage keys, event names — rather than translatable
 * display text. A string literal passed to one of these (e.g.
 * `message.includes('Loading chunk')`) is code, not content, and is skipped.
 */
const NON_TRANSLATABLE_CALL_METHODS = new Set<string>([
  // Schema metadata read by models and validators (`z.string().describe()`)
  'describe',
  'includes',
  'startsWith',
  'endsWith',
  'indexOf',
  'lastIndexOf',
  'match',
  'matchAll',
  'search',
  'localeCompare',
  'split',
  'getAttribute',
  'setAttribute',
  'hasAttribute',
  'removeAttribute',
  'querySelector',
  'querySelectorAll',
  'getElementById',
  'getElementsByClassName',
  'getElementsByTagName',
  'addEventListener',
  'removeEventListener',
  'dispatchEvent',
  'matchMedia',
  'getItem',
  'setItem',
  'removeItem',
  'getPropertyValue',
  'setProperty',
]);

/**
 * Data-fetching options holding a cache key: every string below them, at any
 * depth (`queryKey: ['Project list', { sort: 'By name' }]`), identifies data.
 */
const CACHE_KEY_PROPERTIES = new Set<string>(['queryKey', 'mutationKey']);

/** Class-name builders whose string arguments are CSS classes, at any depth. */
const CLASS_NAME_BUILDER_FUNCTIONS = new Set<string>([
  'cva',
  'cx',
  'cn',
  'clsx',
  'classnames',
  'classNames',
  'twMerge',
  'twJoin',
  'tv',
]);

/** Parents whose string is a module specifier or name. */
const MODULE_PARENT_TYPES = new Set<string>([
  'ImportDeclaration',
  'ImportSpecifier',
  'ImportExpression',
  'ExportNamedDeclaration',
  'ExportAllDeclaration',
  'ExportDefaultDeclaration',
]);

/**
 * Ancestors whose strings must stay literal: type-level constants, and
 * decorators, whose arguments frameworks read at build time.
 */
const LITERAL_ANCESTOR_TYPES = new Set<string>([
  'TSLiteralType',
  'TSEnumMember',
  'TSModuleDeclaration',
  'TSImportType',
  'TSExternalModuleReference',
  'Decorator',
]);

const isMemberExpression = (node: ScriptNode | undefined): boolean =>
  node?.type === 'MemberExpression' ||
  node?.type === 'OptionalMemberExpression';

/**
 * Whether `node` names a property rather than holding its value:
 * `{ 'Some key': 1 }`, `class { 'Some key' = 1 }`, `record?.['Some key']`.
 */
export const isPropertyName = (
  node: ScriptNode,
  parent: ScriptNode | undefined
): boolean =>
  getField(parent, isMemberExpression(parent) ? 'property' : 'key') === node;

/**
 * Whether `node` is the value of a `TECHNICAL_KEYS` property, looking through
 * ternaries and logical operators (`transition: busy ? 'none' : 'width 1s'`).
 */
const isTechnicalPropertyValue = (
  node: ScriptNode,
  ancestors: ScriptAncestors
): boolean => {
  let value = node;
  let depth = ancestors.length - 1;

  for (; depth >= 0; depth--) {
    const ancestor = ancestors[depth]!;
    const isSelectedValue =
      ancestor.type === 'LogicalExpression' ||
      (ancestor.type === 'ConditionalExpression' &&
        getField(ancestor, 'test') !== value);

    if (!isSelectedValue) break;

    value = ancestor;
  }

  const property = ancestors[depth];

  if (
    (property?.type !== 'ObjectProperty' && property?.type !== 'Property') ||
    getField(property, 'value') !== value
  )
    return false;

  const key = getChild(property, 'key');
  const keyName = getIdentifierName(key) ?? getStringValue(key);

  if (keyName === undefined) return false;

  if (
    TECHNICAL_KEYS.has(keyName) ||
    HTTP_HEADER_KEYS.has(keyName.toLowerCase())
  )
    return true;

  return (
    keyName === 'description' &&
    getChildren(ancestors[depth - 1], 'properties').some((sibling) =>
      AI_TOOL_DEFINITION_KEYS.has(
        getIdentifierName(getChild(sibling, 'key')) ?? ''
      )
    )
  );
};

/**
 * Whether `node` is an argument of a technical or logging call:
 * `foo.includes('bar')`, `el.getAttribute('data-id')`, `console.log('…')`,
 * `logger.warn(`…`)` or `log(`…`)` (a `log = console.log` alias).
 */
const isTechnicalCallArgument = (
  node: ScriptNode,
  parent: ScriptNode | undefined
): boolean => {
  if (
    (parent?.type !== 'CallExpression' &&
      parent?.type !== 'OptionalCallExpression') ||
    !getChildren(parent, 'arguments').includes(node)
  )
    return false;

  const callee = getChild(parent, 'callee');
  const calleeName = getIdentifierName(callee);

  if (calleeName) return LOGGING_NAMES.has(calleeName);

  return (
    isMemberExpression(callee) &&
    (LOGGING_NAMES.has(getIdentifierName(getChild(callee, 'object')) ?? '') ||
      NON_TRANSLATABLE_CALL_METHODS.has(
        getIdentifierName(getChild(callee, 'property')) ?? ''
      ))
  );
};

/**
 * Whether `node` sits inside the arguments of a class-name builder call
 * (`cva('flex', { variants: { size: { sm: 'px-3 text-xs' } } })`), stopping
 * at the enclosing function.
 */
const isInsideClassNameBuilderCall = (ancestors: ScriptAncestors): boolean => {
  for (let depth = ancestors.length - 1; depth >= 0; depth--) {
    const ancestor = ancestors[depth]!;

    if (/Function|Method/.test(ancestor.type)) return false;
    if (CLASS_NAME_BUILDER_FUNCTIONS.has(getCalleeName(ancestor) ?? ''))
      return true;
  }

  return false;
};

/**
 * Whether a node sits inside the value of a cache key option, stopping at the
 * enclosing function.
 */
const isInsideCacheKey = (ancestors: ScriptAncestors): boolean => {
  for (let depth = ancestors.length - 1; depth >= 0; depth--) {
    const ancestor = ancestors[depth]!;

    if (/Function|Method/.test(ancestor.type)) return false;
    if (ancestor.type !== 'ObjectProperty' && ancestor.type !== 'Property')
      continue;

    const key = getChild(ancestor, 'key');

    if (
      CACHE_KEY_PROPERTIES.has(
        getIdentifierName(key) ?? getStringValue(key) ?? ''
      )
    )
      return true;
  }

  return false;
};

/**
 * Whether a string or template literal is code rather than display text,
 * judging by where it sits: module specifier, type, decorator, compared value,
 * property name, technical property or call argument, class names.
 */
export const isTechnicalString = (
  node: ScriptNode,
  ancestors: ScriptAncestors
): boolean => {
  const parent = ancestors.at(-1);

  return (
    MODULE_PARENT_TYPES.has(parent?.type ?? '') ||
    // css`…`, gql`…`, html`…`: the tag reads the template, not its text
    parent?.type === 'TaggedTemplateExpression' ||
    (parent?.type === 'BinaryExpression' &&
      COMPARISON_OPERATORS.has(getField(parent, 'operator'))) ||
    (parent?.type === 'SwitchCase' && getField(parent, 'test') === node) ||
    isPropertyName(node, parent) ||
    isTechnicalCallArgument(node, parent) ||
    isTechnicalPropertyValue(node, ancestors) ||
    isInsideClassNameBuilderCall(ancestors) ||
    isInsideCacheKey(ancestors) ||
    ancestors.some(({ type }) => LITERAL_ANCESTOR_TYPES.has(type))
  );
};
