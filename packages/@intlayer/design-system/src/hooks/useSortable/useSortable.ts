'use client';

import {
  type PointerEvent,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  createSortableController,
  type SortableOptions,
} from './sortableController';

export type UseSortableResult = {
  /**
   * Ref of an ancestor of the lists. It must be positioned (`relative`) and
   * must not be the scrollable element.
   */
  sortableRef: RefCallback<HTMLElement>;
  /** Props of an element outside of the lists, dragged to be inserted. */
  getExternalItemProps: (itemId: string) => {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  };
};

/**
 * Animated drag and drop of a list or a tree: the grabbed item follows the
 * pointer, the others slide to open a gap where it lands, and it settles into
 * it on release. Also moves items with the arrow keys.
 *
 * Lists, items and handles are declared with `getSortableListProps`,
 * `getSortableItemProps` and `SORTABLE_HANDLE_PROPS`.
 */
export const useSortable = (options: SortableOptions): UseSortableResult => {
  const optionsRef = useRef(options);
  const [controller] = useState(() =>
    createSortableController(() => optionsRef.current)
  );

  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  const sortableRef = useCallback<RefCallback<HTMLElement>>(
    (element) => controller.attach(element),
    [controller]
  );

  const getExternalItemProps = useCallback<
    UseSortableResult['getExternalItemProps']
  >(
    (itemId) => ({
      onPointerDown: ({ nativeEvent, currentTarget }) =>
        controller.pressExternalItem(nativeEvent, currentTarget, itemId),
    }),
    [controller]
  );

  return { sortableRef, getExternalItemProps };
};
