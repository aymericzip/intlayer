import * as ANSIColors from '@intlayer/config/colors';
import {
  type ANSIColorsType,
  colorize,
  colorizeKey,
  removeColor,
} from '@intlayer/config/logger';

/** How a status reads: done, nothing to do, failed or still running. */
export type DictionaryStatusTone = 'success' | 'neutral' | 'error' | 'pending';

/** One bracketed label of a summary row, e.g. `[local: ✔ built]`. */
export type DictionaryStatusLabel = {
  /** Shown before the status, e.g. `local` or `distant`. */
  name?: string;
  status: string;
  tone: DictionaryStatusTone;
};

/** One line of a dictionary summary. */
export type DictionaryStatusRow = {
  dictionaryKey: string;
  /** Tells apart declarations that share a key, e.g. `key::local::src/a.content.ts`. */
  localId?: string;
  /** One entry per column. `undefined` leaves the column blank to keep the others aligned. */
  labels: (DictionaryStatusLabel | undefined)[];
};

const toneStyles: Record<
  DictionaryStatusTone,
  { icon: string; color: ANSIColorsType }
> = {
  success: { icon: '✔', color: ANSIColors.GREEN },
  neutral: { icon: '=', color: ANSIColors.GREY },
  error: { icon: '✖', color: ANSIColors.RED },
  pending: { icon: '⏲', color: ANSIColors.BLUE },
};

const formatLabel = ({ name, status, tone }: DictionaryStatusLabel): string => {
  const { icon, color } = toneStyles[tone];
  const namePrefix = name ? colorize(`${name}: `, ANSIColors.GREY) : '';

  return `${colorize('[', ANSIColors.GREY)}${namePrefix}${colorize(`${icon} ${status}`, color)}${colorize(']', ANSIColors.GREY)}`;
};

export type FormatDictionaryStatusRowsOptions = {
  /**
   * Keep the location in the local id, e.g. `local::src/a.content.ts`.
   * Useful when remote or plugin content is listed too. Default `false`.
   */
  showLocation?: boolean;
};

/**
 * Shortens a local id (`key::location::path`) for display: the key is already
 * on the row, and the location only matters next to other sources.
 */
const formatLocalId = (
  localId: string,
  dictionaryKey: string,
  showLocation: boolean
): string => {
  const keyPrefix = `${dictionaryKey}::`;
  const withoutKey = localId.startsWith(keyPrefix)
    ? localId.slice(keyPrefix.length)
    : localId;

  if (showLocation) return withoutKey;

  const locationSeparatorIndex = withoutKey.indexOf('::');

  return locationSeparatorIndex >= 0
    ? withoutKey.slice(locationSeparatorIndex + 2)
    : withoutKey;
};

const padEnd = (text: string, width: number): string =>
  text + ' '.repeat(Math.max(0, width - removeColor(text).length));

/**
 * Formats the per-dictionary summary printed after a build or a push.
 *
 * - Rows are sorted by key, then by local id.
 * - The local id is appended only to keys declared more than once, so each
 *   declaration of a shared key stays identifiable. Its key prefix is
 *   dropped, and so is its location unless `showLocation` is set.
 * - Key and label columns are padded to line up across rows.
 *
 * @returns One string per row, without trailing newline
 */
export const formatDictionaryStatusRows = (
  rows: DictionaryStatusRow[],
  { showLocation = false }: FormatDictionaryStatusRowsOptions = {}
): string[] => {
  const rowCountByKey = new Map<string, number>();
  for (const { dictionaryKey } of rows) {
    rowCountByKey.set(
      dictionaryKey,
      (rowCountByKey.get(dictionaryKey) ?? 0) + 1
    );
  }

  const sortedRows = [...rows].sort(
    (rowA, rowB) =>
      rowA.dictionaryKey.localeCompare(rowB.dictionaryKey) ||
      (rowA.localId ?? '').localeCompare(rowB.localId ?? '')
  );

  const formattedRows = sortedRows.map((row) => {
    const isSharedKey = (rowCountByKey.get(row.dictionaryKey) ?? 0) > 1;
    const keyCell =
      isSharedKey && row.localId
        ? `${colorizeKey(row.dictionaryKey)} ${colorize(`(${formatLocalId(row.localId, row.dictionaryKey, showLocation)})`, ANSIColors.GREY)}`
        : colorizeKey(row.dictionaryKey);

    return {
      keyCell,
      labelCells: row.labels.map((label) => (label ? formatLabel(label) : '')),
    };
  });

  const keyWidth = Math.max(
    0,
    ...formattedRows.map(({ keyCell }) => removeColor(keyCell).length)
  );
  const columnCount = Math.max(
    0,
    ...formattedRows.map(({ labelCells }) => labelCells.length)
  );
  const columnWidths = Array.from({ length: columnCount }, (_, columnIndex) =>
    Math.max(
      0,
      ...formattedRows.map(
        ({ labelCells }) => removeColor(labelCells[columnIndex] ?? '').length
      )
    )
  );

  return formattedRows.map(({ keyCell, labelCells }) => {
    const paddedLabels = columnWidths.map((width, columnIndex) =>
      padEnd(labelCells[columnIndex] ?? '', width)
    );

    return ` - ${padEnd(keyCell, keyWidth)} ${paddedLabels.join(' ')}`.trimEnd();
  });
};
