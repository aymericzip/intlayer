/**
 * Classes of the dashboard data tables (dictionary list, database tables and
 * records), so that every list reads the same.
 */
export const DATA_TABLE_CLASS_NAMES = {
  /** Frame around the scroll container of a table. */
  frame: 'overflow-hidden rounded-lg border border-neutral/20 bg-card/20',
  table: 'w-full border-separate border-spacing-0 text-sm',
  /** Table scrolling in a frame: clipped, it would hold its sticky cells back. */
  framedTable:
    'overflow-visible rounded-lg! [&_tbody_tr:last-child_td:first-child]:rounded-es-lg! [&_tbody_tr:last-child_td:last-child]:rounded-ee-lg! [&_thead_tr:first-child_th:first-child]:rounded-ss-lg! [&_thead_tr:first-child_th:last-child]:rounded-se-lg!',
  headerRow: '',
  headerCell:
    'border-b border-neutral/20 bg-card/30 px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-neutral',
  row: 'group/row cursor-pointer transition-colors hover:bg-card/40 focus-visible:bg-card/40 focus-visible:outline-none',
  cell: 'border-b border-neutral/10 px-4 py-3 whitespace-nowrap [tr:last-child_&]:border-b-0',
} as const;

/**
 * Sticky last column. Its start edge covers the scrolled cells with a gradient
 * of its own background, as long as `ScrollFade` has content left to show.
 */
const PINNED_END_CLASS_NAME =
  "sticky inset-e-0 z-1 before:pointer-events-none before:absolute before:inset-y-0 before:inset-e-full before:w-[var(--scroll-fade-pinned-end,0px)] before:bg-inherit before:[mask-image:linear-gradient(to_right,transparent,black)] before:content-[''] rtl:before:[mask-image:linear-gradient(to_left,transparent,black)]";

/**
 * Cells of the actions column, kept in view at the end of a framed table. Their
 * backgrounds are the opaque result of the frame, row and header tints. The
 * header cell also needs `data-scroll-fade-inset="end"`.
 */
export const PINNED_ACTIONS_CLASS_NAMES = {
  headerCell: `${PINNED_END_CLASS_NAME} bg-[color-mix(in_srgb,var(--color-card)_30%,var(--color-background))]`,
  cell: `${PINNED_END_CLASS_NAME} bg-[color-mix(in_srgb,var(--color-card)_20%,var(--color-background))] transition-colors group-hover/row:z-5 group-hover/row:bg-[color-mix(in_srgb,var(--color-card)_52%,var(--color-background))] group-focus-visible/row:bg-[color-mix(in_srgb,var(--color-card)_52%,var(--color-background))] focus-within:z-5`,
  /** Added to `cell` in a row tinted with `bg-card/30`. */
  selectedCell:
    'bg-[color-mix(in_srgb,var(--color-card)_44%,var(--color-background))]',
} as const;

/** Header the user can drag to move its column, see `useColumnSort`. */
export const SORTABLE_HEADER_CLASS_NAME =
  'cursor-grab focus-visible:ring-1 focus-visible:ring-text focus-visible:outline-none focus-visible:ring-inset';
