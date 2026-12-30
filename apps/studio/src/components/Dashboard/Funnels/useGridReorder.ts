import { moveToIndex } from '@intlayer/design-system/hooks';
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { type CardBounds, findCardAt } from './funnelUtils';

const MOVE_ANIMATION: KeyframeAnimationOptions = {
  duration: 200,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
};

/** Direction of the arrow keys in a left-to-right grid. */
const KEY_STEPS: Partial<Record<string, 1 | -1>> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

type Point = { x: number; y: number };

type Drag = {
  itemId: string;
  element: HTMLElement;
  /** Position of the pointer inside the card. */
  grab: Point;
  /** Position of the pointer inside the grid. */
  pointer: Point;
  /** Card the pointer last entered: it is passed once, whatever its size. */
  hoveredId: string | undefined;
  order: string[];
  /** Places of the cards before the last change of order. */
  previousBounds: CardBounds[];
};

/** Order shown during a drag, applied with CSS to keep the pointer capture. */
type Preview = { itemId: string; order: string[] };

const animateFrom = (element: HTMLElement, { x, y }: Point) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  element.animate(
    { transform: [`translate(${x}px, ${y}px)`, 'none'] },
    MOVE_ANIMATION
  );
};

const getCards = (grid: HTMLElement): HTMLElement[] =>
  [...grid.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset.gridItem !== undefined
  );

/** Layout places of the cards, which the running animations do not change. */
const measureCards = (grid: HTMLElement): CardBounds[] =>
  getCards(grid).map((card) => ({
    itemId: card.dataset.gridItem ?? '',
    left: card.offsetLeft,
    top: card.offsetTop,
    width: card.offsetWidth,
    height: card.offsetHeight,
  }));

const getOffset = ({ element, pointer, grab }: Drag): Point => ({
  x: pointer.x - grab.x - element.offsetLeft,
  y: pointer.y - grab.y - element.offsetTop,
});

/** Keeps the dragged card under the pointer. */
const followPointer = (drag: Drag) => {
  const { x, y } = getOffset(drag);
  drag.element.style.transform = `translate(${x}px, ${y}px)`;
};

/**
 * Drag and drop of the cards of a grid, in both directions; `useSortable` only
 * handles vertical lists. The arrow keys move a card too.
 *
 * The grid must be positioned (`relative`) and hold the cards directly.
 *
 * @param itemIds - Cards shown, in order.
 * @param onReorder - Called with these cards in their new order.
 */
export const useGridReorder = (
  itemIds: string[],
  onReorder: (itemIds: string[]) => void
) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const getPointer = (event: PointerEvent<HTMLElement>): Point => {
    const { left = 0, top = 0 } =
      gridRef.current?.getBoundingClientRect() ?? {};

    return { x: event.clientX - left, y: event.clientY - top };
  };

  // The cards slide from their previous place to the new one
  useLayoutEffect(() => {
    const drag = dragRef.current;
    const grid = gridRef.current;
    if (!drag || !grid || !preview) return;

    followPointer(drag);

    const previousBounds = new Map(
      drag.previousBounds.map((bounds) => [bounds.itemId, bounds])
    );

    for (const card of getCards(grid)) {
      const previous = previousBounds.get(card.dataset.gridItem ?? '');
      if (!previous || card === drag.element) continue;

      const x = previous.left - card.offsetLeft;
      const y = previous.top - card.offsetTop;
      if (x !== 0 || y !== 0) animateFrom(card, { x, y });
    }
  }, [preview]);

  const startDrag = (event: PointerEvent<HTMLElement>, itemId: string) => {
    const grid = gridRef.current;
    const element = grid
      ? getCards(grid).find((card) => card.dataset.gridItem === itemId)
      : undefined;
    if (!grid || !element || !event.isPrimary || event.button !== 0) return;

    const pointer = getPointer(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      itemId,
      element,
      pointer,
      grab: {
        x: pointer.x - element.offsetLeft,
        y: pointer.y - element.offsetTop,
      },
      hoveredId: itemId,
      order: itemIds,
      previousBounds: measureCards(grid),
    };
    setPreview({ itemId, order: itemIds });
  };

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const grid = gridRef.current;
    if (!drag || !grid) return;

    drag.pointer = getPointer(event);
    followPointer(drag);

    const bounds = measureCards(grid);
    const hoveredId = findCardAt(bounds, drag.pointer.x, drag.pointer.y);
    // Between two cards
    if (!hoveredId || hoveredId === drag.hoveredId) return;

    drag.hoveredId = hoveredId;
    if (hoveredId === drag.itemId) return;

    drag.previousBounds = bounds;
    drag.order = moveToIndex(
      drag.order,
      drag.itemId,
      drag.order.indexOf(hoveredId)
    );
    setPreview({ itemId: drag.itemId, order: drag.order });
  };

  const endDrag = (isCanceled: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;

    dragRef.current = null;
    drag.element.style.transform = '';
    setPreview(null);

    if (!isCanceled) {
      animateFrom(drag.element, getOffset(drag));
      if (drag.order !== itemIds) onReorder(drag.order);
    }
  };

  const moveWithKeyboard = (
    event: KeyboardEvent<HTMLElement>,
    itemId: string
  ) => {
    if (event.key === 'Escape') {
      endDrag(true);
      return;
    }

    const step = KEY_STEPS[event.key];
    if (!step || dragRef.current) return;

    event.preventDefault();

    const handle = event.currentTarget;
    const isReversed =
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      getComputedStyle(handle).direction === 'rtl';
    const index = itemIds.indexOf(itemId) + (isReversed ? -step : step);
    if (index < 0 || index >= itemIds.length) return;

    // Moving the card in the page takes the focus away from its handle
    flushSync(() => onReorder(moveToIndex(itemIds, itemId, index)));
    handle.focus();
  };

  return {
    gridRef,
    /** Props of a card. */
    getItemProps: (itemId: string) => ({
      'data-grid-item': itemId,
      'data-dragging': preview?.itemId === itemId || undefined,
      style: preview
        ? ({ order: preview.order.indexOf(itemId) } satisfies CSSProperties)
        : undefined,
    }),
    /** Props of the button that grabs a card. */
    getHandleProps: (itemId: string) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) =>
        startDrag(event, itemId),
      onPointerMove: moveDrag,
      onPointerUp: () => endDrag(false),
      onPointerCancel: () => endDrag(true),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) =>
        moveWithKeyboard(event, itemId),
    }),
  };
};

type GridReorder = ReturnType<typeof useGridReorder>;

export type GridItemProps = ReturnType<GridReorder['getItemProps']>;
export type GridHandleProps = ReturnType<GridReorder['getHandleProps']>;
