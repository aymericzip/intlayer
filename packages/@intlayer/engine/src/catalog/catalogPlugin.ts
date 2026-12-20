import { getAppLogger } from '@intlayer/config/logger';
import { parallelize } from '@intlayer/config/utils';
import { isQualifiedDictionaryGroup } from '@intlayer/core/dictionaryManipulator';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import { getSiblingFilePath } from '../contentRules/contentLocation';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { isEmptyContent } from '../utils/isEmptyContent';
import { getCatalogFile } from './listCatalogFiles';
import { loadCatalogDictionaries } from './loadCatalogDictionaries';
import { type CatalogUpdate, updateCatalogFile } from './updateCatalogFile';

/**
 * Reads the message files of the content rules, and writes back what the
 * other sources of their dictionaries changed (CMS, content declarations).
 */
export const catalogPlugin: Plugin = {
  name: 'content-rules',

  loadDictionaries: async ({ configuration }) =>
    await loadCatalogDictionaries(configuration),

  afterBuild: async ({ dictionaries, configuration }) => {
    const rules = await resolveContentRules(configuration);
    const { locales } = configuration.internationalization;
    const updatesByFile = new Map<string, Map<string, CatalogUpdate>>();

    const addUpdate = (filePath: string, update: CatalogUpdate) => {
      const updates = updatesByFile.get(filePath) ?? new Map();

      updatesByFile.set(filePath, updates.set(update.key, update));
    };

    for (const [key, { dictionaries: sources }] of Object.entries(
      dictionaries.unmergedDictionaries
    )) {
      const mergedDictionary = dictionaries.mergedDictionaries[key]
        ?.dictionary as Dictionary | undefined;

      if (!mergedDictionary || isQualifiedDictionaryGroup(mergedDictionary)) {
        continue;
      }

      for (const source of sources) {
        const { filePath, locale } = source;

        if (!filePath || !locale) continue;

        // A file is the merged content as long as no other source shares its
        // locale
        const isMerged = sources.some(
          (otherSource) =>
            otherSource !== source &&
            (otherSource.locale === undefined || otherSource.locale === locale)
        );
        const file = getCatalogFile(filePath, rules, configuration);

        if (!file || file.rule.isReadOnly) continue;

        const isPlugin = file.rule.plugin !== undefined;

        if (isMerged) {
          addUpdate(filePath, {
            key,
            content: getPerLocaleDictionary(mergedDictionary, locale).content,
            // The plugins copy what the other sources add into their files
            shouldOnlyUpdateOwnFields: !isPlugin,
          });
        }

        if (!isPlugin || !file.contentPath.isPerLocale) continue;

        // ... and create the file of a locale only the other sources have
        for (const otherLocale of locales) {
          const siblingPath = getSiblingFilePath(file, otherLocale);
          const { content } = getPerLocaleDictionary(
            mergedDictionary,
            otherLocale
          );

          if (
            !siblingPath ||
            isEmptyContent(content) ||
            sources.some((otherSource) => otherSource.filePath === siblingPath)
          ) {
            continue;
          }

          addUpdate(siblingPath, { key, content });
        }
      }
    }

    await parallelize([...updatesByFile], async ([filePath, updates]) => {
      const file = getCatalogFile(filePath, rules, configuration);

      if (!file) return;

      try {
        await updateCatalogFile(file, [...updates.values()], configuration);
      } catch (error) {
        getAppLogger(configuration)(
          error instanceof Error ? error.message : String(error),
          { level: 'error' }
        );
      }
    });
  },
};
