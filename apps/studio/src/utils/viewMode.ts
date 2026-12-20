export type ViewMode = 'list' | 'grid';

export const DEFAULT_VIEW_MODE: ViewMode = 'list';

/** Narrows a stored value to a `ViewMode`, falling back to the default. */
export const parseViewMode = (value: unknown): ViewMode =>
  value === 'grid' || value === 'list' ? value : DEFAULT_VIEW_MODE;
