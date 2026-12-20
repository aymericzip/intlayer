/**
 * Classes of the dashboard data tables (dictionary list, database tables and
 * records), so that every list reads the same.
 */
export const DATA_TABLE_CLASS_NAMES = {
  table: 'w-full border-separate border-spacing-0 text-sm',
  headerRow: '',
  headerCell:
    'border-b border-neutral-200 bg-card/30 px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-neutral dark:border-neutral-700',
  row: 'cursor-pointer transition-colors hover:bg-card/40 focus-visible:bg-card/40 focus-visible:outline-none',
  cell: 'border-b border-neutral-200/70 px-4 py-3 whitespace-nowrap dark:border-neutral-700/70 [tr:last-child_&]:border-b-0',
} as const;
