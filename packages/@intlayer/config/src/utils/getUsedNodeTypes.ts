import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getContentNodeType,
  INSERTION,
  MARKDOWN,
  NESTED,
  PLUGIN_NODE_TYPES,
  PREACT_NODE,
  REACT_NODE,
  SOLID_NODE,
  TRANSLATION,
  getNodeContent,
  isNodeOfType,
} from '@intlayer/types/nodeType';

export type PluginNodeType = (typeof PLUGIN_NODE_TYPES)[number];

/**
 * Detect whether a plain object looks like a serialized React or Preact
 * element: `{ key, props, … }`. The development-only `_store` / `_owner`
 * fields are not required, a production build writes elements without them.
 */
const isReactLikeElement = (obj: Record<string, unknown>): boolean =>
  typeof obj.props !== 'undefined' && 'key' in obj;

/**
 * Detect whether a plain object looks like a serialized Solid element.
 * Solid JSX is serialized as: { type, props } without the React-specific
 * `_store` / `_owner` internal fields.
 */
const isSolidLikeElement = (obj: Record<string, unknown>): boolean =>
  typeof obj.props !== 'undefined' &&
  typeof obj._store === 'undefined' &&
  'type' in obj;

/** Recursively collect the type of every content node found in a value. */
const collectNodeTypes = (value: unknown, result: Set<string>): void => {
  if (!value || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    for (const item of value) collectNodeTypes(item, result);
    return;
  }

  const obj = value as Record<string, unknown>;

  const nodeType = getContentNodeType(obj);

  if (nodeType) {
    result.add(nodeType);
  } else if (isReactLikeElement(obj)) {
    // Serialized React / Preact JSX element — both use { key, props }
    result.add(REACT_NODE);
    result.add(PREACT_NODE);
  } else if (isSolidLikeElement(obj)) {
    result.add(SOLID_NODE);
  }

  for (const key of Object.keys(obj)) {
    collectNodeTypes(obj[key], result);
  }
};

/**
 * Returns the set of NodeType strings actually used across the given
 * built dictionaries.
 *
 * @example
 * const used = getUsedNodeTypes(getDictionaries(config));
 * // Set { 'translation', 'enumeration' }
 */
export const getUsedNodeTypes = (
  dictionaries: Record<string, Dictionary> | Dictionary[]
): PluginNodeType[] => {
  const result = new Set<PluginNodeType>();
  const dicts = Array.isArray(dictionaries)
    ? dictionaries
    : Object.values(dictionaries);

  for (const dict of dicts) {
    collectNodeTypes(dict.content, result);
  }

  return [...result];
};

/**
 * Name of the front matter of `md()` nodes among the unused node types: it
 * gives the `INTLAYER_NODE_TYPE_MARKDOWN_METADATA` variable.
 */
export const MARKDOWN_METADATA = 'markdownMetadata';

/** A node type, or a part of one, the bundle can leave out. */
export type UnusedNodeType = PluginNodeType | typeof MARKDOWN_METADATA;

type NodeTypesConfiguration = Pick<IntlayerConfig, 'compiler'> &
  Partial<Pick<IntlayerConfig, 'editor' | 'liveContent'>>;

const FRONT_MATTER_REGEX = /^\s*---/;

/** Whether the source of a markdown node may start with a front matter. */
const mayHoldFrontMatter = (markdownSource: unknown): boolean => {
  if (typeof markdownSource === 'string') {
    return FRONT_MATTER_REGEX.test(markdownSource);
  }
  if (!markdownSource || typeof markdownSource !== 'object') return false;

  // The source is in another dictionary
  if (isNodeOfType(markdownSource, NESTED)) return true;

  return Object.values(markdownSource).some(mayHoldFrontMatter);
};

/** Whether a markdown node of the content may hold a front matter. */
const hasMarkdownMetadata = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') return false;

  if (
    isNodeOfType(value, MARKDOWN) &&
    mayHoldFrontMatter(getNodeContent(value, MARKDOWN))
  ) {
    return true;
  }

  return Object.values(value).some(hasMarkdownMetadata);
};

/**
 * Whether the front matter parser can be left out: no dictionary has a front
 * matter, and no edit made after the build (editor, live content) can add one.
 */
const isMarkdownMetadataUnused = (
  dictionaries: Record<string, Dictionary> | Dictionary[],
  configuration?: NodeTypesConfiguration
): boolean =>
  configuration !== undefined &&
  !configuration.editor?.enabled &&
  !configuration.liveContent?.enabled &&
  !Object.values(dictionaries).some(({ content }) =>
    hasMarkdownMetadata(content)
  );

/** Node types the compiler writes into the content it extracts. */
const COMPILER_NODE_TYPES: readonly PluginNodeType[] = [TRANSLATION, INSERTION];

/**
 * Lists the node types left out of the bundle. The dictionaries are read before
 * the build extracts content: the nodes an enabled compiler may add are kept.
 */
const listUnusedNodeTypes = (
  usedNodeTypes: PluginNodeType[],
  dictionaries: Record<string, Dictionary> | Dictionary[],
  configuration?: NodeTypesConfiguration
): UnusedNodeType[] => {
  const extractedNodeTypes = configuration?.compiler?.enabled
    ? COMPILER_NODE_TYPES
    : [];

  const unusedNodeTypes = PLUGIN_NODE_TYPES.filter(
    (nodeType) =>
      !usedNodeTypes.includes(nodeType) &&
      !extractedNodeTypes.includes(nodeType)
  );

  return isMarkdownMetadataUnused(dictionaries, configuration)
    ? [...unusedNodeTypes, MARKDOWN_METADATA]
    : unusedNodeTypes;
};

/**
 * Returns the node types no dictionary uses.
 *
 * @param dictionaries - The built dictionaries.
 * @param configuration - Keeps the nodes of the compiler when it is enabled.
 *   Without it, the front matter of markdown is never listed.
 */
export const getUnusedNodeTypes = (
  dictionaries: Record<string, Dictionary> | Dictionary[],
  configuration?: NodeTypesConfiguration
): UnusedNodeType[] =>
  listUnusedNodeTypes(
    getUsedNodeTypes(dictionaries),
    dictionaries,
    configuration
  );

export const getUsedNodeTypesAsync = async (
  dictionaries: Record<string, Dictionary> | Dictionary[]
): Promise<PluginNodeType[]> => {
  const dictionariesArray = Array.isArray(dictionaries)
    ? dictionaries
    : Object.values(dictionaries);

  const results = await Promise.all(
    dictionariesArray.map(async (dictionary) => {
      const result = new Set<PluginNodeType>();

      collectNodeTypes(dictionary.content, result as Set<string>);

      return result;
    })
  );

  const finalResult = new Set<PluginNodeType>();

  for (const res of results) {
    for (const val of res) {
      finalResult.add(val);
    }
  }

  return [...finalResult];
};

/** Asynchronous version of {@link getUnusedNodeTypes}. */
export const getUnusedNodeTypesAsync = async (
  dictionaries: Record<string, Dictionary> | Dictionary[],
  configuration?: NodeTypesConfiguration
): Promise<UnusedNodeType[]> =>
  listUnusedNodeTypes(
    await getUsedNodeTypesAsync(dictionaries),
    dictionaries,
    configuration
  );
