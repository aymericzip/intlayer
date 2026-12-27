import { number } from 'intlayer/format';

/** Level of the storage gauge (UI-13). */
export type StorageLevel = 'normal' | 'warning' | 'full' | 'unlimited';

/** Share of the limit from which the gauge turns orange. */
export const STORAGE_WARNING_RATIO = 0.8;

/**
 * Level of the organization storage: orange from 80 %, red from 100 %,
 * `unlimited` without a limit (ENTERPRISE, LIFETIME, self-hosted).
 *
 * @param usedBytes - Storage used.
 * @param limitBytes - Limit of the plan, `null` when unlimited.
 */
export const getStorageLevel = (
  usedBytes: number,
  limitBytes: number | null
): StorageLevel => {
  if (limitBytes === null) return 'unlimited';
  if (limitBytes <= 0 || usedBytes >= limitBytes) return 'full';
  if (usedBytes / limitBytes >= STORAGE_WARNING_RATIO) return 'warning';

  return 'normal';
};

/**
 * Bytes counted in the limit of the plan: the records and the uploaded
 * assets (spec §6.6).
 *
 * @param storage - Storage of the organization.
 */
export const getCountedStorageBytes = (storage: {
  usedBytes: number;
  assetsBytes?: number;
}): number => storage.usedBytes + (storage.assetsBytes ?? 0);

/** Units of {@link formatBytes}, base 1000 like the pricing page (« 100 Mb »). */
const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/**
 * Formats a size for people: `1.2 MB`.
 *
 * @param bytes - Size in bytes.
 * @param locale - Locale of the number format.
 */
export const formatBytes = (bytes: number, locale?: string): string => {
  const unitIndex = Math.min(
    bytes > 0 ? Math.floor(Math.log10(bytes) / 3) : 0,
    BYTE_UNITS.length - 1
  );
  const value = bytes / 1000 ** unitIndex;

  return `${number(value, {
    locale,
    maximumFractionDigits: unitIndex === 0 ? 0 : 1,
  })} ${BYTE_UNITS[unitIndex]}`;
};
