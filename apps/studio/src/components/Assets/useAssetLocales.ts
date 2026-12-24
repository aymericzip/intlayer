import type { AssetLocalizedFileAPI } from '@intlayer/backend-contract/asset';
import { useSession } from '@intlayer/design-system/api';
import type { Locale } from '@intlayer/types/allLocales';

/** Locales the assets of the selected project can be localized in. */
export const useAssetLocales = () => {
  const { session } = useSession();

  const internationalization =
    session?.project?.configuration?.internationalization;
  const projectLocales = internationalization?.locales ?? [];
  const defaultLocale =
    internationalization?.defaultLocale ?? projectLocales[0];
  const allowedLocales = session?.allowedLocales;

  /**
   * Locales of the project but the default one, which the default file is for,
   * then the ones an asset already has a file for.
   */
  const getLocales = (
    localizedFiles: Pick<AssetLocalizedFileAPI, 'locale'>[] = []
  ): Locale[] => [
    ...new Set([
      ...projectLocales.filter((locale) => locale !== defaultLocale),
      ...localizedFiles.map(({ locale }) => locale),
    ]),
  ];

  /** Whether the access of the member covers a locale. */
  const canEditLocale = (locale: Locale): boolean =>
    !allowedLocales || allowedLocales.includes(locale);

  return { getLocales, canEditLocale };
};
