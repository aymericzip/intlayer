import type { AssetLocalizedFile } from '@/types/asset.types';

type AssetFiles = {
  s3Key: string;
  localizedFiles?: Pick<AssetLocalizedFile, 's3Key'>[];
};

/** Keys of every file of an asset: the default one, then the localized ones. */
export const getAssetS3Keys = ({
  s3Key,
  localizedFiles = [],
}: AssetFiles): string[] => [
  s3Key,
  ...localizedFiles.map((localizedFile) => localizedFile.s3Key),
];

/**
 * Picks the file of a locale, or of its closest parent: `fr-CA` falls back to
 * `fr`. Never picks a more specific or a sibling locale, since the default
 * file may be the right one: `en` does not match `en-GB`.
 *
 * @param localizedFiles - Localized files of an asset.
 * @param requestedLocale - Locale of the visitor, not validated.
 * @returns The file, or `undefined` to serve the default one.
 */
export const selectLocalizedFile = <
  LocalizedFile extends Pick<AssetLocalizedFile, 'locale'>,
>(
  localizedFiles: LocalizedFile[],
  requestedLocale: string
): LocalizedFile | undefined => {
  const subtags = requestedLocale.trim().toLowerCase().split('-');

  while (subtags.length > 0) {
    const candidateLocale = subtags.join('-');
    const matchingFile = localizedFiles.find(
      ({ locale }) => locale.toLowerCase() === candidateLocale
    );

    if (matchingFile) return matchingFile;

    subtags.pop();
  }

  return undefined;
};
