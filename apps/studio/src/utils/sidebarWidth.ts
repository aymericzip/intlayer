/** Width (px) of the sidebar until the user resizes it. */
export const DEFAULT_SIDEBAR_WIDTH = 240;
/** Width (px) where the sidebar stops shrinking while it is dragged. */
export const MIN_SIDEBAR_WIDTH = 200;
/** Width (px) under which dragging further collapses the sidebar. */
export const COLLAPSE_SIDEBAR_WIDTH = 140;
export const MAX_SIDEBAR_WIDTH = 400;

/** Width (px) of the collapsed sidebar, which only shows the icons. */
export const COLLAPSED_SIDEBAR_WIDTH = 56;

/** Keeps a stored width within the limits, or returns the default one. */
export const parseSidebarWidth = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(value, MIN_SIDEBAR_WIDTH), MAX_SIDEBAR_WIDTH)
    : DEFAULT_SIDEBAR_WIDTH;
