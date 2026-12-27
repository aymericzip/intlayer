'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';
import { SORTABLE_ATTRIBUTES } from './useSortable/sortableAttributes';

/** Marks the rows of a grid that is not built with a `<table>`. */
export const ANIMATED_ROW_ATTRIBUTE = 'data-animated-row';

/** Rows of the content: placeholders and leaving copies are `aria-hidden`. */
const ROW_SELECTOR = `tbody > tr:not([aria-hidden="true"]), [${ANIMATED_ROW_ATTRIBUTE}]`;
const HEADER_ROW_SELECTOR = 'thead > tr, [role="row"]';

const MOVE_OPTIONS: KeyframeAnimationOptions = {
  duration: 250,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
};

/** Added to a running slide, so that a second move does not make it jump. */
const SLIDE_OPTIONS: KeyframeAnimationOptions = {
  ...MOVE_OPTIONS,
  composite: 'add',
};

const LEAVE_OPTIONS: KeyframeAnimationOptions = {
  duration: 180,
  easing: 'ease-out',
  fill: 'forwards',
};

type RowBox = { top: number; height: number };
type ColumnBox = { left: number; width: number };

type TableLayout = {
  rows: Map<HTMLElement, RowBox>;
  /** Boxes of the header cells: every row shares the same columns. */
  columns: Map<HTMLElement, ColumnBox>;
  tableWidth: number;
  containerHeight: number;
};

/**
 * Boxes of the rows and columns. Offsets are read rather than bounding boxes,
 * as they ignore the scroll and the running slides.
 */
const readLayout = (container: HTMLElement): TableLayout => {
  const table = container.querySelector('table');
  const tableTop = table?.offsetTop ?? 0;
  const headerRow = container.querySelector(HEADER_ROW_SELECTOR);

  return {
    rows: new Map(
      Array.from(
        container.querySelectorAll<HTMLElement>(ROW_SELECTOR),
        (row) => [
          row,
          { top: tableTop + row.offsetTop, height: row.offsetHeight },
        ]
      )
    ),
    columns: new Map(
      Array.from(
        (headerRow?.children ?? []) as Iterable<HTMLElement>,
        (cell) => [cell, { left: cell.offsetLeft, width: cell.offsetWidth }]
      )
    ),
    tableWidth: (table ?? container).offsetWidth,
    containerHeight: container.offsetHeight,
  };
};

/** Whether two layouts list the same elements in the same order. */
const hasSameElements = (
  previous: Map<HTMLElement, unknown>,
  next: Map<HTMLElement, unknown>
): boolean => {
  const nextElements = [...next.keys()];

  return (
    previous.size === next.size &&
    [...previous.keys()].every(
      (element, index) => element === nextElements[index]
    )
  );
};

const fadeIn = (element: Element) =>
  element.animate([{ opacity: 0 }, { opacity: 1 }], MOVE_OPTIONS);

/** Copy of a removed row, with the column widths it had in its table. */
const createLeavingRow = (
  row: HTMLElement,
  { columns, tableWidth }: TableLayout,
  table: HTMLTableElement | null
): HTMLElement => {
  const copy = row.cloneNode(true) as HTMLElement;
  copy.removeAttribute(ANIMATED_ROW_ATTRIBUTE);
  copy.setAttribute('aria-hidden', 'true');
  copy.style.margin = '0';

  if (!table || row.tagName !== 'TR') return copy;

  const widths = [...columns.values()].map(({ width }) => width);
  Array.from(copy.children as Iterable<HTMLElement>, (cell, index) => {
    cell.style.boxSizing = 'border-box';
    cell.style.width = `${widths[index] ?? 0}px`;
  });

  const tableCopy = table.cloneNode(false) as HTMLTableElement;
  Object.assign(tableCopy.style, {
    tableLayout: 'fixed',
    width: `${tableWidth}px`,
    minWidth: '0',
    borderRadius: '0',
  });
  tableCopy.createTBody().append(copy);

  return tableCopy;
};

/** Fades out a removed row where it was, over the rows taking its place. */
const animateLeavingRow = (
  container: HTMLElement,
  row: HTMLElement,
  { top, height }: RowBox,
  previous: TableLayout
) => {
  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.inert = true;
  Object.assign(overlay.style, {
    position: 'absolute',
    top: `${top}px`,
    left: '0',
    width: `${previous.tableWidth}px`,
    height: `${height}px`,
    pointerEvents: 'none',
  });
  overlay.append(
    createLeavingRow(row, previous, container.querySelector('table'))
  );
  container.append(overlay);

  // The copy would play the enter animations of its content again
  for (const animation of overlay.getAnimations({ subtree: true })) {
    animation.cancel();
  }

  const animation = overlay.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    LEAVE_OPTIONS
  );
  animation.onfinish = () => overlay.remove();
  animation.oncancel = () => overlay.remove();
};

/** Slides the rows that moved, fades the added and the removed ones. */
const animateRows = (
  container: HTMLElement,
  previous: TableLayout,
  next: TableLayout
) => {
  const isAnyRowKept = [...next.rows.keys()].some((row) =>
    previous.rows.has(row)
  );
  // Another page, or the first rows after the placeholders
  if (!isAnyRowKept) return;

  for (const [row, { top }] of next.rows) {
    const previousTop = previous.rows.get(row)?.top;

    if (previousTop === undefined) {
      fadeIn(row);
    } else if (previousTop !== top) {
      row.animate(
        [
          { transform: `translateY(${previousTop - top}px)` },
          { transform: 'translateY(0)' },
        ],
        SLIDE_OPTIONS
      );
    }
  }

  for (const [row, box] of previous.rows) {
    if (!next.rows.has(row)) animateLeavingRow(container, row, box, previous);
  }
};

const isOnScreen = (element: HTMLElement): boolean => {
  const { top, bottom } = element.getBoundingClientRect();

  return bottom >= 0 && top <= window.innerHeight;
};

/** Slides the columns that moved, and fades the added ones. */
const animateColumns = (
  container: HTMLElement,
  previous: TableLayout,
  next: TableLayout
) => {
  const columns = [...next.columns];
  if (!columns.some(([header]) => previous.columns.has(header))) return;

  const headerRow = container.querySelector<HTMLElement>(HEADER_ROW_SELECTOR);
  const rows = [...(headerRow ? [headerRow] : []), ...next.rows.keys()].filter(
    // A row spanning several columns does not follow them
    (row) => row.children.length === columns.length && isOnScreen(row)
  );

  columns.forEach(([header, { left }], columnIndex) => {
    const previousLeft = previous.columns.get(header)?.left;
    if (previousLeft === left) return;

    for (const row of rows) {
      const cell = row.children[columnIndex];
      if (!cell) continue;

      if (previousLeft === undefined) {
        fadeIn(cell);
      } else if (getComputedStyle(cell).position !== 'sticky') {
        cell.animate(
          [
            { transform: `translateX(${previousLeft - left}px)` },
            { transform: 'translateX(0)' },
          ],
          SLIDE_OPTIONS
        );
      }
    }
  });
};

/**
 * Animates a table when its rows or columns change: the moved ones (sort,
 * column order) slide to their new place, the added ones fade in, and the
 * removed ones (filter) fade out while the others close the gap.
 *
 * Rows and header cells need a stable `key`. Does nothing with reduced motion.
 *
 * @returns The ref to attach to the parent of the `<table>`, or to the parent
 * of the `data-animated-row` elements. It must be positioned (`relative`).
 */
export const useTableAnimation = <
  TElement extends HTMLElement = HTMLDivElement,
>(): RefObject<TElement | null> => {
  const containerRef = useRef<TElement>(null);
  const previousLayoutRef = useRef<TableLayout | null>(null);
  const heightAnimationRef = useRef<Animation | null>(null);

  // Runs on every commit, as any of them can move a row
  useLayoutEffect(() => {
    const container = containerRef.current;
    const previous = previousLayoutRef.current;

    if (!container) {
      previousLayoutRef.current = null;
      return;
    }

    const next = readLayout(container);
    previousLayoutRef.current = next;

    // A dropped row is already in place, and `useSortable` slides the others
    const isSorting = container.closest(`[${SORTABLE_ATTRIBUTES.sorting}]`);

    if (!previous || isSorting) return;

    const hasRowChange = !hasSameElements(previous.rows, next.rows);
    const hasColumnChange = !hasSameElements(previous.columns, next.columns);
    const isHeightAnimated =
      heightAnimationRef.current?.playState === 'running';

    if (!hasRowChange && !hasColumnChange) {
      // The height being animated is not the one of the content
      if (isHeightAnimated) next.containerHeight = previous.containerHeight;
      return;
    }

    // A running animation is replaced from the height it has reached
    const startHeight = isHeightAnimated
      ? next.containerHeight
      : previous.containerHeight;
    heightAnimationRef.current?.cancel();
    next.containerHeight = container.offsetHeight;

    const isMotionReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    // jsdom has no animations
    if (isMotionReduced || typeof container.animate !== 'function') return;

    if (hasColumnChange) animateColumns(container, previous, next);
    if (!hasRowChange) return;

    animateRows(container, previous, next);

    // Shrinks with the rows, which would be clipped otherwise
    if (previous.rows.size > 0 && startHeight > next.containerHeight) {
      heightAnimationRef.current = container.animate(
        [
          { height: `${startHeight}px` },
          { height: `${next.containerHeight}px` },
        ],
        MOVE_OPTIONS
      );
    }
  });

  return containerRef;
};
