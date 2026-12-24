/** Image types the backend accepts, for the `accept` of a file input. */
export const ACCEPTED_ASSET_TYPES =
  'image/jpeg,image/png,image/webp,image/gif,image/svg+xml';

/** Size of a file, in kilobytes. */
export const formatAssetSize = (sizeBytes: number): string =>
  `${Math.round(sizeBytes / 1024)} KB`;
