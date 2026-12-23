import _traverse, { type NodePath } from '@babel/traverse';
import * as t from '@babel/types';
import {
  collapseHtmlWhitespace,
  getExtractionIgnoreDirectives,
  isTechnicalString,
  isTranslatableAttribute,
  shouldExtract,
  TECHNICAL_KEYS,
  type TranslatableAttributeOptions,
  walkScript,
} from '@intlayer/config/extract';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type ExistingIntlayerInfo,
  getComponentName,
  getContentScopeParent,
  getExistingIntlayerInfo,
  getModuleScopeDictionaryKey,
  getOrGenerateKey,
  getReadFieldsOfComponent,
  getStableContentKeys,
  isComponentFunction,
  isModuleScopeDictionaryKey,
  resolveDictionaryKey,
} from './utils';

/** Variable of an insertion and the source expression giving its value. */
export type InsertionExpression = { name: string; node: t.Expression };

export type BabelReplacement = {
  path: NodePath;
  key: string;
  type:
    | 'jsx-text'
    | 'jsx-attribute'
    | 'string-literal'
    | 'jsx-insertion'
    | 'jsx-text-combined'
    | 'template-literal';
  componentKey: string;
  childrenToReplace?: t.Node[];
  /**
   * Insertions only: the expression of each variable, in source order. They
   * stay in place so the edits nested in them (an extracted string in a
   * ternary) still apply.
   */
  insertionExpressions?: InsertionExpression[];
  /**
   * Whitespace the source renders before the text. The dictionary stores the
   * trimmed text, so the access is emitted with this whitespace around it.
   */
  leadingWhitespace?: string;
  /** Whitespace the source renders after the text. */
  trailingWhitespace?: string;
};

/** Whitespace around a text, which stays in the code around its access. */
export type EdgeWhitespace = {
  leadingWhitespace: string;
  trailingWhitespace: string;
};

/**
 * Leading and trailing whitespace of a rendered text (`'Use $skill in '` →
 * trailing `' '`). Empty for a whitespace-only text.
 */
export const getEdgeWhitespace = (text: string): EdgeWhitespace => {
  if (text.trim().length === 0) {
    return { leadingWhitespace: '', trailingWhitespace: '' };
  }

  return {
    leadingWhitespace: /^\s*/.exec(text)?.[0] ?? '',
    trailingWhitespace: /\s*$/.exec(text)?.[0] ?? '',
  };
};

/** Options of `extractBabelContentForComponents`. */
export type ExtractBabelContentOptions = {
  /**
   * Whether the target package renders elements passed as insertion values,
   * so `Authenticated as <Email />` is extracted as one message.
   */
  supportsNodeInsertion?: boolean;
};

/** Offset range of the source, end exclusive. */
export type SourceSelection = { start: number; end: number };

/**
 * Source span a replacement rewrites: its JSX children for combined text,
 * its node otherwise.
 */
export const getReplacementSpan = (
  replacement: BabelReplacement
): SourceSelection => {
  const children = replacement.childrenToReplace;

  if (children && children.length > 0) {
    return {
      start: children[0]!.start ?? 0,
      end: children[children.length - 1]!.end ?? 0,
    };
  }

  return {
    start: replacement.path.node.start ?? 0,
    end: replacement.path.node.end ?? 0,
  };
};

/** Whether a replacement rewrites any part of `selection`. */
const isReplacementInSelection = (
  replacement: BabelReplacement,
  selection: SourceSelection
): boolean => {
  const span = getReplacementSpan(replacement);

  return span.start < selection.end && selection.start < span.end;
};

/** Top-level content field names already declared under `dictionaryKey`. */
const getDeclaredFieldNames = (
  unmergedDictionaries: Record<string, unknown>,
  dictionaryKey: string
): Set<string> => {
  const dictionaries = [unmergedDictionaries[dictionaryKey] ?? []].flat() as {
    content?: unknown;
  }[];

  return new Set(
    dictionaries.flatMap((dictionary) =>
      typeof dictionary.content === 'object' && dictionary.content !== null
        ? Object.keys(dictionary.content)
        : []
    )
  );
};

/** Keys a component dictionary resolution may reclaim: not module-scope ones. */
const isComponentDictionaryKey = (key: string): boolean =>
  !isModuleScopeDictionaryKey(key);

// CJS/ESM interop: @babel/traverse exports its function as `.default` in CJS bundles
const traverse = (
  typeof _traverse === 'function' ? _traverse : (_traverse as any).default
) as typeof _traverse;

/**
 * Text of a template chunk with its escapes resolved (`It\u2019s` → `It’s`),
 * as the template evaluates.
 */
const getQuasiText = ({ value }: t.TemplateElement): string =>
  value.cooked ?? value.raw;

/** Nodes enclosing `path`, outermost first. */
const getAncestorNodes = (path: NodePath): t.Node[] => {
  const ancestors: t.Node[] = [];

  for (let { parentPath } = path; parentPath; { parentPath } = parentPath) {
    ancestors.push(parentPath.node);
  }

  return ancestors.reverse();
};

/** Element name as written (`input`, `Setting`, `Menu.Item`, `svg:rect`). */
const getJsxElementName = (
  name: t.JSXOpeningElement['name']
): string | undefined => {
  if (t.isJSXIdentifier(name)) return name.name;
  if (t.isJSXNamespacedName(name))
    return `${name.namespace.name}:${name.name.name}`;

  const objectName = t.isJSXMemberExpression(name.object)
    ? getJsxElementName(name.object)
    : name.object.name;

  return objectName ? `${objectName}.${name.property.name}` : undefined;
};

/**
 * Whether the string `value` of a JSX attribute is copy to extract
 * (see `isTranslatableAttribute`).
 */
const isTranslatableJsxAttribute = (
  attributePath: NodePath<t.JSXAttribute>,
  value: string,
  attributeOptions: TranslatableAttributeOptions
): boolean => {
  const attributeName = attributePath.node.name.name;

  if (typeof attributeName !== 'string') return false;

  const openingElement = attributePath.parentPath;
  const elementName = openingElement?.isJSXOpeningElement()
    ? getJsxElementName(openingElement.node.name)
    : undefined;

  return isTranslatableAttribute(
    elementName,
    attributeName,
    value,
    attributeOptions
  );
};

/**
 * Outermost expression `path` is a possible value of, looking through ternary
 * branches and logical operators (`busy ? 'Saving' : label || 'Save'`).
 */
const getSelectedValuePath = (path: NodePath): NodePath => {
  let valuePath = path;

  while (
    valuePath.parentPath?.isLogicalExpression() ||
    (valuePath.parentPath?.isConditionalExpression() &&
      valuePath.parentPath.node.test !== valuePath.node)
  ) {
    valuePath = valuePath.parentPath;
  }

  return valuePath;
};

/** Whether an attribute is never copy, whatever its element (`data-x`, `id`). */
const isTechnicalJsxAttribute = (
  attributePath: NodePath<t.JSXAttribute>
): boolean => {
  const { name } = attributePath.node.name;

  if (typeof name !== 'string') return true;

  const openingElement = attributePath.parent;
  const isDomElement =
    t.isJSXOpeningElement(openingElement) &&
    /^[a-z][^.]*$/.test(getJsxElementName(openingElement.name) ?? '');

  return isDomElement || name.startsWith('data-') || TECHNICAL_KEYS.has(name);
};

/**
 * Whether `path` is a braced JSX attribute value (`viewBox={`0 0 ${width}`}`,
 * `title={"Hello"}`) of an attribute that is not copy, the rule the plain
 * `title="Hello"` form follows. Behind a ternary or logical operator
 * (`className={isOpen ? 'Open Card' : ''}`), only attributes that can never
 * hold copy are skipped.
 */
const isNonTranslatableJsxAttributeValue = (
  path: NodePath<t.StringLiteral | t.TemplateLiteral>,
  attributeOptions: TranslatableAttributeOptions
): boolean => {
  const valuePath = getSelectedValuePath(path);
  const attributePath = valuePath.parentPath?.isJSXExpressionContainer()
    ? valuePath.parentPath.parentPath
    : undefined;

  if (!attributePath?.isJSXAttribute()) return false;

  if (valuePath !== path && !isTechnicalJsxAttribute(attributePath))
    return false;

  const value = path.isStringLiteral()
    ? path.node.value
    : (path.node as t.TemplateLiteral).quasis.map(getQuasiText).join(' ');

  return !isTranslatableJsxAttribute(attributePath, value, attributeOptions);
};

/** Elements whose text is code the browser runs, not copy. */
const RAW_TEXT_ELEMENTS = new Set<string>(['style', 'script']);

/** Whether a JSX element is marked `translate="no"` (a brand, code). */
const isUntranslatedElement = (element: t.JSXElement): boolean =>
  element.openingElement.attributes.some(
    (attribute) =>
      t.isJSXAttribute(attribute) &&
      t.isJSXIdentifier(attribute.name, { name: 'translate' }) &&
      t.isStringLiteral(attribute.value, { value: 'no' })
  );

/** Whether a source may hold an element whose text stays as written. */
const mayHoldKeptElement = (fileCode: string): boolean =>
  /<\s*(?:style|script)\b|\btranslate\b/.test(fileCode);

/**
 * Whether `path` is, or sits inside, an element whose text stays as written:
 * `<style>`, `<script>`, or an element marked `translate="no"`.
 */
const isInsideKeptElement = (path: NodePath): boolean =>
  Boolean(
    path.find(
      (ancestor) =>
        ancestor.isJSXElement() &&
        (RAW_TEXT_ELEMENTS.has(
          getJsxElementName(ancestor.node.openingElement.name) ?? ''
        ) ||
          isUntranslatedElement(ancestor.node))
    )
  );

/**
 * Source text already written with `{{placeholder}}` syntax belongs to another
 * template engine (email or markdown templates filled at runtime). Extracting
 * it would turn it into an Intlayer insertion and change what the code reads.
 */
const hasLiteralPlaceholder = (text: string): boolean =>
  /\{\{[^{}]+\}\}/.test(text);

/**
 * Whether `{{variable}}` placeholders of the text would merge with a brace
 * next to them (`{${id}}` → `{{{id}}}`), which the runtime cannot tell apart.
 */
const hasBraceNextToPlaceholder = (text: string): boolean =>
  /\{{3}|\}{3}/.test(text);

/**
 * JSX text as React renders it: each line trimmed, whitespace-only lines
 * dropped, lines joined by a space (`\n  , first contact` → `, first contact`).
 */
const normalizeJsxText = (text: string): string => {
  if (!text.includes('\n')) return text;

  const lines = text.split(/\r\n|\n|\r/);

  return lines
    .map((line, index) => {
      let normalizedLine = line;
      if (index > 0) normalizedLine = normalizedLine.replace(/^[ \t]+/, '');
      if (index < lines.length - 1)
        normalizedLine = normalizedLine.replace(/[ \t]+$/, '');
      return normalizedLine;
    })
    .filter((line) => line.length > 0)
    .join(' ');
};

/**
 * Whether an expression renders markup (`cond && <b>x</b>`): such values are
 * not plain insertion strings in every framework.
 */
const containsJsx = (expression: t.Node): boolean => {
  let hasJsx = false;
  t.traverseFast(expression, (node) => {
    if (t.isJSXElement(node) || t.isJSXFragment(node)) hasJsx = true;
  });
  return hasJsx;
};

/** `my-element` → `myElement`, `ProviderAuthEmail` → `providerAuthEmail`. */
const toCamelCaseIdentifier = (name: string): string => {
  const camelCaseName = name
    .replace(/[^\p{L}\p{N}]+(.)?/gu, (_match, character?: string) =>
      character ? character.toUpperCase() : ''
    )
    .replace(/^[^\p{L}_$]+/u, '');

  return camelCaseName
    ? camelCaseName.charAt(0).toLowerCase() + camelCaseName.slice(1)
    : 'value';
};

/**
 * Insertion variable name of an element: its component name
 * (`<ProviderAuthEmail />` → `providerAuthEmail`), or for a plain tag wrapping
 * a single expression, that expression's name (`<b>{label}</b>` → `label`).
 */
const getJsxElementVariableName = (element: t.JSXElement): string => {
  const { name } = element.openingElement;

  if (t.isJSXIdentifier(name) && /^[a-z]/.test(name.name)) {
    const expressionChildren = element.children.filter(
      (child): child is t.JSXExpressionContainer =>
        t.isJSXExpressionContainer(child) &&
        !t.isJSXEmptyExpression(child.expression)
    );
    const hasOnlyOneExpression =
      expressionChildren.length === 1 &&
      element.children.every(
        (child) =>
          child === expressionChildren[0] ||
          (t.isJSXText(child) && child.value.trim().length === 0)
      );
    const expression = expressionChildren[0]?.expression;

    if (hasOnlyOneExpression && t.isExpression(expression)) {
      const expressionName = getInsertionVariableName(expression);
      if (expressionName !== 'value') return expressionName;
    }
  }

  if (t.isJSXIdentifier(name)) return toCamelCaseIdentifier(name.name);
  if (t.isJSXMemberExpression(name))
    return toCamelCaseIdentifier(name.property.name);

  return 'value';
};

/**
 * Readable insertion variable name for an expression: `count` → `count`,
 * `user.name` → `name`, `formatDate(at)` → `formatDate`, otherwise `value`.
 */
const getInsertionVariableName = (expression: t.Expression): string => {
  if (t.isIdentifier(expression)) return expression.name;

  if (t.isJSXElement(expression)) return getJsxElementVariableName(expression);

  if (
    (t.isMemberExpression(expression) ||
      t.isOptionalMemberExpression(expression)) &&
    t.isIdentifier(expression.property)
  )
    return expression.property.name;

  if (t.isCallExpression(expression) || t.isOptionalCallExpression(expression))
    return t.isExpression(expression.callee)
      ? getInsertionVariableName(expression.callee)
      : 'value';

  if (t.isTSNonNullExpression(expression) || t.isTSAsExpression(expression))
    return getInsertionVariableName(expression.expression);

  return 'value';
};

/** Whether evaluating the expression twice may differ from reusing its value. */
const hasSideEffects = (expression: t.Expression): boolean => {
  let isImpure = false;

  t.traverseFast(expression, (node) => {
    if (
      t.isCallExpression(node) ||
      t.isOptionalCallExpression(node) ||
      t.isNewExpression(node) ||
      t.isTaggedTemplateExpression(node) ||
      t.isUpdateExpression(node) ||
      t.isAssignmentExpression(node) ||
      t.isAwaitExpression(node) ||
      t.isYieldExpression(node)
    )
      isImpure = true;
  });

  return isImpure;
};

/** Variables of one insertion, named after their expressions. */
type InsertionVariables = {
  expressions: InsertionExpression[];
  /** Strings of repeated expressions, dropped from the code with them. */
  droppedNodes: t.Node[];
  /** Registers an expression and returns its `{{placeholder}}`. */
  add: (expression: t.Expression) => string;
};

/**
 * Collects the variables of an insertion. Names are unique within the text
 * (`{a.name} … {b.name}` → `name`, `name2`); a repeated expression shares one
 * variable, unless evaluating it again could give another value.
 */
const createInsertionVariables = (fileCode: string): InsertionVariables => {
  const variableNames = new Map<string, string>();
  const expressions: InsertionExpression[] = [];
  const droppedNodes: t.Node[] = [];

  const add = (expression: t.Expression): string => {
    // An element keeps its own variable even when repeated: its texts are
    // extracted in place, so it must stay in the code.
    const identity =
      t.isJSXElement(expression) || hasSideEffects(expression)
        ? `${expression.start}:${expression.end}`
        : fileCode.substring(expression.start!, expression.end!);
    const existingName = variableNames.get(identity);

    if (existingName) {
      t.traverseFast(expression, (node) => {
        if (t.isStringLiteral(node) || t.isTemplateLiteral(node))
          droppedNodes.push(node);
      });

      return `{{${existingName}}}`;
    }

    const baseName = getInsertionVariableName(expression);
    const usedNames = new Set(variableNames.values());
    let name = baseName;

    for (let index = 2; usedNames.has(name); index++) {
      name = `${baseName}${index}`;
    }

    variableNames.set(identity, name);
    expressions.push({ name, node: expression });

    return `{{${name}}}`;
  };

  return { expressions, droppedNodes, add };
};

/**
 * Text of a template literal with its expressions as `{{placeholders}}`, or
 * `null` when it cannot be extracted: `{{placeholder}}` of another engine in
 * the source, braces around an expression, or markup as a value.
 */
const getTemplateText = (
  template: t.TemplateLiteral,
  insertionVariables: InsertionVariables
): string | null => {
  let text = '';

  for (const [index, quasi] of template.quasis.entries()) {
    const quasiText = getQuasiText(quasi);

    if (hasLiteralPlaceholder(quasiText)) return null;

    text += quasiText;

    const expression = template.expressions[index];

    if (!expression) continue;
    if (!t.isExpression(expression) || containsJsx(expression)) return null;

    text += insertionVariables.add(expression);
  }

  return hasBraceNextToPlaceholder(text) ? null : text;
};

/**
 * Handles JSX insertions (elements with multiple children, including expressions).
 * Replaces complex JSX structures with variable-based translations.
 *
 * @param isNodeInsertionAllowed - Whether child elements may become insertion
 *   values (`Authenticated as <Email />` → `Authenticated as {{email}}`). Only
 *   true where the content is read through a hook whose insertion renders
 *   elements; elsewhere the texts around an element are extracted apart.
 */
export const handleJsxInsertionBabel = (
  path: NodePath<t.JSXElement | t.JSXFragment>,
  fileCode: string,
  existingKeys: Set<string>,
  getComponentKeyForPath: (path: NodePath) => string,
  extractedContent: Record<string, Record<string, string>>,
  replacements: BabelReplacement[],
  handledNodes: Set<t.Node>,
  isNodeInsertionAllowed = false
): boolean => {
  const children = path.node.children;

  if (children.length <= 1) return false;

  let combinedString = '';
  let hasSignificantText = false;

  const insertionVariables = createInsertionVariables(fileCode);
  /** Nodes folded into the message, so no other replacement rewrites them. */
  const foldedNodes: t.Node[] = [];

  const pushText = (text: string): void => {
    if (text.trim().length > 0) hasSignificantText = true;
    combinedString += text;
  };

  for (const child of children) {
    if (t.isJSXText(child)) {
      pushText(normalizeJsxText(child.value));
    } else if (t.isJSXExpressionContainer(child)) {
      const expression = child.expression;

      if (t.isJSXEmptyExpression(expression)) continue;

      if (t.isStringLiteral(expression)) {
        // `{' '}` and `{'text'}` are text of the message
        if (hasLiteralPlaceholder(expression.value)) return false;
        pushText(expression.value);
        foldedNodes.push(expression);
      } else if (t.isTemplateLiteral(expression)) {
        const text = getTemplateText(expression, insertionVariables);
        if (text === null) return false;
        if (expression.quasis.some((quasi) => getQuasiText(quasi).trim()))
          hasSignificantText = true;
        combinedString += text;
        foldedNodes.push(expression);
      } else if (containsJsx(expression)) {
        // Elements as values are framework-specific: keep the texts apart
        return false;
      } else {
        combinedString += insertionVariables.add(expression);
      }
    } else if (isNodeInsertionAllowed && t.isJSXElement(child)) {
      combinedString += insertionVariables.add(child);
    } else {
      return false;
    }
  }

  if (!hasSignificantText || hasBraceNextToPlaceholder(combinedString))
    return false;

  const cleanString = collapseHtmlWhitespace(combinedString).trim();

  if (shouldExtract(cleanString)) {
    const componentKey = getComponentKeyForPath(path);
    const edgeWhitespace = getEdgeWhitespace(combinedString);
    const key = getOrGenerateKey(
      cleanString,
      componentKey,
      existingKeys,
      extractedContent
    );

    const { expressions, droppedNodes } = insertionVariables;

    replacements.push({
      path,
      key,
      type: expressions.length > 0 ? 'jsx-insertion' : 'jsx-text-combined',
      componentKey,
      childrenToReplace: children,
      insertionExpressions: expressions,
      ...edgeWhitespace,
    });

    // Child elements stay unhandled: their own texts are extracted in place
    for (const node of [...children, ...foldedNodes, ...droppedNodes]) {
      if (!t.isJSXElement(node)) handledNodes.add(node);
    }
    return true;
  }

  return false;
};

/** Whether a text holds a letter: without one, it is never copy. */
const hasLetter = (text: string): boolean => /\p{L}/u.test(text);

/**
 * Whether a node looks like a text, judging by its value only. Every text the
 * extraction replaces holds such a node.
 */
const isTextLikeNode = (node: t.Node): boolean => {
  switch (node.type) {
    case 'JSXText':
      return hasLetter(node.value);
    case 'JSXExpressionContainer':
      return (
        t.isStringLiteral(node.expression) && hasLetter(node.expression.value)
      );
    case 'StringLiteral':
      return shouldExtract(node.value);
    case 'TemplateLiteral':
      return node.quasis.some((quasi) => hasLetter(getQuasiText(quasi)));
    default:
      return false;
  }
};

/**
 * Whether a file may hold a string to extract. Most files hold none: they
 * skip the scope analysis and the traversal, the slow part of the extraction.
 *
 * A first pass looks at the values only. When it finds one, a second pass
 * leaves out the strings that are code because of where they sit (class
 * names, module specifiers, logs).
 */
const hasExtractableString = (ast: t.File, fileCode: string): boolean => {
  let isFound = false;

  t.traverseFast(ast, (node) => {
    if (!isTextLikeNode(node)) return;

    isFound = true;
    return t.traverseFast.stop;
  });

  if (!isFound) return false;

  isFound = false;

  walkScript(ast.program, (scriptNode, ancestors) => {
    if (isFound) return false;

    const node = scriptNode as t.Node;

    if (!isTextLikeNode(node)) return true;

    const parent = ancestors.at(-1) as t.Node | undefined;

    if (t.isStringLiteral(node)) {
      isFound = !isTechnicalString(node, ancestors);
    } else if (t.isTemplateLiteral(node)) {
      isFound =
        // Joined with the texts next to it
        t.isJSXExpressionContainer(parent) ||
        (!isTechnicalString(node, ancestors) &&
          shouldExtract(
            getTemplateText(node, createInsertionVariables(fileCode)) ?? ''
          ));
    } else {
      // `className={'flex'}`: decided on the string itself
      isFound = !t.isJSXAttribute(parent);
    }

    return !isFound;
  });

  return isFound;
};

/**
 * Traverses the AST to identify components and extract content.
 * Returns extraction results and metadata about which components need Intlayer hooks.
 *
 * Strings read at module scope or by plain helper functions go through
 * `getIntlayer`. When the file's components read the same dictionary through
 * `useIntlayer`, those strings move to a `<key>-module` dictionary (see
 * `splitModuleScopeContent`). Module-scope values are resolved once, when the
 * module evaluates, so they keep the locale active at that moment.
 */
export const extractBabelContentForComponents = (
  ast: t.File,
  fileCode: string,
  existingKeys: Set<string>,
  defaultKey: string = 'default',
  configuration: IntlayerConfig,
  filePath: string,
  unmergedDictionaries: Record<string, unknown> = {},
  selection?: SourceSelection,
  { supportsNodeInsertion = false }: ExtractBabelContentOptions = {}
): {
  extractedContent: Record<string, Record<string, string>>;
  replacements: BabelReplacement[];
  componentsNeedingHooks: Set<NodePath>;
  componentKeyMap: Map<t.Node, string>;
  hookMap: Map<t.Node, 'useIntlayer' | 'getIntlayer'>;
  /** Cached `getExistingIntlayerInfo` result per component node, so callers do not re-traverse. */
  existingInfoByNode: Map<t.Node, ExistingIntlayerInfo | undefined>;
  /** Function (or Program) whose call gives a path its content. */
  getProviderPath: (path: NodePath) => NodePath | undefined;
} => {
  let extractedContent: Record<string, Record<string, string>> = {};
  const replacements: BabelReplacement[] = [];
  const handledNodes = new Set<t.Node>();
  const attributeOptions: TranslatableAttributeOptions = {
    attributes: configuration.compiler?.extractAttributes,
    componentProps: configuration.compiler?.extractComponentProps,
  };
  const componentKeyMap = new Map<t.Node, string>();
  const hookMap = new Map<t.Node, 'useIntlayer' | 'getIntlayer'>();
  const usedKeysInFile = new Set<string>();
  let globalFileKey: string | undefined;

  const componentPaths: NodePath[] = [];

  if (!hasExtractableString(ast, fileCode))
    return {
      extractedContent,
      replacements,
      componentsNeedingHooks: new Set(),
      componentKeyMap,
      hookMap,
      existingInfoByNode: new Map(),
      getProviderPath: () => undefined,
    };

  /** Paths that may hold a text, in source order. */
  const textPaths: NodePath[] = [];

  // Every key is resolved before the first text is read: the texts are only
  // collected here, so the file is traversed once
  traverse(ast, {
    'Program|FunctionDeclaration|ArrowFunctionExpression|FunctionExpression'(
      path: NodePath
    ) {
      componentPaths.push(path);
    },
    'JSXElement|JSXFragment|JSXText|JSXAttribute|StringLiteral|TemplateLiteral'(
      path: NodePath
    ) {
      textPaths.push(path);
    },
  });

  // `getExistingIntlayerInfo` traverses the component body, so resolve it a
  // single time per component and share the cache with every later phase
  // (including the caller, via the returned `existingInfoByNode`).
  const existingInfoByNode = new Map<
    t.Node,
    ExistingIntlayerInfo | undefined
  >();
  const componentNodeToPath = new Map<t.Node, NodePath>();
  const mayCallIntlayer = /\b(?:use|get)Intlayer\b/.test(fileCode);
  for (const path of componentPaths) {
    const existingInfo = mayCallIntlayer
      ? getExistingIntlayerInfo(path)
      : undefined;

    // A class field is read through `this`, which functions and other classes
    // of the file do not share: their strings get a content of their own
    existingInfoByNode.set(
      path.node,
      existingInfo?.isClassField ? undefined : existingInfo
    );
    componentNodeToPath.set(path.node, path);
  }

  // Pre-scan non-Program paths to collect their existing dictionary keys before the
  // Program scope is assigned. Without this, Program is processed first (depth-first
  // traversal) and creates a new file-path-derived key even when a child component
  // already declares a specific dictionary (e.g. useIntlayer('dashboard-sidebar')).
  for (const path of componentPaths) {
    if (path.isProgram()) continue;
    const existingInfo = existingInfoByNode.get(path.node);
    if (existingInfo) {
      usedKeysInFile.add(existingInfo.key);
    }
  }

  for (const path of componentPaths) {
    const existingInfo = existingInfoByNode.get(path.node);

    if (existingInfo) {
      componentKeyMap.set(path.node, existingInfo.key);
      usedKeysInFile.add(existingInfo.key);
      hookMap.set(path.node, existingInfo.hook);
    } else {
      if (path.isProgram()) {
        if (!globalFileKey) {
          // Reuse the dominant existing key from child components so that
          // module-level strings join the same dictionary rather than
          // creating a new file-path-derived one (e.g. 'route').
          const dominantKey =
            usedKeysInFile.size > 0 ? [...usedKeysInFile][0] : undefined;
          if (dominantKey) {
            globalFileKey = dominantKey;
          } else {
            globalFileKey = resolveDictionaryKey(
              defaultKey,
              filePath,
              configuration,
              unmergedDictionaries,
              usedKeysInFile,
              isComponentDictionaryKey
            );
            usedKeysInFile.add(globalFileKey);
          }
        }
        componentKeyMap.set(path.node, globalFileKey);
        hookMap.set(path.node, 'getIntlayer');
      } else {
        let inheritedKey: string | undefined;
        let parent = getContentScopeParent(path);
        while (parent) {
          if (componentKeyMap.has(parent.node)) {
            inheritedKey = componentKeyMap.get(parent.node);
            break;
          }
          parent = getContentScopeParent(parent);
        }

        if (!inheritedKey) {
          if (!globalFileKey) {
            globalFileKey = resolveDictionaryKey(
              defaultKey,
              filePath,
              configuration,
              unmergedDictionaries,
              usedKeysInFile,
              isComponentDictionaryKey
            );
            usedKeysInFile.add(globalFileKey);
          }
          inheritedKey = globalFileKey;
        }

        componentKeyMap.set(path.node, inheritedKey);

        const compName = getComponentName(path);
        const isComponent =
          compName !== undefined &&
          /^[A-Z]/.test(compName) &&
          isComponentFunction(path, compName);
        const isHook = compName ? /^use[A-Z]/.test(compName) : false;
        hookMap.set(
          path.node,
          isComponent || isHook ? 'useIntlayer' : 'getIntlayer'
        );
      }
    }
  }

  // Field names a new string must not take: the ones the components already
  // read through their hook (their text may differ), and for a partial
  // extraction, which merges, every field declared in the target dictionaries.
  for (const path of componentPaths) {
    const existingInfo = existingInfoByNode.get(path.node);
    const readFields = existingInfo
      ? getReadFieldsOfComponent(path, existingInfo)
      : new Set<string>();
    const reservedNames =
      selection || readFields === 'all'
        ? getDeclaredFieldNames(
            unmergedDictionaries,
            componentKeyMap.get(path.node) ?? defaultKey
          )
        : readFields;

    for (const name of reservedNames) existingKeys.add(name);
  }

  const reservedFieldNames = new Set(existingKeys);

  const getComponentKeyForPath = (path: NodePath): string => {
    let current: NodePath | null = path;
    while (current) {
      if (componentKeyMap.has(current.node)) {
        return componentKeyMap.get(current.node)!;
      }
      current = getContentScopeParent(current);
    }
    return globalFileKey || defaultKey;
  };

  /**
   * Whether the content of `path` is read through `useIntlayer`, whose
   * insertion renders elements: the outermost enclosing function (the one
   * that receives the hook) is a component or a hook, and no enclosing
   * function already reads it through an existing `getIntlayer`.
   */
  const isNodeInsertionAllowed = (path: NodePath): boolean => {
    if (!supportsNodeInsertion) return false;

    let outermostFunction: NodePath | undefined;

    for (
      let current = getContentScopeParent(path);
      current;
      current = getContentScopeParent(current)
    ) {
      if (current.isProgram() || !componentNodeToPath.has(current.node))
        continue;

      const existingInfo = existingInfoByNode.get(current.node);

      if (existingInfo) return existingInfo.hook === 'useIntlayer';

      outermostFunction = current;
    }

    return (
      outermostFunction !== undefined &&
      hookMap.get(outermostFunction.node) === 'useIntlayer'
    );
  };

  const ignoreDirectives = getExtractionIgnoreDirectives(fileCode);
  const hasKeptElement = mayHoldKeptElement(fileCode);

  /**
   * Start offset of the JSX element a string directly belongs to: its text,
   * a `{'literal'}` child, or one of its attributes.
   */
  const getEnclosingJsxElementStart = (path: NodePath): number | undefined => {
    let current: NodePath | null = path.parentPath;

    if (current?.isJSXExpressionContainer()) current = current.parentPath;
    if (current?.isJSXAttribute()) current = current.parentPath;
    if (current?.isJSXOpeningElement()) current = current.parentPath;

    return current?.isJSXElement() || current?.isJSXFragment()
      ? (current.node.start ?? undefined)
      : undefined;
  };

  /**
   * Whether `path` runs before the existing call that provides its content:
   * `const label = 'Save all'; const content = useIntlayer('key');`.
   */
  const isEvaluatedBeforeContent = (path: NodePath): boolean => {
    const functionNode = (
      path.getFunctionParent() ?? path.scope.getProgramParent().path
    ).node;
    const existingInfo = existingInfoByNode.get(functionNode);

    return (
      existingInfo !== undefined &&
      !existingInfo.isAccessor &&
      (path.node.start ?? 0) < (existingInfo.availableFrom ?? 0)
    );
  };

  /**
   * Whether an `intlayer-ignore-line` / `intlayer-ignore-next-line` directive
   * covers the string: on the line where its text starts, or on the opening
   * tag of its JSX element. `<style>` and `<script>` are always ignored.
   */
  const isIgnoredPath = (path: NodePath): boolean => {
    const { node } = path;

    if (hasKeptElement && isInsideKeptElement(path)) return true;
    if (mayCallIntlayer && isEvaluatedBeforeContent(path)) return true;

    if (typeof node.start === 'number') {
      const text = t.isJSXText(node) ? node.value : '';
      const leadingWhitespaceLength = text.length - text.trimStart().length;

      if (
        ignoreDirectives.isOffsetIgnored(node.start + leadingWhitespaceLength)
      )
        return true;
    }

    return ignoreDirectives.isOffsetIgnored(getEnclosingJsxElementStart(path));
  };

  /** Registers the text `path` holds, to be replaced by its content. */
  const addText = (
    path: NodePath,
    type: BabelReplacement['type'],
    text: string,
    edgeWhitespace: EdgeWhitespace,
    insertionExpressions?: InsertionExpression[]
  ): void => {
    const componentKey = getComponentKeyForPath(path);

    replacements.push({
      path,
      key: getOrGenerateKey(text, componentKey, existingKeys, extractedContent),
      type,
      componentKey,
      insertionExpressions,
      ...edgeWhitespace,
    });
  };

  const extractJsxText = (path: NodePath<t.JSXText>): void => {
    const text = normalizeJsxText(path.node.value);

    if (!shouldExtract(text) || isIgnoredPath(path)) return;

    addText(
      path,
      'jsx-text',
      collapseHtmlWhitespace(text).trim(),
      // Whitespace next to an element or expression on the same line renders
      getEdgeWhitespace(text)
    );
  };

  const extractJsxAttribute = (path: NodePath<t.JSXAttribute>): void => {
    const { value } = path.node;

    if (
      !t.isStringLiteral(value) ||
      !isTranslatableJsxAttribute(path, value.value, attributeOptions) ||
      hasLiteralPlaceholder(value.value) ||
      !shouldExtract(value.value) ||
      isIgnoredPath(path)
    )
      return;

    addText(
      path,
      'jsx-attribute',
      value.value.trim(),
      getEdgeWhitespace(value.value)
    );
  };

  const extractStringLiteral = (path: NodePath<t.StringLiteral>): void => {
    const text = path.node.value;

    if (
      path.parentPath?.isJSXAttribute() ||
      hasLiteralPlaceholder(text) ||
      !shouldExtract(text) ||
      isTechnicalString(path.node, getAncestorNodes(path)) ||
      isNonTranslatableJsxAttributeValue(path, attributeOptions) ||
      isIgnoredPath(path)
    )
      return;

    // `'Use $skill in ' + link` concatenates: the space is part of the code
    addText(path, 'string-literal', text.trim(), getEdgeWhitespace(text));
  };

  const extractTemplateLiteral = (path: NodePath<t.TemplateLiteral>): void => {
    if (
      !path.node.quasis.some((quasi) => getQuasiText(quasi).trim()) ||
      isTechnicalString(path.node, getAncestorNodes(path)) ||
      isNonTranslatableJsxAttributeValue(path, attributeOptions) ||
      isIgnoredPath(path)
    )
      return;

    const insertionVariables = createInsertionVariables(fileCode);
    const text = getTemplateText(path.node, insertionVariables);

    if (text === null || !shouldExtract(text)) return;

    // The line breaks are part of the value (messages, `<pre>`)
    addText(
      path,
      'template-literal',
      text.trim(),
      getEdgeWhitespace(text),
      insertionVariables.expressions
    );

    for (const node of insertionVariables.droppedNodes) handledNodes.add(node);
  };

  for (const path of textPaths) {
    if (handledNodes.has(path.node)) continue;

    if (path.isJSXText()) extractJsxText(path);
    else if (path.isStringLiteral()) extractStringLiteral(path);
    else if (path.isJSXAttribute()) extractJsxAttribute(path);
    else if (path.isTemplateLiteral()) extractTemplateLiteral(path);
    else if (
      (path.isJSXElement() || path.isJSXFragment()) &&
      path.node.children.length > 1 &&
      !isIgnoredPath(path)
    ) {
      handleJsxInsertionBabel(
        path,
        fileCode,
        existingKeys,
        getComponentKeyForPath,
        extractedContent,
        replacements,
        handledNodes,
        isNodeInsertionAllowed(path)
      );
    }
  }

  // Extract only what the selection covers: hooks are then injected only in
  // the components that receive one of the kept replacements.
  if (selection) {
    const selectedReplacements = replacements.filter((replacement) =>
      isReplacementInSelection(replacement, selection)
    );
    const selectedContent: Record<string, Record<string, string>> = {};

    for (const { componentKey, key } of selectedReplacements) {
      const value = extractedContent[componentKey]?.[key];

      if (value === undefined) continue;

      selectedContent[componentKey] ??= {};
      selectedContent[componentKey][key] = value;
    }

    replacements.splice(0, replacements.length, ...selectedReplacements);
    extractedContent = selectedContent;
  }

  /** Nodes enclosing a replacement whose content variable it may read. */
  const nodesHoldingText = new Set<t.Node>();
  /** Whether a text belongs to the module itself, not to one of its functions. */
  let isTextAtModuleScope = false;

  for (const { path } of replacements) {
    let isInFunction = false;

    for (
      let current: NodePath | null = path;
      current;
      current = getContentScopeParent(current)
    ) {
      nodesHoldingText.add(current.node);

      if (current.isProgram()) isTextAtModuleScope ||= !isInFunction;
      else isInFunction ||= componentNodeToPath.has(current.node);
    }
  }

  /** Whether a function around `componentPath` already gives it `key`. */
  const isKeyProvidedByAncestor = (
    componentPath: NodePath,
    key: string | undefined
  ): boolean => {
    for (
      let current = getContentScopeParent(componentPath);
      current;
      current = getContentScopeParent(current)
    ) {
      // The ancestors of a function holding a text hold it as well
      if (
        !current.isProgram() &&
        componentNodeToPath.has(current.node) &&
        componentKeyMap.get(current.node) === key &&
        (nodesHoldingText.has(current.node) ||
          existingInfoByNode.get(current.node))
      )
        return true;
    }

    return false;
  };

  const componentsNeedingHooks = new Set(
    componentPaths.filter((componentPath) =>
      componentPath.isProgram()
        ? isTextAtModuleScope
        : nodesHoldingText.has(componentPath.node) &&
          !isKeyProvidedByAncestor(
            componentPath,
            componentKeyMap.get(componentPath.node)
          )
    )
  );

  /**
   * Function (or Program) giving `path` its content: through its existing
   * call, or the one to inject.
   */
  const getProviderPath = (path: NodePath): NodePath | undefined => {
    for (
      let current: NodePath | null = path;
      current;
      current = getContentScopeParent(current)
    ) {
      const componentPath = componentNodeToPath.get(current.node);

      if (
        componentPath &&
        (existingInfoByNode.get(current.node) ||
          componentsNeedingHooks.has(componentPath))
      )
        return componentPath;
    }

    return undefined;
  };

  extractedContent = splitModuleScopeContent({
    replacements,
    extractedContent,
    componentsNeedingHooks,
    componentKeyMap,
    componentNodeToPath,
    hookMap,
    existingInfoByNode,
    getProviderPath,
    resolveModuleScopeKey: (baseKey) => {
      const moduleScopeKey = resolveDictionaryKey(
        getModuleScopeDictionaryKey(baseKey),
        filePath,
        configuration,
        unmergedDictionaries,
        usedKeysInFile,
        isModuleScopeDictionaryKey
      );
      usedKeysInFile.add(moduleScopeKey);
      return moduleScopeKey;
    },
  });

  // A partial extraction only adds fields, so it never moves a name
  if (!selection) {
    extractedContent = applyStableContentKeys({
      replacements,
      extractedContent,
      unmergedDictionaries,
      defaultLocale: configuration.internationalization?.defaultLocale,
      reservedFieldNames,
    });
  }

  return {
    extractedContent,
    replacements,
    componentsNeedingHooks,
    componentKeyMap,
    hookMap,
    existingInfoByNode,
    getProviderPath,
  };
};

type ApplyStableContentKeysParams = {
  replacements: BabelReplacement[];
  extractedContent: Record<string, Record<string, string>>;
  unmergedDictionaries: Record<string, unknown>;
  defaultLocale: string | undefined;
  /** Names the components already read through their hook. */
  reservedFieldNames: ReadonlySet<string>;
};

/**
 * Renames the extracted fields so each text keeps the field its dictionary
 * already stores it under (see `getStableContentKeys`). Rewrites the
 * replacements' keys in place and returns the renamed content.
 */
const applyStableContentKeys = ({
  replacements,
  extractedContent,
  unmergedDictionaries,
  defaultLocale,
  reservedFieldNames,
}: ApplyStableContentKeysParams): Record<string, Record<string, string>> =>
  Object.fromEntries(
    Object.entries(extractedContent).map(([dictionaryKey, content]) => {
      const renamedKeys = getStableContentKeys(
        content,
        [unmergedDictionaries[dictionaryKey] ?? []].flat() as Dictionary[],
        defaultLocale,
        reservedFieldNames
      );

      for (const replacement of replacements) {
        if (replacement.componentKey !== dictionaryKey) continue;

        replacement.key = renamedKeys.get(replacement.key) ?? replacement.key;
      }

      return [
        dictionaryKey,
        Object.fromEntries(
          Object.entries(content).map(([key, text]) => [
            renamedKeys.get(key) ?? key,
            text,
          ])
        ),
      ];
    })
  );

type SplitModuleScopeContentParams = {
  replacements: BabelReplacement[];
  extractedContent: Record<string, Record<string, string>>;
  componentsNeedingHooks: Set<NodePath>;
  componentKeyMap: Map<t.Node, string>;
  componentNodeToPath: Map<t.Node, NodePath>;
  hookMap: Map<t.Node, 'useIntlayer' | 'getIntlayer'>;
  existingInfoByNode: Map<t.Node, ExistingIntlayerInfo | undefined>;
  getProviderPath: (path: NodePath) => NodePath | undefined;
  /** Resolves (and reserves) the module-scope key paired with a key. */
  resolveModuleScopeKey: (baseKey: string) => string;
};

/**
 * Moves the strings read through a generated `getIntlayer` (module scope,
 * plain helper functions) to a `<key>-module` dictionary when components of
 * the same file read that key through `useIntlayer`.
 *
 * The optimizer compiles `getIntlayer('key')` to a static import of the
 * dictionary with every locale, and `useIntlayer('key')` to a per-locale
 * chunk loaded on demand. Sharing one key would inline the components' whole
 * dictionary, in every locale, into the module that declares a single
 * top-level label. Rewrites the replacements' keys in place and returns the
 * content regrouped by dictionary.
 */
const splitModuleScopeContent = ({
  replacements,
  extractedContent,
  componentsNeedingHooks,
  componentKeyMap,
  componentNodeToPath,
  hookMap,
  existingInfoByNode,
  getProviderPath,
  resolveModuleScopeKey,
}: SplitModuleScopeContentParams): Record<string, Record<string, string>> => {
  /** Keys some function of the file reads through `useIntlayer`. */
  const reactiveKeys = new Set<string>();

  for (const [node, existingInfo] of existingInfoByNode) {
    if (existingInfo?.hook === 'useIntlayer')
      reactiveKeys.add(existingInfo.key);
    else if (
      !existingInfo &&
      hookMap.get(node) === 'useIntlayer' &&
      componentsNeedingHooks.has(componentNodeToPath.get(node)!)
    ) {
      const key = componentKeyMap.get(node);
      if (key) reactiveKeys.add(key);
    }
  }

  const movedProviders = new Set<NodePath>();
  const moduleScopeKeyByBaseKey = new Map<string, string>();

  for (const providerPath of componentsNeedingHooks) {
    if (existingInfoByNode.get(providerPath.node)) continue;
    if (hookMap.get(providerPath.node) !== 'getIntlayer') continue;

    const baseKey = componentKeyMap.get(providerPath.node);
    if (!baseKey || !reactiveKeys.has(baseKey)) continue;

    let moduleScopeKey = moduleScopeKeyByBaseKey.get(baseKey);
    if (!moduleScopeKey) {
      moduleScopeKey = resolveModuleScopeKey(baseKey);
      moduleScopeKeyByBaseKey.set(baseKey, moduleScopeKey);
    }

    componentKeyMap.set(providerPath.node, moduleScopeKey);
    movedProviders.add(providerPath);
  }

  if (movedProviders.size === 0) return extractedContent;

  const textByField = new Map(
    Object.values(extractedContent).flatMap((content) =>
      Object.entries(content)
    )
  );

  for (const replacement of replacements) {
    const providerPath = getProviderPath(replacement.path);

    if (providerPath && movedProviders.has(providerPath)) {
      replacement.componentKey = componentKeyMap.get(providerPath.node)!;
    }
  }

  // Each dictionary keeps the fields its replacements read; a field read from
  // both scopes lands in both
  const regroupedContent: Record<string, Record<string, string>> = {};

  for (const { componentKey, key } of replacements) {
    const text = extractedContent[componentKey]?.[key] ?? textByField.get(key);
    if (text === undefined) continue;

    regroupedContent[componentKey] ??= {};
    regroupedContent[componentKey][key] = text;
  }

  return regroupedContent;
};
