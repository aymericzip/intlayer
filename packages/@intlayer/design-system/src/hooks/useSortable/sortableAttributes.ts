/**
 * Attributes read by `useSortable`. The markup describes the lists, so nested
 * components need neither a context nor a render while an item is dragged.
 */
export const SORTABLE_ATTRIBUTES = {
  /** Root element holding every list. */
  root: 'data-sortable-root',
  /** Set on the root from the start of a drag to its end. */
  sorting: 'data-sorting',
  /** Id of a list, on the parent of its items. */
  list: 'data-sortable-list',
  /** Id of an item. */
  item: 'data-sortable-id',
  /** Id of the list of an item, when its rows are flattened in one parent. */
  parent: 'data-sortable-parent',
  /** Line closing the flattened list of this id. */
  end: 'data-sortable-end',
  /** Item whose own list, of the same id, accepts items while it is closed. */
  into: 'data-sortable-into',
  /** Element the user grabs. */
  handle: 'data-sortable-handle',
  /** Part of an item that follows the pointer. Defaults to the whole item. */
  preview: 'data-sortable-preview',
  /** Element whose start edge tells the level of a flattened item. */
  anchor: 'data-sortable-anchor',
  /** Set on the item the dragged one would join. */
  merge: 'data-sortable-merge',
} as const;

/** Props of the parent of the items. */
export type SortableListProps = { 'data-sortable-list': string };

/** Props of an item. */
export type SortableItemProps = {
  'data-sortable-id': string;
  'data-sortable-parent'?: string;
  'data-sortable-into'?: '';
};

export type SortableItemOptions = {
  /** Id of its list, for flattened rows sharing one DOM parent. */
  parentId?: string;
  /** Whether it can receive items while its own list is closed. */
  isContainer?: boolean;
};

export const getSortableListProps = (listId: string): SortableListProps => ({
  [SORTABLE_ATTRIBUTES.list]: listId,
});

export const getSortableItemProps = (
  itemId: string,
  { parentId, isContainer }: SortableItemOptions = {}
): SortableItemProps => ({
  [SORTABLE_ATTRIBUTES.item]: itemId,
  ...(parentId !== undefined && { [SORTABLE_ATTRIBUTES.parent]: parentId }),
  ...(isContainer && { [SORTABLE_ATTRIBUTES.into]: '' as const }),
});

/** Props of the element the user grabs. */
export const SORTABLE_HANDLE_PROPS = {
  [SORTABLE_ATTRIBUTES.handle]: '',
} as const;

/** Props of the part of an item that follows the pointer. */
export const SORTABLE_PREVIEW_PROPS = {
  [SORTABLE_ATTRIBUTES.preview]: '',
} as const;

/** Props of the element whose start edge tells the level of an item. */
export const SORTABLE_ANCHOR_PROPS = {
  [SORTABLE_ATTRIBUTES.anchor]: '',
} as const;

/** Props of the line closing the flattened list `listId`. */
export const getSortableEndProps = (
  listId: string
): { 'data-sortable-end': string } => ({ [SORTABLE_ATTRIBUTES.end]: listId });
