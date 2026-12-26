import { relative } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, MessageFileFormat } from '@intlayer/types/dictionary';
import { getTranslationFiles } from '../contentRules/contentLocation';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { getCatalogFile } from './listCatalogFiles';
import { getMessageDialect } from './messageSyntax';

/**
 * Describes how the message file of a dictionary holds it, for a reader that
 * has not the configuration of the project (Intlayer Studio).
 *
 * @returns `undefined` for the other declarations and the read-only files.
 */
export const getMessageFileFormat = async (
  dictionary: Dictionary,
  configuration: IntlayerConfig
): Promise<MessageFileFormat | undefined> => {
  if (!dictionary.filePath) return undefined;

  const rules = await resolveContentRules(configuration);
  const file = getCatalogFile(dictionary.filePath, rules, configuration);

  if (!file || (file.rule.isReadOnly && file.field === 'content')) {
    return undefined;
  }

  const { rule, locale, contentPath } = file;
  const { syntax, splitKeys, hasTextVariables } = contentPath;
  const otherLocales = configuration.internationalization.locales.filter(
    (otherLocale) => otherLocale !== locale
  ) as Locale[];
  // Throws when the project has no place for the other locales
  const translationFiles = await getTranslationFiles(
    dictionary,
    otherLocales,
    configuration
  ).catch(() => []);

  return {
    syntax,
    splitKeys,
    ...(hasTextVariables && { hasTextVariables }),
    ...getMessageDialect(rule, syntax),
    localeFilePaths: Object.fromEntries(
      translationFiles
        .filter(({ isPerLocale }) => isPerLocale)
        .flatMap(({ filePath, locales }) =>
          locales.map((fileLocale) => [
            fileLocale,
            normalizePath(relative(configuration.system.baseDir, filePath)),
          ])
        )
    ),
  };
};
