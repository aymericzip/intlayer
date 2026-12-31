import { usePersistedStore } from '@intlayer/design-system/hooks';
import type { ColumnVisibilityState } from '@tanstack/react-table';

/**
 * Columns the user hid in a table, shared by the table and its column picker,
 * and kept in the browser. A column is visible unless it is `false`.
 *
 * @param tableId - Identifies the table.
 */
export const useColumnVisibility = (tableId: string) =>
  usePersistedStore<ColumnVisibilityState>(
    `intlayer:table-column-visibility:${tableId}`,
    {}
  );
