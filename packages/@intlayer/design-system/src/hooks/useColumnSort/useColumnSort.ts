'use client';

import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  COLUMN_ATTRIBUTE,
  type ColumnSortOptions,
  createColumnSortController,
} from './columnSortController';

export type { ColumnSortOptions } from './columnSortController';

/** Props of the header cell of a movable column. */
export type SortableColumnProps = {
  'data-sortable-column': string;
  'aria-keyshortcuts': string;
};

/**
 * Props of the header cell of a movable column. Neighbouring headers with the
 * same id, e.g. one per locale, move together. Headers without these props
 * stay in place, and must be at the edges of the table.
 */
export const getSortableColumnProps = (
  columnId: string
): SortableColumnProps => ({
  [COLUMN_ATTRIBUTE]: columnId,
  'aria-keyshortcuts': 'Alt+Shift+ArrowLeft Alt+Shift+ArrowRight',
});

/**
 * Animated drag and drop of the columns of a `<table>`: the grabbed column
 * follows the pointer with its cells, the others slide to make room, and it
 * settles into place on release. Alt, Shift and the horizontal arrows move the
 * focused column, animated by `useTableAnimation`.
 *
 * Header and body cells need a stable `key`.
 *
 * @param containerRef - Scroll container of the table, usually the ref
 * returned by `useTableAnimation`.
 */
export const useColumnSort = (
  containerRef: RefObject<HTMLElement | null>,
  options: ColumnSortOptions
): void => {
  const optionsRef = useRef(options);
  const [controller] = useState(() =>
    createColumnSortController(() => optionsRef.current)
  );

  // Runs on every commit, as the table can be mounted later
  useLayoutEffect(() => {
    optionsRef.current = options;
    controller.attach(containerRef.current);
  });

  useEffect(() => {
    // Effects run twice in strict mode
    controller.attach(containerRef.current);
    return () => controller.attach(null);
  }, [controller, containerRef]);
};
