import { relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { LOCATION } from '@intlayer/config/defaultValues';
import { getAppLogger } from '@intlayer/config/logger';
import { normalizePath, parallelize } from '@intlayer/config/utils';
import { isQualifiedDictionaryGroup } from '@intlayer/core/dictionaryManipulator';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type {
  ContentAdapter,
  SplitKeysMode,
  SyncContent,
} from '@intlayer/types/contentRule';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import type { ResolvedContentRule } from '../contentRules/resolveContentRules';
import { applyCatalogUpdate } from './applyCatalogUpdate';
import { getCatalogNamespaces } from './catalogNamespaces';
import { getMessageDialect, toIntlayerContent } from './messageSyntax';

const isEmptyContent = (content: unknown): boolean =>
  content === undefined ||
  content === null ||
  (typeof content === 'object' && Object.keys(content).length === 0);

/**
 * Turns a rule whose `content` is an adapter (translation platform, other
 * CMS…) into an engine plugin: its entries are loaded as dictionaries, and
 * what the other sources changed is written back.
 */
export const createAdapterPlugin = (
  rule: ResolvedContentRule & { adapter: ContentAdapter }
): Plugin => {
  const { adapter, syntax, label } = rule;
  const name = rule.rule.name ?? label;
  /** Identifies the dictionaries of this rule among the merged ones. */
  const sourceId = `adapter:${rule.index}`;

  let splitKeysPromise: Promise<SplitKeysMode> | undefined;

  const getSplitKeys = (): Promise<SplitKeysMode> => {
    splitKeysPromise ??= (async () =>
      rule.rule.splitKeys ?? (await adapter.detectSplitKeys?.()) ?? false)();

    return splitKeysPromise;
  };

  const isOwnDictionary = ({ localId }: Pick<Dictionary, 'localId'>): boolean =>
    localId?.includes(`::${sourceId}::`) ?? false;

  return {
    name,

    loadDictionaries: async ({ configuration }) => {
      const context = { configuration };
      const { baseDir } = configuration.system;
      const { defaultLocale } = configuration.internationalization;
      const splitKeys = await getSplitKeys();
      const entries = await adapter.list(context);

      if (entries.length === 0) {
        const source = (await adapter.describeSource?.(context)) ?? '';

        getAppLogger(configuration)(
          `No content found by ${label} ${source}`.trim(),
          { level: 'warn' }
        );
      }

      const dictionaries = await parallelize(entries, async (entry) => {
        const messages = (await adapter.read(entry, context)) ?? {};
        const filePath =
          entry.filePath && normalizePath(relative(baseDir, entry.filePath));

        return Object.entries(getCatalogNamespaces(messages, splitKeys)).map(
          ([namespace, content]) => {
            const key =
              splitKeys === false ? (rule.fixedKey ?? entry.key) : namespace;

            return {
              key,
              locale: entry.locale,
              localId: `${key}::${sourceId}::${filePath ?? entry.uri}`,
              location: configuration.dictionary?.location ?? LOCATION,
              ...(entry.locale !== defaultLocale && { filled: true }),
              ...(rule.priority !== 0 && { priority: rule.priority }),
              ...(filePath && { filePath }),
              format: 'intlayer',
              content: toIntlayerContent(content, syntax),
            } as Dictionary;
          }
        );
      });

      return dictionaries.flat();
    },

    afterBuild: async ({ dictionaries, configuration }) => {
      if (rule.isReadOnly) return;

      const context = { configuration };
      const { locales } = configuration.internationalization;
      const ownedDictionaries = Object.entries(
        dictionaries.mergedDictionaries
      ).flatMap(([key, { dictionary }]) => {
        const sources = dictionaries.unmergedDictionaries[key]?.dictionaries;

        return !isQualifiedDictionaryGroup(dictionary) &&
          (sources as Dictionary[] | undefined)?.some(isOwnDictionary)
          ? [{ key, dictionary: dictionary as Dictionary }]
          : [];
      });

      if (ownedDictionaries.length === 0) return;

      const splitKeys = await getSplitKeys();
      const entries = await adapter.list(context);

      // Dictionaries of a split entry are written at once
      const batches =
        splitKeys === false
          ? ownedDictionaries.map((dictionary) => [dictionary])
          : [ownedDictionaries];
      const tasks = batches.flatMap((batch) =>
        locales.map((locale) => ({ batch, locale }))
      );

      await parallelize(tasks, async ({ batch, locale }) => {
        const updates = batch.flatMap(({ key, dictionary }) => {
          const { content } = getPerLocaleDictionary(dictionary, locale);

          return isEmptyContent(content) ? [] : [{ key, content }];
        });
        const [firstUpdate] = updates;

        if (!firstUpdate) return;

        const target = { key: firstUpdate.key, locale };
        const uri = await adapter.resolveUri?.(target, context);
        const entry = entries.find(
          (candidate) =>
            candidate.locale === locale &&
            (uri === undefined || candidate.uri === uri) &&
            (splitKeys !== false || candidate.key === firstUpdate.key)
        );
        const source: SyncContent =
          (entry && (await adapter.read(entry, context))) ?? {};
        const messages = updates.reduce<SyncContent>(
          (catalog, update) =>
            applyCatalogUpdate(
              catalog,
              update,
              { splitKeys, syntax },
              false,
              getMessageDialect(rule, syntax)
            ),
          source
        );

        if (isDeepStrictEqual(source, messages)) return;

        await adapter.write(target, messages, context);
      });
    },
  };
};
