/**
 * Resolve Intlayer nodes (Translation, Markdown, HTML, Insertion, Enumeration,
 * Condition, Gender, Plural, Nested, …) into plain values for one locale, and
 * format them as short previews (hovers, inline values, inlay hints).
 *
 * The result keeps the shape declared in the content file: branch nodes stay
 * objects keyed by their branch, arrays stay arrays, and insertion
 * placeholders (`{{name}}`) stay in the text — a preview has no runtime
 * arguments to interpolate them with.
 */

import {
  CONDITION,
  type ContentNodeType,
  ENUMERATION,
  escapeFieldKey,
  GENDER,
  getContentNodeType,
  getNodeAttribute,
  getNodeContent,
  isNodeOfType,
  NESTED,
  PLURAL,
  SELECT,
  TRANSLATION,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';

/** A content object, as the built dictionaries store it. */
type ContentRecord = Record<string, unknown>;

/** Nodes holding a map of branches selected by a runtime argument. */
const BRANCH_NODE_TYPES: ReadonlySet<ContentNodeType> = new Set([
  ENUMERATION,
  PLURAL,
  CONDITION,
  GENDER,
  SELECT,
]);

/** Framework accessors that read a node's value rather than a field. */
const ACCESSOR_NAMES = new Set(['use', 'value', 'raw']);

/** Guard against cyclic nest() references. */
const MAX_RESOLUTION_DEPTH = 12;

/** Default length of a preview before it is cut with `...`. */
const DEFAULT_PREVIEW_LENGTH = 60;

const isContentRecord = (value: unknown): value is ContentRecord =>
  typeof value === 'object' && value !== null;

/**
 * Drop a trailing framework accessor (`content.title.value`).
 *
 * @returns The field path, and whether an accessor was dropped.
 */
export const stripAccessorSuffix = (
  fieldPath: string[]
): { fieldPath: string[]; hasAccessor: boolean } => {
  const hasAccessor = ACCESSOR_NAMES.has(fieldPath.at(-1) ?? '');

  return {
    fieldPath: hasAccessor ? fieldPath.slice(0, -1) : fieldPath,
    hasAccessor,
  };
};

/**
 * Reads the content of another dictionary, for `nest()` nodes. Synchronous:
 * callers preload the dictionaries they need (see
 * `collectNestedNodeDictionaryKeys`).
 */
export type NestedDictionaryResolver = (dictionaryKey: string) => unknown;

/** Whether `value` is a (serialised) React element. */
export const isReactElementLike = (value: unknown): value is ContentRecord =>
  isContentRecord(value) && ('$$typeof' in value || 'props' in value);

const resolveNode = (
  node: unknown,
  locale: string,
  resolveNested: NestedDictionaryResolver | undefined,
  depth: number
): unknown => {
  if (!isContentRecord(node) || depth > MAX_RESOLUTION_DEPTH) return node;

  if (Array.isArray(node)) {
    return node.map((child) =>
      resolveNode(child, locale, resolveNested, depth + 1)
    );
  }

  const nodeType = getContentNodeType(node);

  if (!nodeType) {
    // React elements are handed to the caller untouched — they are rendered
    // by walking their children, not by mapping their keys.
    if (isReactElementLike(node)) return node;

    return Object.fromEntries(
      Object.entries(node).map(([key, value]) => [
        unescapeFieldKey(key),
        resolveNode(value, locale, resolveNested, depth + 1),
      ])
    );
  }

  const payload = getNodeContent(node, nodeType);

  // Multilingual node → the requested locale (then English, then any)
  if (nodeType === TRANSLATION && isContentRecord(payload)) {
    const localizedValue =
      payload[locale] ?? payload.en ?? Object.values(payload)[0];

    return resolveNode(localizedValue, locale, resolveNested, depth + 1);
  }

  // nest('otherDictionary', 'path.in.it')
  if (nodeType === NESTED && typeof payload === 'string') {
    const dictionaryKey = payload;
    const path = getNodeAttribute<string>(node, 'path');
    const nestedContent = resolveNested?.(dictionaryKey);
    const label = path ? `${dictionaryKey}.${path}` : dictionaryKey;

    // Dictionary not loaded (or not built): show the reference itself
    if (!nestedContent) return label;

    const target = getValueFromPath(
      nestedContent,
      path ? path.split('.') : [],
      locale,
      false
    );

    if (target === null || target === undefined) return label;

    return resolveNode(target, locale, resolveNested, depth + 1);
  }

  // enu / plural / cond / gender / select → the branch map, each resolved
  if (BRANCH_NODE_TYPES.has(nodeType) && isContentRecord(payload)) {
    return Object.fromEntries(
      Object.entries(payload).map(([branchKey, branchValue]) => [
        branchKey,
        resolveNode(branchValue, locale, resolveNested, depth + 1),
      ])
    );
  }

  // md / html / insert / file wrappers (and any node keeping its payload
  // under its own key) → that payload
  if (payload === undefined) return node;

  return resolveNode(payload, locale, resolveNested, depth + 1);
};

/** Resolve `node` to a plain value for `locale`. */
export const resolveIntlayerNode = (
  node: unknown,
  locale: string,
  resolveNested?: NestedDictionaryResolver
): unknown => resolveNode(node, locale, resolveNested, 0);

/**
 * Every dictionary key referenced by a `nest()` node inside `node`. Callers
 * preload these before resolving, so `nest()` previews show the target content
 * instead of the reference.
 */
export const collectNestedNodeDictionaryKeys = (node: unknown): string[] => {
  const keys = new Set<string>();

  const walk = (current: unknown, depth: number): void => {
    if (!isContentRecord(current) || depth > MAX_RESOLUTION_DEPTH) return;

    const dictionaryKey = isNodeOfType(current, NESTED)
      ? getNodeContent(current, NESTED)
      : undefined;

    if (typeof dictionaryKey === 'string') keys.add(dictionaryKey);

    for (const value of Object.values(current)) walk(value, depth + 1);
  };

  walk(node, 0);

  return [...keys];
};

/**
 * Traverse a dictionary content object along `path`, skipping framework
 * accessors (`.use`, `.value`, `.raw`).
 *
 * @param resolve - Resolve the reached node for `locale` (default `true`).
 * @returns `null` when the first segment is not part of the content.
 */
export const getValueFromPath = (
  content: unknown,
  path: string[],
  locale: string,
  resolve = true,
  resolveNested?: NestedDictionaryResolver
): unknown => {
  let current = content;
  let consumedKeys = 0;

  for (const key of path) {
    if (ACCESSOR_NAMES.has(key)) continue;

    // A field read as `$price` is declared escaped (`$$price`)
    const contentKey = escapeFieldKey(key);

    // Own properties only: `content.list.map(…)` must not resolve `map` to
    // `Array.prototype.map`.
    if (isContentRecord(current) && Object.hasOwn(current, contentKey)) {
      current = current[contentKey];
      consumedKeys++;
      continue;
    }

    // A segment that is not part of the content (a method call on the value,
    // e.g. `.map(…).join(…)`) ends the traversal: preview what was reached.
    if (consumedKeys > 0) break;

    return null;
  }

  return resolve
    ? resolveIntlayerNode(current, locale, resolveNested)
    : current;
};

/** The text a serialised React element renders. */
const extractTextFromReactNode = (node: unknown): string => {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) return node.map(extractTextFromReactNode).join('');

  if (isContentRecord(node) && isContentRecord(node.props)) {
    return extractTextFromReactNode(node.props.children);
  }

  return '';
};

/**
 * JSON for arrays and objects, with React elements flattened to their text so
 * they do not serialise as `{}`.
 */
const stringifyStructure = (value: unknown): string => {
  try {
    return JSON.stringify(value, (_key, entry: unknown) =>
      isReactElementLike(entry) ? extractTextFromReactNode(entry) : entry
    );
  } catch {
    // Cyclic or non-serialisable value — nothing meaningful to preview
    return '';
  }
};

/**
 * One-line preview of a resolved value. Leaves are shown as-is (insertion
 * placeholders such as `{{name}}` included); arrays, branch maps and objects
 * are shown as JSON, so the preview mirrors what the content file declares.
 *
 * @returns `null` when there is nothing to show.
 */
export const formatContentPreview = (
  value: unknown,
  maxLength: number = DEFAULT_PREVIEW_LENGTH
): string | null => {
  if (value === null || value === undefined) return null;

  let text = '';

  if (typeof value === 'string') {
    text = value;
  } else if (typeof value === 'number' || typeof value === 'boolean') {
    text = String(value);
  } else if (isReactElementLike(value)) {
    text = extractTextFromReactNode(value);
  } else if (typeof value === 'object') {
    text = stringifyStructure(value);
  }

  text = text.replace(/\s+/g, ' ').trim();

  if (!text) return null;

  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

/**
 * The content previews are read from. Per-locale catalogs build one dictionary
 * per locale file: the default locale's wins, then a multilingual one (no
 * `locale`), then any.
 */
export const pickPreviewContent = <
  TDictionary extends { content?: unknown; locale?: string },
>(
  dictionaries: TDictionary[],
  defaultLocale: string
): unknown => {
  const withContent = dictionaries.filter((dictionary) => dictionary.content);

  return (
    (
      withContent.find((dictionary) => dictionary.locale === defaultLocale) ??
      withContent.find((dictionary) => !dictionary.locale) ??
      withContent[0]
    )?.content ?? null
  );
};
