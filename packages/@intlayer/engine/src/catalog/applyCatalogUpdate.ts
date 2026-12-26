import {
  findUnsupportedContent,
  type UnsupportedContent,
} from '@intlayer/core/messageFormat';
import type { SyncContent } from '@intlayer/types/contentRule';
import type { DictionaryFormat } from '@intlayer/types/dictionary';
import type { ResolvedContentPath } from '../contentRules/resolveContentRules';
import { omitMissingContent } from '../utils/omitMissingContent';
import { getCatalogNamespaces, setCatalogNamespace } from './catalogNamespaces';
import {
  type MessageDialect,
  toIntlayerContent,
  toMessages,
} from './messageSyntax';
import { completeContent, patchContent, pickOwnFields } from './patchContent';

/** New content of one dictionary of a message file. */
export type CatalogUpdate = {
  /** Key of the dictionary. */
  key: string;
  /**
   * Intlayer content in the locale of the file, without translation nodes.
   * `undefined` removes the dictionary.
   */
  content: unknown;
  /** Only change the messages the file already has. Default: `false`. */
  shouldOnlyUpdateOwnFields?: boolean;
  /** Keep the messages `content` leaves out. Default: `false`. */
  shouldKeepOtherFields?: boolean;
};

const getUnsupportedContentId = ({ path, type }: UnsupportedContent) =>
  `${path.join('.')}::${type}`;

/**
 * Throws when the new content holds what the library of the syntax cannot
 * read. What the file already held is not reported: it was read from it.
 */
const assertSupportedContent = (
  key: string,
  nextContent: unknown,
  previousContent: unknown,
  syntax: DictionaryFormat,
  dialect: MessageDialect
): void => {
  const options = dialect;
  const existingIds = new Set(
    findUnsupportedContent(previousContent, syntax, options).map(
      getUnsupportedContentId
    )
  );
  const unsupportedContent = findUnsupportedContent(
    nextContent,
    syntax,
    options
  ).filter((item) => !existingIds.has(getUnsupportedContentId(item)));

  if (unsupportedContent.length === 0) return;

  throw new Error(
    [
      `The \`${syntax}\` messages of "${key}" cannot hold:`,
      ...unsupportedContent.map(
        ({ path, type, alternative }) =>
          `- ${[key, ...path].join('.')} (${type}): ${alternative}`
      ),
    ].join('\n')
  );
};

/**
 * Applies an update to the messages of a file, the unchanged ones keeping
 * their source.
 *
 * @throws When the update holds content the syntax cannot express.
 */
export const applyCatalogUpdate = (
  catalog: SyncContent,
  {
    key,
    content,
    shouldOnlyUpdateOwnFields,
    shouldKeepOtherFields,
  }: CatalogUpdate,
  {
    splitKeys,
    syntax,
    hasTextVariables,
  }: Pick<ResolvedContentPath, 'splitKeys' | 'syntax' | 'hasTextVariables'>,
  isNestedByDefault = false,
  dialect: MessageDialect = {
    hasTagSyntax: syntax === 'icu',
    canQuoteHash: true,
  }
): SyncContent => {
  // `undefined` removes the dictionary, which an untranslated one is not
  const updatedContent =
    content === undefined ? undefined : (omitMissingContent(content) ?? {});
  const namespace = splitKeys === false ? '' : key;
  const namespaces = getCatalogNamespaces(catalog, splitKeys);
  const source = Object.hasOwn(namespaces, namespace)
    ? namespaces[namespace]
    : undefined;

  if (source === undefined) {
    if (shouldOnlyUpdateOwnFields || updatedContent === undefined) {
      return catalog;
    }

    assertSupportedContent(key, updatedContent, undefined, syntax, dialect);

    return setCatalogNamespace(
      catalog,
      namespace,
      toMessages(updatedContent, syntax, dialect),
      splitKeys,
      isNestedByDefault
    );
  }

  if (updatedContent === undefined) {
    return setCatalogNamespace(catalog, namespace, undefined, splitKeys);
  }

  const previousContent = toIntlayerContent(source, syntax, hasTextVariables);
  const completedContent = shouldKeepOtherFields
    ? completeContent(updatedContent, previousContent)
    : updatedContent;
  const nextContent = shouldOnlyUpdateOwnFields
    ? pickOwnFields(completedContent, previousContent)
    : completedContent;

  assertSupportedContent(key, nextContent, previousContent, syntax, dialect);

  return setCatalogNamespace(
    catalog,
    namespace,
    patchContent(
      source,
      toMessages(previousContent, syntax, dialect),
      toMessages(nextContent, syntax, dialect)
    ),
    splitKeys
  );
};
