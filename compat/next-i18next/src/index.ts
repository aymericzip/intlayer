/**
 * `next-i18next` root. It serves both majors:
 * - v16+: the App Router config helpers (`defineConfig`, `normalizeConfig`,
 *   `getInternalPath`, `getLocalizedPath`);
 * - v15 and earlier: the Pages Router API, now under `next-i18next/pages`.
 */
export type {
  CookieOptions,
  GetTResult,
  I18nConfig,
  NormalizedConfig,
  Pathnames,
  ResourceLoader,
} from 'next-i18next';
export {
  I18nContext,
  I18nextProvider,
  initReactI18next,
  Trans,
  Translation,
  useDictionary,
  useDictionaryDynamic,
  useTranslation,
  withTranslation,
} from '@intlayer/react-i18next';
export { appWithTranslation } from './appWithTranslation';
export { defineConfig, normalizeConfig } from './config';
export { getInternalPath } from './getInternalPath';
export { getLocalizedPath } from './getLocalizedPath';
export { i18n } from './i18n';
export { serverSideTranslations } from './serverSideTranslations';
