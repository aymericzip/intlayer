import { getAppLogger } from '@intlayer/config/logger';
import { parallelize } from '@intlayer/config/utils';
import {
  isQualifiedDictionaryGroup,
  mergeDictionaries,
  normalizeDictionaries,
} from '@intlayer/core/dictionaryManipulator';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import { getSiblingFilePath } from '../contentRules/contentLocation';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { isEmptyContent } from '../utils/isEmptyContent';
import type { CatalogUpdate } from './applyCatalogUpdate';
import { getCatalogFile } from './listCatalogFiles';
import { updateCatalogFile } from './updateCatalogFile';

/**
 * Merges the local sources of a key. The build gives the CMS copy of a
 * dictionary precedence over its file: written back, it would revert the edits
 * of the file that are not pushed yet. `intlayer pull` writes it instead.
 */
const mergeLocalSources = (
  localSources: Dictionary[],
  configuration: IntlayerConfig
): Dictionary =>
  mergeDictionaries(normalizeDictionaries(localSources, configuration));

/**
 * Writes back to the message files of the content rules what the other local
 * sources of their dictionaries changed. They are read as local content, see
 * `getContentSourceLoaders`.
 */
export const catalogPlugin: Plugin = {
  name: 'content-rules',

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

      const localSources = sources.filter(
        ({ location }) => location !== 'remote'
      );

      for (const source of localSources) {
        const { filePath, locale } = source;

        if (!filePath || !locale) continue;

        const file = getCatalogFile(filePath, rules, configuration);

        if (!file || file.rule.isReadOnly) continue;

        const isPlugin = file.rule.plugin !== undefined;
        // The deprecated plugins also copy the CMS into their files
        const writtenSources = isPlugin ? sources : localSources;
        // A file is the merged content as long as no other source shares its
        // locale
        const isMerged = writtenSources.some(
          (otherSource) =>
            otherSource !== source &&
            (otherSource.locale === undefined || otherSource.locale === locale)
        );

        if (isMerged) {
          addUpdate(filePath, {
            key,
            content: getPerLocaleDictionary(
              writtenSources.length === sources.length
                ? mergedDictionary
                : mergeLocalSources(localSources, configuration),
              locale
            ).content,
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
