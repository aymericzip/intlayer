/** Place a dragged item can land on, measured while the item is lifted. */
export type SlotPosition = {
  /** Inline start edge, which tells the nesting levels apart. */
  x: number;
  /** Top edge the item would take. */
  y: number;
};

/** Vertical bounds of an item on screen. */
export type ItemBounds = { itemId: string; top: number; bottom: number };

/** Where an item coming from outside of the list lands. */
export type PointerTarget =
  | { kind: 'insert'; index: number }
  | { kind: 'merge'; itemId: string };

/**
 * Weight of the horizontal distance: the height picks the row, the horizontal
 * position only settles between the levels of a tree.
 */
const HORIZONTAL_WEIGHT = 0.5;

/** Advantage of the current slot, so that the gap does not flicker. */
const CURRENT_SLOT_BONUS = 4;

/** Share of an item, at each end, where a drop inserts next to it. */
const INSERT_EDGE_RATIO = 0.25;

/** Distance to the edge of a scrollable area where it starts to scroll. */
const SCROLL_EDGE = 56;

/** Fastest automatic scroll, in pixels per frame. */
const MAX_SCROLL_SPEED = 16;

/**
 * Slot the lifted item is the closest to.
 *
 * @param slots - Candidate slots.
 * @param position - Top and inline start edges of the lifted item.
 * @param currentSlot - Slot currently open.
 */
export const findClosestSlot = <Slot extends SlotPosition>(
  slots: readonly Slot[],
  { x, y }: SlotPosition,
  currentSlot?: Slot | null
): Slot | undefined => {
  let closestSlot: Slot | undefined;
  let closestDistance = Number.POSITIVE_INFINITY;

  for (const slot of slots) {
    const distance =
      Math.abs(slot.y - y) +
      Math.abs(slot.x - x) * HORIZONTAL_WEIGHT -
      (slot === currentSlot ? CURRENT_SLOT_BONUS : 0);

    if (distance < closestDistance) {
      closestSlot = slot;
      closestDistance = distance;
    }
  }

  return closestSlot;
};

/**
 * Target under the pointer: the edges of an item insert next to it, its middle
 * joins it.
 *
 * @param bounds - Items on screen, in order.
 * @param pointerY - Height of the pointer.
 * @param canMerge - Whether the dragged item can join an item.
 */
export const findPointerTarget = (
  bounds: readonly ItemBounds[],
  pointerY: number,
  canMerge: (itemId: string) => boolean
): PointerTarget => {
  for (const [index, { itemId, top, bottom }] of bounds.entries()) {
    const isMergeable = canMerge(itemId);
    const edge = (bottom - top) * (isMergeable ? INSERT_EDGE_RATIO : 0.5);

    if (pointerY < top + edge) return { kind: 'insert', index };
    if (isMergeable && pointerY < bottom - edge) {
      return { kind: 'merge', itemId };
    }
    if (pointerY < bottom) return { kind: 'insert', index: index + 1 };
  }

  return { kind: 'insert', index: bounds.length };
};

/**
 * Pixels to scroll in this frame, faster close to the edge. Negative scrolls
 * up, `0` away from the edges.
 */
export const getAutoScrollSpeed = (
  pointerY: number,
  { top, bottom }: { top: number; bottom: number }
): number => {
  // Both zones never meet in a short area
  const edge = Math.min(SCROLL_EDGE, (bottom - top) / 4);
  const toSpeed = (distance: number): number =>
    Math.ceil(Math.min(1, distance / edge) * MAX_SCROLL_SPEED);

  if (pointerY < top + edge) return -toSpeed(top + edge - pointerY);
  if (pointerY > bottom - edge) return toSpeed(pointerY - bottom + edge);

  return 0;
};

/**
 * Copy of `items` where `item` sits at `index`, counted without the item
 * itself. An unknown item leaves the list unchanged.
 */
export const moveToIndex = <Item>(
  items: readonly Item[],
  item: Item,
  index: number
): Item[] => {
  if (!items.includes(item)) return [...items];

  const otherItems = items.filter((current) => current !== item);

  return [...otherItems.slice(0, index), item, ...otherItems.slice(index)];
};
