/**
 * Classes of the dashboard data tables (dictionary list, database tables and
 * records), so that every list reads the same.
 */
export const DATA_TABLE_CLASS_NAMES = {
  table: 'w-full border-separate border-spacing-0',
  headerRow: 'border-b border-neutral-200 dark:border-neutral-700',
  headerCell: 'px-4 py-3 text-start font-medium whitespace-nowrap text-neutral',
  row: 'cursor-pointer rounded-xl border-b border-card whitespace-nowrap transition-colors hover:bg-card/30 focus-visible:ring-1 focus-visible:ring-card focus-visible:outline-none',
  cell: 'px-4 py-3 whitespace-nowrap first:rounded-s-2xl last:rounded-e-2xl',
} as const;
