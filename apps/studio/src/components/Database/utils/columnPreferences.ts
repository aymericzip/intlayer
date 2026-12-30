/** Columns shown in the grid of a table, kept per user and per table (UI-24). */
export type ColumnPreferences = {
  /** Column paths in display order. */
  order: string[];
  /** Hidden column paths. */
  hidden: string[];
};

/** Key of the preferences in `localStorage`. */
export const getColumnPreferencesKey = (
  userId: string,
  projectId: string,
  table: string
): string => `intlayer:database-columns:${userId}:${projectId}:${table}`;

/**
 * Applies saved preferences to the current columns: columns added since are
 * appended, columns removed since are dropped.
 *
 * @param columns - Column paths of the current schema.
 * @param preferences - Saved preferences, if any.
 * @returns The visible columns, in order.
 */
export const applyColumnPreferences = (
  columns: string[],
  preferences: ColumnPreferences | null
): { ordered: string[]; visible: string[] } => {
  if (!preferences) return { ordered: columns, visible: columns };

  const knownColumns = new Set(columns);
  const ordered = [
    ...preferences.order.filter((column) => knownColumns.has(column)),
    ...columns.filter((column) => !preferences.order.includes(column)),
  ];
  const hiddenColumns = new Set(preferences.hidden);

  return {
    ordered,
    visible: ordered.filter((column) => !hiddenColumns.has(column)),
  };
};

/**
 * Reads saved preferences, ignoring malformed or unavailable storage.
 *
 * @param key - Key from {@link getColumnPreferencesKey}.
 */
export const readColumnPreferences = (
  key: string
): ColumnPreferences | null => {
  try {
    const parsed: unknown = JSON.parse(
      globalThis.localStorage?.getItem(key) ?? 'null'
    );

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      Array.isArray((parsed as ColumnPreferences).order) &&
      Array.isArray((parsed as ColumnPreferences).hidden)
    ) {
      return parsed as ColumnPreferences;
    }
  } catch {
    // Private mode or malformed value: defaults
  }

  return null;
};

/**
 * Saves preferences, silently when the storage is unavailable.
 *
 * @param key - Key from {@link getColumnPreferencesKey}.
 * @param preferences - Preferences to keep.
 */
export const writeColumnPreferences = (
  key: string,
  preferences: ColumnPreferences
): void => {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(preferences));
  } catch {
    // Quota or private mode: preferences last for the session only
  }
};
