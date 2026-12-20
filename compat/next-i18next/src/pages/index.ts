/**
 * `next-i18next/pages`: the Pages Router API (next-i18next v16+), which is
 * the package root in next-i18next v15 and earlier.
 */
export type {
  I18n,
  SSRConfig,
  TFunction,
  UserConfig,
  UseTranslation,
  WithTranslation,
  WithTranslationHocType,
} from 'next-i18next/pages';
export {
  I18nContext,
  Trans,
  Translation,
  useTranslation,
  withTranslation,
} from '@intlayer/react-i18next';
export { appWithTranslation } from '../appWithTranslation';
export { i18n } from '../i18n';
