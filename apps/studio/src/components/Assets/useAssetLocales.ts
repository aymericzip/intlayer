import type { AssetLocalizedFileAPI } from '@intlayer/backend-contract/asset';
import { useSession } from '@intlayer/design-system/api';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import type { Locale } from '@intlayer/types/allLocales';

/** Locales the assets of the selected project can be localized in. */
export const useAssetLocales = () => {
  const { session } = useSession();

  const internationalization =
    session?.project?.configuration?.internationalization;
  const projectLocales = internationalization?.locales ?? [];
  const defaultLocale =
    internationalization?.defaultLocale ?? projectLocales[0];
  const access = useDictionaryAccess();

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

  /** Whether the member can write the file of a locale. */
  const canEditLocale = (locale: Locale): boolean =>
    access.write !== 'none' && !access.lockedLocales.includes(locale);

  /** Whether the member can add, rename and delete the assets. */
  const canEditAssets = access.write === 'full';

  return { getLocales, canEditLocale, canEditAssets };
};
