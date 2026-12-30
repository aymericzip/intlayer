import { flushSync } from 'react-dom';
import {
  createStyleOverrides,
  DRAG_THRESHOLD,
  EASING,
  EDITABLE_SELECTOR,
  getIsMotionReduced,
  ignoreNextClick,
  MOVE_DURATION,
  TOUCH_HOLD_DURATION,
  TOUCH_TOLERANCE,
} from '../useSortable/dragHelpers';
import { SORTABLE_ATTRIBUTES } from '../useSortable/sortableAttributes';
import {
  getAutoScrollSpeed,
  moveToIndex,
} from '../useSortable/sortableGeometry';
import { getColumnDropIndex, getColumnShifts } from './columnOrder';

/** Id of the column of a header cell the user can move. */
export const COLUMN_ATTRIBUTE = 'data-sortable-column';

export type ColumnSortOptions = {
  /** Receives the ids of the movable columns shown, in their new order. */
  onReorder: (columnIds: string[]) => void;
};

export type ColumnSortController = {
  /** Follows a scroll container, or stops with `null`. */
  attach: (container: HTMLElement | null) => void;
};

/** Neighbouring header cells sharing an id, which move as one column. */
type ColumnGroup = {
  columnId: string;
  size: number;
  cellIndexes: number[];
};

/** Header pressed, not dragged yet. */
type Press = {
  pointerId: number;
  startX: number;
  startY: number;
  header: HTMLElement;
  isTouch: boolean;
  holdTimer?: ReturnType<typeof setTimeout>;
};

type Drag = {
  press: Press;
  pointerX: number;
  startScrollLeft: number;
  /** `-1` when the columns go from right to left. */
  direction: 1 | -1;
  columnIds: string[];
  sizes: number[];
  /** Cells of each column, header included. */
  cells: HTMLElement[][];
  sourceIndex: number;
  dropIndex: number;
  frame: number;
  isSettling: boolean;
};

/** Opaque, as the dragged column passes over the others. */
const DRAGGED_STYLES = {
  position: 'relative',
  // Under the sticky cells, which come later or have the same index
  'z-index': '1',
  'background-color':
    'color-mix(in srgb, var(--color-card) 70%, var(--color-background))',
  'box-shadow':
    '1px 0 0 0 color-mix(in srgb, var(--color-neutral) 30%, transparent), -1px 0 0 0 color-mix(in srgb, var(--color-neutral) 30%, transparent)',
};

const readColumnGroups = (headerRow: HTMLElement): ColumnGroup[] => {
  const groups: ColumnGroup[] = [];

  Array.from(headerRow.children as Iterable<HTMLElement>, (header, index) => {
    const columnId = header.getAttribute(COLUMN_ATTRIBUTE);
    if (columnId === null) return;

    const previousGroup = groups.at(-1);
    if (previousGroup?.columnId === columnId) {
      previousGroup.size += header.offsetWidth;
      previousGroup.cellIndexes.push(index);
    } else {
      groups.push({ columnId, size: header.offsetWidth, cellIndexes: [index] });
    }
  });

  return groups;
};

const getDirection = (element: Element): 1 | -1 =>
  getComputedStyle(element).direction === 'rtl' ? -1 : 1;

/**
 * Drag and drop of the columns of a table by their header. It writes to the
 * DOM directly: React only renders once the column is dropped.
 *
 * @param getOptions - Reads the current options.
 */
export const createColumnSortController = (
  getOptions: () => ColumnSortOptions
): ColumnSortController => {
  const styles = createStyleOverrides();
  let container: HTMLElement | null = null;
  let press: Press | null = null;
  let drag: Drag | null = null;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const setCellStyles = (
    cells: HTMLElement[] | undefined,
    cellStyles: Record<string, string>
  ) => {
    for (const cell of cells ?? []) styles.set(cell, cellStyles);
  };

  /** Slides the other columns to open the place of the dragged one. */
  const setDropIndex = (current: Drag, dropIndex: number) => {
    if (dropIndex === current.dropIndex) return;

    const { sizes, sourceIndex, direction } = current;
    const previousShifts = getColumnShifts(
      sizes,
      sourceIndex,
      current.dropIndex
    );
    current.dropIndex = dropIndex;

    getColumnShifts(sizes, sourceIndex, dropIndex).forEach((shift, index) => {
      if (index === sourceIndex || shift === previousShifts[index]) return;

      setCellStyles(current.cells[index], {
        transition: getIsMotionReduced()
          ? 'none'
          : `transform ${MOVE_DURATION}ms ${EASING}`,
        transform: `translateX(${shift * direction}px)`,
      });
    });
  };

  const updateDrag = (current: Drag) => {
    if (!container) return;

    const { sizes, sourceIndex, direction } = current;
    const distance =
      current.pointerX -
      current.press.startX +
      container.scrollLeft -
      current.startScrollLeft;
    const sum = (values: number[]): number =>
      values.reduce((total, value) => total + value, 0);
    // The column stays between the first and the last movable ones
    const offset = Math.min(
      sum(sizes.slice(sourceIndex + 1)),
      Math.max(-sum(sizes.slice(0, sourceIndex)), distance * direction)
    );

    setCellStyles(current.cells[sourceIndex], {
      transform: `translateX(${offset * direction}px)`,
    });
    setDropIndex(current, getColumnDropIndex(sizes, sourceIndex, offset));
  };

  const runFrame = () => {
    if (!container || !drag || drag.isSettling) return;

    const { left, right } = container.getBoundingClientRect();
    const speed = getAutoScrollSpeed(drag.pointerX, {
      top: left,
      bottom: right,
    });
    if (speed !== 0) container.scrollLeft += speed;

    updateDrag(drag);
    drag.frame = requestAnimationFrame(runFrame);
  };

  const startDrag = (current: Press, pointerX: number) => {
    const headerRow = current.header.parentElement;
    const table = current.header.closest('table');
    if (!container || !headerRow || !table) return;

    const groups = readColumnGroups(headerRow);
    const headerIndex = Array.from(headerRow.children).indexOf(current.header);
    const sourceIndex = groups.findIndex(({ cellIndexes }) =>
      cellIndexes.includes(headerIndex)
    );
    if (sourceIndex < 0 || groups.length < 2) return;

    // A row spanning several columns does not follow them
    const rows = Array.from(table.rows).filter(
      (row) => row.children.length === headerRow.children.length
    );
    const cells = groups.map(({ cellIndexes }) =>
      rows.flatMap((row) =>
        cellIndexes.map((index) => row.children[index] as HTMLElement)
      )
    );

    drag = {
      press: current,
      pointerX,
      startScrollLeft: container.scrollLeft,
      direction: getDirection(container),
      columnIds: groups.map(({ columnId }) => columnId),
      sizes: groups.map(({ size }) => size),
      cells,
      sourceIndex,
      dropIndex: sourceIndex,
      frame: 0,
      isSettling: false,
    };

    getSelection()?.removeAllRanges();
    styles.set(document.body, { 'user-select': 'none' });
    setCellStyles(cells[sourceIndex], {
      ...DRAGGED_STYLES,
      transition: 'none',
    });
    styles.set(current.header, { cursor: 'grabbing' });
    container.setAttribute(SORTABLE_ATTRIBUTES.sorting, '');
    try {
      current.header.setPointerCapture(current.pointerId);
    } catch {
      // The pointer was released in between
    }

    runFrame();
  };

  /** Removes every trace of the drag, before React renders the new order. */
  const clearDrag = () => {
    if (!drag) return;

    const { header, pointerId } = drag.press;
    cancelAnimationFrame(drag.frame);
    clearTimeout(settleTimer);
    if (header.hasPointerCapture?.(pointerId)) {
      header.releasePointerCapture(pointerId);
    }
    drag = null;
    styles.restore();
  };

  const commitDrop = ({ columnIds, sourceIndex, dropIndex }: Drag) => {
    const columnId = columnIds[sourceIndex];
    clearDrag();

    if (columnId !== undefined && dropIndex !== sourceIndex) {
      flushSync(() =>
        getOptions().onReorder(moveToIndex(columnIds, columnId, dropIndex))
      );
    }
    // Kept until then: `useTableAnimation` would slide the columns again
    container?.removeAttribute(SORTABLE_ATTRIBUTES.sorting);
  };

  /** Slides the column to the place it lands on, then applies the drop. */
  const settle = (current: Drag) => {
    current.isSettling = true;
    cancelAnimationFrame(current.frame);

    if (getIsMotionReduced()) {
      commitDrop(current);
      return;
    }

    const { sizes, sourceIndex, dropIndex, direction } = current;
    const shift = getColumnShifts(sizes, sourceIndex, dropIndex)[sourceIndex];
    const transition = `${MOVE_DURATION}ms ${EASING}`;

    setCellStyles(current.cells[sourceIndex], {
      transition: `transform ${transition}, background-color ${transition}, box-shadow ${transition}`,
      transform: `translateX(${(shift ?? 0) * direction}px)`,
      'background-color': '',
      'box-shadow': '',
    });
    settleTimer = setTimeout(() => commitDrop(current), MOVE_DURATION);
  };

  const cancelDrag = () => {
    if (!drag || drag.isSettling) return;

    setDropIndex(drag, drag.sourceIndex);
    settle(drag);
  };

  const releasePress = () => {
    clearTimeout(press?.holdTimer);
    press = null;
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerCancel);
    window.removeEventListener('keydown', handleEscape, { capture: true });
    window.removeEventListener('contextmenu', handleContextMenu);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.pointerId) return;

    if (drag) {
      drag.pointerX = event.clientX;
      return;
    }

    const distance = Math.hypot(
      event.clientX - press.startX,
      event.clientY - press.startY
    );

    if (press.isTouch) {
      // A swipe scrolls the table
      if (distance > TOUCH_TOLERANCE) releasePress();
    } else if (distance > DRAG_THRESHOLD) {
      startDrag(press, event.clientX);
    }
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.pointerId) return;

    releasePress();
    if (!drag) return;

    // The header also sorts the rows on click
    ignoreNextClick();
    drag.pointerX = event.clientX;
    updateDrag(drag);
    settle(drag);
  };

  const handlePointerCancel = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.pointerId) return;

    releasePress();
    cancelDrag();
  };

  const handleEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !drag) return;

    // Cancels the drag only, not the modal around it
    event.preventDefault();
    event.stopPropagation();
    releasePress();
    // The button is still down: its release must not sort the rows
    window.addEventListener('pointerup', ignoreNextClick, {
      capture: true,
      once: true,
    });
    cancelDrag();
  };

  /** A long press starts a drag, not the menu of the browser. */
  const handleContextMenu = (event: Event) => {
    if (press?.isTouch) event.preventDefault();
  };

  /** Movable header under an event. */
  const findHeader = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element && !target.closest(EDITABLE_SELECTOR)
      ? target.closest<HTMLElement>(`[${COLUMN_ATTRIBUTE}]`)
      : null;

  const handlePointerDown = (event: PointerEvent) => {
    const header = findHeader(event.target);
    if (!header || event.button !== 0 || !event.isPrimary || press || drag) {
      return;
    }

    const nextPress: Press = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      header,
      isTouch: event.pointerType === 'touch',
    };
    press = nextPress;

    if (nextPress.isTouch) {
      nextPress.holdTimer = setTimeout(
        () => startDrag(nextPress, nextPress.startX),
        TOUCH_HOLD_DURATION
      );
    }
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('keydown', handleEscape, { capture: true });
    window.addEventListener('contextmenu', handleContextMenu);
  };

  /** Keeps the page still while a column is dragged with a finger. */
  const handleTouchMove = (event: TouchEvent) => {
    if (drag && event.cancelable) event.preventDefault();
  };

  /**
   * Moves the focused column with Alt, Shift and the horizontal arrows. Without
   * Shift, they fold the sidebar of Studio.
   */
  const handleKeyDown = (event: KeyboardEvent) => {
    const isHorizontal =
      event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const isShortcut = isHorizontal && event.altKey && event.shiftKey;
    const header = findHeader(event.target);
    const headerRow = header?.parentElement;
    if (!isShortcut || drag || !header || !headerRow) return;

    event.preventDefault();
    event.stopPropagation();

    const columnId = header.getAttribute(COLUMN_ATTRIBUTE) ?? '';
    const columnIds = readColumnGroups(headerRow).map(
      (group) => group.columnId
    );
    const step =
      (event.key === 'ArrowRight' ? 1 : -1) * getDirection(headerRow);
    const nextIndex = columnIds.indexOf(columnId) + step;
    if (nextIndex < 0 || nextIndex >= columnIds.length) return;

    const focusedElement = document.activeElement;
    flushSync(() =>
      getOptions().onReorder(moveToIndex(columnIds, columnId, nextIndex))
    );
    // A header moved in the DOM loses the focus
    if (focusedElement instanceof HTMLElement) focusedElement.focus();
  };

  const detach = () => {
    releasePress();
    clearDrag();
    if (!container) return;

    container.removeAttribute(SORTABLE_ATTRIBUTES.sorting);
    container.removeEventListener('pointerdown', handlePointerDown);
    container.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('touchmove', handleTouchMove);
    container = null;
  };

  return {
    attach: (element) => {
      if (element === container) return;

      detach();
      if (!element) return;

      container = element;
      element.addEventListener('pointerdown', handlePointerDown);
      element.addEventListener('keydown', handleKeyDown);
      document.addEventListener('touchmove', handleTouchMove, {
        passive: false,
      });
    },
  };
};
