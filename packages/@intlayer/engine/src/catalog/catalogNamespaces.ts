import type { SplitKeysMode, SyncContent } from '@intlayer/types/contentRule';

/** Separator between the dictionary and the rest of a flat id. */
const KEY_PREFIX_SEPARATOR = '.';

/**
 * Editor hint (`"$schema": "https://…"`) a message file may declare. It is
 * metadata, not a message: never read as content, but kept on write.
 */
const SCHEMA_KEY = '$schema';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const omitSchemaKey = (content: SyncContent): SyncContent => {
  if (!Object.hasOwn(content, SCHEMA_KEY)) return content;

  const { [SCHEMA_KEY]: _schema, ...rest } = content;

  return rest;
};

/**
 * Groups a flat map of dotted ids by their first segment.
 *
 * `{ 'footer.github': 'GitHub', 'footer.contact': 'Contact', 'banner': '!' }`
 * becomes `{ footer: { github: 'GitHub', contact: 'Contact' }, banner: '!' }`.
 *
 * An id without a separator names a dictionary whose content is the value
 * itself — the shape the optimize pass binds with an empty key remainder.
 * Nested values are passed through under their own key, so a catalog mixing
 * both shapes still round-trips.
 */
const groupByKeyPrefix = (content: SyncContent): Record<string, unknown> => {
  const grouped: Record<string, unknown> = {};
  /** Groups created here: the others belong to the catalog, never mutated. */
  const createdGroups = new Set<unknown>();

  for (const [id, value] of Object.entries(content)) {
    const separatorIndex = id.indexOf(KEY_PREFIX_SEPARATOR);

    if (separatorIndex === -1) {
      grouped[id] = value;
      continue;
    }

    const prefix = id.slice(0, separatorIndex);
    const remainder = id.slice(separatorIndex + 1);
    const bucket = Object.hasOwn(grouped, prefix) ? grouped[prefix] : undefined;

    // A scalar already sits here (`'a'` seen before `'a.b'`): keep the scalar
    // and leave the dotted id whole, rather than silently dropping either.
    if (bucket !== undefined && !isRecord(bucket)) {
      grouped[id] = value;
      continue;
    }

    if (isRecord(bucket) && createdGroups.has(bucket)) {
      bucket[remainder] = value;
      continue;
    }

    const createdGroup = {
      ...(bucket as Record<string, unknown> | undefined),
      [remainder]: value,
    };
    createdGroups.add(createdGroup);
    grouped[prefix] = createdGroup;
  }

  return grouped;
};

/** Id of the namespace an entry of a `key-prefix` catalog belongs to. */
const getNamespaceOfId = (
  id: string,
  groupedContent: Record<string, unknown>
): string =>
  Object.hasOwn(groupedContent, id)
    ? id
    : id.split(KEY_PREFIX_SEPARATOR, 1)[0]!;

/**
 * Contents of the dictionaries a message file holds, by namespace. A file
 * that is not split has one namespace, the empty string.
 */
export const getCatalogNamespaces = (
  catalog: SyncContent,
  splitKeys: SplitKeysMode
): Record<string, unknown> => {
  const content = omitSchemaKey(catalog);

  if (splitKeys === false) return { '': content };

  return splitKeys === 'key-prefix' ? groupByKeyPrefix(content) : content;
};

/**
 * Whether a `key-prefix` catalog holds nested objects (`{ home: { title } }`)
 * rather than flat ids (`home.title`). Undefined when nothing tells.
 */
export const getIsNestedCatalog = (
  catalog: SyncContent
): boolean | undefined => {
  const entries = Object.entries(omitSchemaKey(catalog));

  if (entries.some(([id]) => id.includes(KEY_PREFIX_SEPARATOR))) return false;

  return entries.some(([, value]) => isRecord(value)) ? true : undefined;
};

/**
 * Replaces the content of one namespace of a message file, the others left
 * as they are. `undefined` removes the namespace.
 *
 * @param isNestedByDefault - Shape of a new namespace, when the catalog does
 * not tell (see {@link getIsNestedCatalog}).
 */
export const setCatalogNamespace = (
  catalog: SyncContent,
  namespace: string,
  content: unknown,
  splitKeys: SplitKeysMode,
  isNestedByDefault = false
): SyncContent => {
  if (splitKeys === false) {
    return {
      ...(Object.hasOwn(catalog, SCHEMA_KEY) && {
        [SCHEMA_KEY]: catalog[SCHEMA_KEY],
      }),
      ...(isRecord(content) ? content : {}),
    };
  }

  const isNested =
    splitKeys === true ||
    !isRecord(content) ||
    isRecord(catalog[namespace]) ||
    (getIsNestedCatalog(catalog) ?? isNestedByDefault);

  if (splitKeys === true || (isNested && !hasFlatIds(catalog, namespace))) {
    const { [namespace]: _previousContent, ...otherNamespaces } = catalog;

    if (content === undefined) return otherNamespaces;

    return { ...catalog, [namespace]: content };
  }

  const groupedContent = groupByKeyPrefix(omitSchemaKey(catalog));
  const nextEntries = new Map<string, unknown>(
    isRecord(content)
      ? Object.entries(content).map(([key, value]) => [
          `${namespace}${KEY_PREFIX_SEPARATOR}${key}`,
          value,
        ])
      : content === undefined
        ? []
        : [[namespace, content]]
  );
  // The ids that stay keep their place: their order tells which id a
  // namespace is read from when a scalar and dotted ids share a prefix
  const retainedEntries = Object.entries(catalog).filter(
    ([id]) =>
      id === SCHEMA_KEY ||
      nextEntries.has(id) ||
      getNamespaceOfId(id, groupedContent) !== namespace
  );

  return {
    ...Object.fromEntries(retainedEntries),
    ...Object.fromEntries(nextEntries),
  };
};

const hasFlatIds = (catalog: SyncContent, namespace: string): boolean =>
  Object.keys(catalog).some((id) =>
    id.startsWith(`${namespace}${KEY_PREFIX_SEPARATOR}`)
  );
