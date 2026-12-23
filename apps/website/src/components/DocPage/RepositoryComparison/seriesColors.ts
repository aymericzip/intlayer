import {
  getLibColor,
  isIntlayerLib,
} from '~/components/I18nBenchmark/constants';

/** Hue turns telling apart the packages of one family, e.g. i18next. */
const FAMILY_HUE_SHIFTS = [0, 60, -70, 130];

/**
 * Line color of each library. Several packages of a family share one brand
 * color, which lines cannot: the next ones take a shifted hue.
 */
export const getSeriesColors = (libraryIds: string[]): string[] => {
  const countByColor = new Map<string, number>();

  return libraryIds.map((libraryId) => {
    if (isIntlayerLib(libraryId)) return 'var(--color-text)';

    const color = getLibColor(libraryId, false);
    const rank = countByColor.get(color) ?? 0;
    countByColor.set(color, rank + 1);

    return rank === 0
      ? color
      : `oklch(from ${color} max(l, 0.62) max(c, 0.12) calc(h + ${FAMILY_HUE_SHIFTS[rank % FAMILY_HUE_SHIFTS.length]}))`;
  });
};
