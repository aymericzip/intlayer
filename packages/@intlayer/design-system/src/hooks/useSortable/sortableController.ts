import { flushSync } from 'react-dom';
import { SORTABLE_ATTRIBUTES } from './sortableAttributes';
import {
  findClosestSlot,
  findPointerTarget,
  getAutoScrollSpeed,
  type ItemBounds,
} from './sortableGeometry';

/** Move of an item inside its list, or to another one. */
export type SortableMove = {
  itemId: string;
  fromListId: string;
  toListId: string;
  /**
   * Position in the target list, counted without the moved item. `Infinity`
   * for the end of a closed list.
   */
  index: number;
};

export type SortableOptions = {
  /**
   * Applies a move. Returns the id of the item once moved, when it is known,
   * so that the focus follows it.
   */
  onMove: (move: SortableMove) => string | undefined;
  /** Restricts the places an item can go to. Defaults to all. */
  canMove?: (move: SortableMove) => boolean;
  /** Whether items change of level, which follows the pointer sideways. */
  isTree?: boolean;
  /** Whether arrow keys move an item without Alt held. */
  isAltOptional?: boolean;
  /** Whether an item from outside can be inserted. Defaults to all. */
  canInsert?: (itemId: string) => boolean;
  /** Inserts an item dragged from outside of the lists. */
  onInsert?: (itemId: string, index: number) => void;
  /** Whether an item from outside can join an item of the list. */
  canMerge?: (itemId: string, targetId: string) => boolean;
  /** Joins an item from outside with an item of the list. */
  onMerge?: (itemId: string, targetId: string) => void;
};

export type SortableController = {
  attach: (root: HTMLElement | null) => void;
  pressExternalItem: (
    event: PointerEvent,
    element: HTMLElement,
    itemId: string
  ) => void;
};

/** Place opened between two elements. */
type Slot = {
  listId: string;
  index: number;
  x: number;
  y: number;
  /** Inline end edge. */
  endX: number;
  /** Element pushed to open the slot; the end of the list grows without it. */
  nextElement: HTMLElement | null;
  listElement: HTMLElement;
  /** Space the layout adds between the item and its neighbours. */
  spacing: number;
};

type DropTarget =
  | { kind: 'slot'; slot: Slot }
  | { kind: 'merge'; itemId: string; element: HTMLElement };

type Point = { x: number; y: number };

/** Item pressed, not dragged yet. */
type Press = {
  pointerId: number;
  start: Point;
  /** Element grabbed, which captures the pointer. */
  handle: HTMLElement;
  item: HTMLElement;
  itemId: string;
  isExternal: boolean;
  isTouch: boolean;
  holdTimer?: ReturnType<typeof setTimeout>;
};

type Drag = {
  press: Press;
  pointer: Point;
  /** Lines leaving their place: the item, and its flattened descendants. */
  sourceElements: HTMLElement[];
  overlay: HTMLElement;
  placeholder: HTMLElement;
  /** Position of the pointer inside the overlay. */
  grab: Point;
  overlayStart: Point;
  overlaySize: { width: number; height: number };
  /** From the start edge of the overlay to the one telling its level. */
  anchorOffset: number;
  isRightToLeft: boolean;
  slots: Slot[];
  homeSlot: Slot | null;
  /** Bounds of the items without any gap, for the items from outside. */
  bounds: ItemBounds[];
  gapSize: number;
  target: DropTarget | null;
  openSlot: Slot | null;
  scrollers: HTMLElement[];
  frame: number;
  isSettling: boolean;
};

const MOVE_DURATION = 220;
const SETTLE_DURATION = 200;
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

/** Pixels to cross before a press becomes a drag. */
const DRAG_THRESHOLD = 4;

/** Press on a touch screen before the drag, as a swipe scrolls the page. */
const TOUCH_HOLD_DURATION = 250;
const TOUCH_TOLERANCE = 8;

/** Tallest item shown under the pointer: a longer one is cut. */
const MAX_OVERLAY_HEIGHT = 160;

/** Indentation of an item dropped in a closed list. */
const INTO_INDENT = 24;

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""]';

const OVERLAY_CLASS_NAME =
  'overflow-hidden rounded-xl bg-card text-text shadow-xl ring-1 ring-text/10 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl';

const PLACEHOLDER_CLASS_NAME =
  'pointer-events-none absolute rounded-xl border border-dashed border-text/25 bg-text/5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl';

const toSelector = (attribute: string): string => `[${attribute}]`;

const queryAll = (root: Element, selector: string): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

/** Same as {@link queryAll}, with the root itself when it matches. */
const queryWithRoot = (root: HTMLElement, selector: string): HTMLElement[] => [
  ...(root.matches(selector) ? [root] : []),
  ...queryAll(root, selector),
];

const toPixels = (value: string): number => Number.parseFloat(value) || 0;

const getIsMotionReduced = (): boolean =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const getRowGap = (element: Element | null): number =>
  element ? toPixels(getComputedStyle(element).rowGap) : 0;

const getItemId = (item: Element): string =>
  item.getAttribute(SORTABLE_ATTRIBUTES.item) ?? '';

const getListElement = (element: Element): HTMLElement | null =>
  element.closest<HTMLElement>(toSelector(SORTABLE_ATTRIBUTES.list));

const getListId = (item: Element): string =>
  item.getAttribute(SORTABLE_ATTRIBUTES.parent) ??
  getListElement(item)?.getAttribute(SORTABLE_ATTRIBUTES.list) ??
  '';

const findItem = (root: HTMLElement, itemId: string): HTMLElement | undefined =>
  queryAll(root, toSelector(SORTABLE_ATTRIBUTES.item)).find(
    (item) => getItemId(item) === itemId
  );

/** Items of a list, in display order. */
const getListItems = (root: HTMLElement, listId: string): HTMLElement[] =>
  queryAll(root, toSelector(SORTABLE_ATTRIBUTES.item)).filter(
    (item) => getListId(item) === listId
  );

/** Whether an ancestor is closed, e.g. an accordion that keeps its content. */
const getIsClosed = (root: HTMLElement, element: HTMLElement): boolean => {
  for (
    let parent = element.parentElement;
    parent && parent !== root;
    parent = parent.parentElement
  ) {
    if (parent.offsetHeight === 0) return true;
  }
  return false;
};

/**
 * Lines moved with an item: itself, then the rows of its flattened
 * descendants. Descendants nested in the markup already move with it.
 */
const getSourceElements = (
  root: HTMLElement,
  source: HTMLElement
): HTMLElement[] => {
  const movedIds = new Set([getItemId(source)]);
  const elements = [source];
  const lines = queryAll(
    root,
    `${toSelector(SORTABLE_ATTRIBUTES.parent)}, ${toSelector(SORTABLE_ATTRIBUTES.end)}`
  );

  for (const line of lines) {
    if (source.contains(line)) continue;

    const parentId =
      line.getAttribute(SORTABLE_ATTRIBUTES.parent) ??
      line.getAttribute(SORTABLE_ATTRIBUTES.end) ??
      '';

    if (!movedIds.has(parentId)) continue;

    if (line.hasAttribute(SORTABLE_ATTRIBUTES.item)) {
      movedIds.add(getItemId(line));
    }
    elements.push(line);
  }

  return elements;
};

/** Scrollable ancestors, the closest first. */
const getScrollers = (element: HTMLElement): HTMLElement[] => {
  const scrollers: HTMLElement[] = [];

  for (
    let parent = element.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    if (
      parent !== document.body &&
      parent !== document.documentElement &&
      /auto|scroll/.test(getComputedStyle(parent).overflowY) &&
      parent.scrollHeight > parent.clientHeight
    ) {
      scrollers.push(parent);
    }
  }

  const pageScroller = document.scrollingElement;
  if (pageScroller instanceof HTMLElement) scrollers.push(pageScroller);

  return scrollers;
};

/** Copy of an element for the overlay, with the values typed in its fields. */
const createPreview = (element: HTMLElement): HTMLElement => {
  const copy = element.cloneNode(true) as HTMLElement;
  const copiedElements = [copy, ...queryAll(copy, '*')];
  const fields = element.querySelectorAll<HTMLInputElement>(EDITABLE_SELECTOR);

  copy
    .querySelectorAll<HTMLInputElement>(EDITABLE_SELECTOR)
    .forEach((field, index) => {
      const value = fields[index]?.value;
      if (value !== undefined && field.type !== 'file') field.value = value;
    });

  for (const copiedElement of copiedElements) {
    copiedElement.removeAttribute('id');
    copiedElement.removeAttribute('data-animated-row');
    for (const attribute of Object.values(SORTABLE_ATTRIBUTES)) {
      copiedElement.removeAttribute(attribute);
    }
  }

  const { width, height } = element.getBoundingClientRect();
  Object.assign(copy.style, {
    boxSizing: 'border-box',
    width: `${width}px`,
    height: `${height}px`,
    margin: '0',
  });

  return copy;
};

/**
 * Inline styles set during a drag. The markup belongs to React: every change
 * is undone before it renders the new order.
 */
const createStyleOverrides = () => {
  const originalStyles = new Map<HTMLElement, Map<string, string>>();

  const set = (element: HTMLElement, styles: Record<string, string>) => {
    const originals = originalStyles.get(element) ?? new Map<string, string>();
    originalStyles.set(element, originals);

    for (const [property, value] of Object.entries(styles)) {
      if (!originals.has(property)) {
        originals.set(property, element.style.getPropertyValue(property));
      }
      element.style.setProperty(property, value);
    }
  };

  const restore = () => {
    for (const element of originalStyles.keys()) {
      element.style.setProperty('transition', 'none');
    }
    for (const [element, originals] of originalStyles) {
      for (const [property, value] of originals) {
        if (property !== 'transition') {
          element.style.setProperty(property, value);
        }
      }
      // Applied before the transitions are back, so that nothing slides twice
      void element.offsetHeight;
    }
    for (const [element, originals] of originalStyles) {
      element.style.setProperty(
        'transition',
        originals.get('transition') ?? ''
      );
    }
    originalStyles.clear();
  };

  return { set, restore };
};

/** Prevents the click the browser fires on the handle after a drag. */
const ignoreNextClick = () => {
  const ignoreClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener('click', ignoreClick, { capture: true, once: true });
  setTimeout(() =>
    window.removeEventListener('click', ignoreClick, { capture: true })
  );
};

/**
 * Drag and drop of the lists described by `SORTABLE_ATTRIBUTES`. It writes to
 * the DOM directly: React only renders once the item is dropped.
 *
 * @param getOptions - Reads the current options.
 */
export const createSortableController = (
  getOptions: () => SortableOptions
): SortableController => {
  const styles = createStyleOverrides();
  let root: HTMLElement | null = null;
  let press: Press | null = null;
  let drag: Drag | null = null;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const getTransition = (): string =>
    getIsMotionReduced()
      ? 'none'
      : `margin ${MOVE_DURATION}ms ${EASING}, padding ${MOVE_DURATION}ms ${EASING}`;

  /** Takes the lines out of the layout, without unmounting them. */
  const collapse = (elements: HTMLElement[]) => {
    for (const element of elements) {
      styles.set(element, {
        transition: 'none',
        height: '0',
        'min-height': '0',
        'padding-top': '0',
        'padding-bottom': '0',
        'border-top-width': '0',
        'border-bottom-width': '0',
        'margin-top': '0',
        // The layout still adds its gap around an empty line
        'margin-bottom': `${-getRowGap(element.parentElement)}px`,
        overflow: 'clip',
        opacity: '0',
      });
    }
  };

  const measureSlots = (
    rootElement: HTMLElement,
    sourceElements: HTMLElement[],
    isRightToLeft: boolean,
    flatEndX: number
  ): Slot[] => {
    const { top: rootTop, left: rootLeft } =
      rootElement.getBoundingClientRect();
    const isSource = (element: Element): boolean =>
      sourceElements.some((source) => source.contains(element));
    const getStart = ({ left, right }: DOMRect): number =>
      (isRightToLeft ? right : left) - rootLeft;
    const getTop = (element: Element): number =>
      element.getBoundingClientRect().top - rootTop;
    const getBottom = (element: Element): number =>
      element.getBoundingClientRect().bottom - rootTop;
    const getNextElement = (element: Element | null): HTMLElement | null => {
      let next = element;
      while (next && isSource(next)) next = next.nextElementSibling;
      return next as HTMLElement | null;
    };
    const getAnchorX = (element: Element): number =>
      getStart(
        (
          element.querySelector(toSelector(SORTABLE_ATTRIBUTES.anchor)) ??
          element
        ).getBoundingClientRect()
      );

    const items = queryAll(
      rootElement,
      toSelector(SORTABLE_ATTRIBUTES.item)
    ).filter((item) => !isSource(item) && !getIsClosed(rootElement, item));
    const slots: Slot[] = [];

    for (const listElement of queryWithRoot(
      rootElement,
      toSelector(SORTABLE_ATTRIBUTES.list)
    )) {
      if (isSource(listElement) || getIsClosed(rootElement, listElement)) {
        continue;
      }

      const listRect = listElement.getBoundingClientRect();
      const listStyle = getComputedStyle(listElement);
      const spacing = toPixels(listStyle.rowGap);
      const contentLeft =
        listRect.left - rootLeft + toPixels(listStyle.paddingLeft);
      const contentRight =
        listRect.right - rootLeft - toPixels(listStyle.paddingRight);
      const listX = isRightToLeft ? contentRight : contentLeft;
      const listEndX = isRightToLeft ? contentLeft : contentRight;
      const ownItems = items.filter(
        (item) => getListElement(item) === listElement
      );
      const itemCounts = new Map<string, number>();
      const getSlotAfter = (
        element: HTMLElement
      ): Pick<Slot, 'nextElement' | 'y'> => ({
        nextElement: getNextElement(element.nextElementSibling),
        y: getBottom(element) + spacing,
      });

      for (const item of ownItems) {
        const listId = getListId(item);
        const index = itemCounts.get(listId) ?? 0;
        const isFlat = item.hasAttribute(SORTABLE_ATTRIBUTES.parent);
        const x = isFlat ? getAnchorX(item) : listX;
        const endX = isFlat ? flatEndX : listEndX;
        itemCounts.set(listId, index + 1);

        slots.push({
          listId,
          index,
          x,
          endX,
          y: getTop(item),
          nextElement: item,
          listElement,
          spacing,
        });

        const itemId = getItemId(item);
        const isClosedContainer =
          item.hasAttribute(SORTABLE_ATTRIBUTES.into) &&
          !items.some((child) => getListId(child) === itemId) &&
          !queryWithRoot(
            rootElement,
            `${toSelector(SORTABLE_ATTRIBUTES.list)}, ${toSelector(SORTABLE_ATTRIBUTES.end)}`
          ).some(
            (list) =>
              (list.getAttribute(SORTABLE_ATTRIBUTES.list) ??
                list.getAttribute(SORTABLE_ATTRIBUTES.end)) === itemId &&
              !getIsClosed(rootElement, list)
          );

        if (isClosedContainer) {
          slots.push({
            ...getSlotAfter(item),
            listId: itemId,
            index: Number.POSITIVE_INFINITY,
            x: x + (isRightToLeft ? -INTO_INDENT : INTO_INDENT),
            endX,
            listElement,
            spacing,
          });
        }
      }

      const endLines = queryAll(
        listElement,
        toSelector(SORTABLE_ATTRIBUTES.end)
      ).filter(
        (line) => !isSource(line) && getListElement(line) === listElement
      );

      for (const line of endLines) {
        const listId = line.getAttribute(SORTABLE_ATTRIBUTES.end) ?? '';

        slots.push({
          listId,
          index: itemCounts.get(listId) ?? 0,
          x: getAnchorX(line),
          endX: flatEndX,
          y: getTop(line),
          nextElement: line,
          listElement,
          spacing,
        });
      }

      const listId = listElement.getAttribute(SORTABLE_ATTRIBUTES.list) ?? '';
      const lastItem = ownItems.at(-1);
      const isClosedByLine = endLines.some(
        (line) => line.getAttribute(SORTABLE_ATTRIBUTES.end) === listId
      );

      if (isClosedByLine) continue;

      const firstElement = getNextElement(listElement.firstElementChild);

      slots.push({
        ...(lastItem
          ? getSlotAfter(lastItem)
          : {
              nextElement: firstElement,
              y: firstElement
                ? getTop(firstElement)
                : getTop(listElement) +
                  toPixels(listStyle.borderTopWidth) +
                  toPixels(listStyle.paddingTop),
            }),
        listId,
        index: itemCounts.get(listId) ?? 0,
        x: listX,
        endX: listEndX,
        listElement,
        spacing: lastItem || firstElement ? spacing : 0,
      });
    }

    return slots;
  };

  const basePixels = new Map<string, WeakMap<HTMLElement, number>>();

  /** Margin or padding of an element before the drag changed it. */
  const getBasePixels = (element: HTMLElement, property: string): number => {
    const values =
      basePixels.get(property) ?? new WeakMap<HTMLElement, number>();
    basePixels.set(property, values);

    const value =
      values.get(element) ??
      toPixels(getComputedStyle(element).getPropertyValue(property));
    values.set(element, value);

    return value;
  };

  /** Opens or closes a slot by pushing what follows it. */
  const setSlotSize = (slot: Slot, size: number, isAnimated: boolean) => {
    const element = slot.nextElement ?? slot.listElement;
    const property = slot.nextElement ? 'margin-top' : 'padding-bottom';
    const base = getBasePixels(element, property);

    styles.set(element, {
      transition: isAnimated ? getTransition() : 'none',
      [property]: `${base + (size > 0 ? size + slot.spacing : 0)}px`,
    });
  };

  const placePlaceholder = (current: Drag, isAnimated: boolean) => {
    const { placeholder, openSlot, gapSize } = current;
    const isHidden = placeholder.style.opacity === '0';

    if (!openSlot) {
      placeholder.style.opacity = '0';
      return;
    }

    Object.assign(placeholder.style, {
      transition:
        isAnimated && !isHidden && !getIsMotionReduced()
          ? `transform ${MOVE_DURATION}ms ${EASING}, width ${MOVE_DURATION}ms ${EASING}, height ${MOVE_DURATION}ms ${EASING}`
          : 'none',
      opacity: '1',
      width: `${Math.abs(openSlot.endX - openSlot.x)}px`,
      height: `${gapSize}px`,
      transform: `translate(${Math.min(openSlot.x, openSlot.endX)}px, ${openSlot.y}px)`,
    });
  };

  const openSlot = (current: Drag, slot: Slot | null, isAnimated = true) => {
    if (current.openSlot && current.openSlot !== slot) {
      setSlotSize(current.openSlot, 0, isAnimated);
    }
    current.openSlot = slot;
    if (slot) setSlotSize(slot, current.gapSize, isAnimated);
    placePlaceholder(current, isAnimated);
  };

  const setTarget = (current: Drag, target: DropTarget | null) => {
    const previous = current.target;
    current.target = target;

    if (previous?.kind === 'merge') {
      previous.element.removeAttribute(SORTABLE_ATTRIBUTES.merge);
    }

    if (target?.kind === 'merge') {
      // The gap stays: closing it would move the item under the pointer
      target.element.setAttribute(SORTABLE_ATTRIBUTES.merge, '');
      current.placeholder.style.opacity = '0';
      return;
    }

    const slot = target?.slot ?? null;
    if (slot !== current.openSlot) openSlot(current, slot);
    else if (previous?.kind === 'merge') placePlaceholder(current, false);
  };

  const getOverlayPosition = ({
    pointer,
    grab,
    overlayStart,
    press: { isExternal },
  }: Drag): Point => ({
    x: getOptions().isTree || isExternal ? pointer.x - grab.x : overlayStart.x,
    y: pointer.y - grab.y,
  });

  /** Target of an item from outside: only while it is over the list. */
  const findExternalTarget = (
    current: Drag,
    rootElement: HTMLElement
  ): DropTarget | null => {
    const { pointer, bounds, openSlot: gap, gapSize, press: source } = current;
    const rootRect = rootElement.getBoundingClientRect();

    if (
      pointer.x < rootRect.left ||
      pointer.x > rootRect.right ||
      pointer.y < rootRect.top ||
      pointer.y > rootRect.bottom
    ) {
      return null;
    }

    const { canInsert, canMerge } = getOptions();
    const target = findPointerTarget(
      bounds.map((itemBounds, index) => {
        const shift = gap && index >= gap.index ? gapSize + gap.spacing : 0;
        return {
          ...itemBounds,
          top: itemBounds.top + shift,
          bottom: itemBounds.bottom + shift,
        };
      }),
      pointer.y - rootRect.top,
      (itemId) => canMerge?.(source.itemId, itemId) ?? false
    );

    if (target.kind === 'merge') {
      const element = findItem(rootElement, target.itemId);
      return element ? { ...target, element } : null;
    }

    const slot = current.slots.find(({ index }) => index === target.index);
    return slot && (canInsert?.(source.itemId) ?? true)
      ? { kind: 'slot', slot }
      : null;
  };

  const updateDrag = (current: Drag) => {
    if (!root) return;

    const position = getOverlayPosition(current);
    current.overlay.style.transform = `translate(${position.x}px, ${position.y}px)`;

    if (current.press.isExternal) {
      const target = findExternalTarget(current, root);
      if (
        target?.kind !== 'merge' ||
        current.target?.kind !== 'merge' ||
        target.itemId !== current.target.itemId
      ) {
        setTarget(current, target);
      }
      return;
    }

    const rootRect = root.getBoundingClientRect();
    const { width } = current.overlaySize;
    const slot = findClosestSlot(
      current.slots,
      {
        x:
          position.x +
          (current.isRightToLeft ? width : 0) +
          current.anchorOffset -
          rootRect.left,
        y: position.y - rootRect.top,
      },
      current.openSlot
    );

    if (slot && slot !== current.openSlot) {
      setTarget(current, { kind: 'slot', slot });
    }
  };

  /** Scrolls the closest area whose edge the pointer reaches. */
  const autoScroll = ({ scrollers, pointer }: Drag) => {
    for (const scroller of scrollers) {
      const isPage = scroller === document.scrollingElement;
      const speed = getAutoScrollSpeed(
        pointer.y,
        isPage
          ? { top: 0, bottom: window.innerHeight }
          : scroller.getBoundingClientRect()
      );
      if (speed === 0) continue;

      const previousScrollTop = scroller.scrollTop;
      scroller.scrollTop += speed;
      if (scroller.scrollTop !== previousScrollTop) return;
    }
  };

  const runFrame = () => {
    if (!drag || drag.isSettling) return;

    autoScroll(drag);
    updateDrag(drag);
    drag.frame = requestAnimationFrame(runFrame);
  };

  const createOverlay = (
    rootElement: HTMLElement,
    previews: HTMLElement[],
    width: number,
    height: number
  ): HTMLElement => {
    const overlay = document.createElement('div');
    const card = document.createElement('div');
    card.className = OVERLAY_CLASS_NAME;
    card.style.height = `${height}px`;
    card.append(...previews.map(createPreview));

    overlay.append(card);
    overlay.inert = true;
    overlay.setAttribute('aria-hidden', 'true');
    // In the top layer, no scrollable ancestor nor modal cuts it
    overlay.setAttribute('popover', 'manual');
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: 'auto',
      top: '0',
      left: '0',
      width: `${width}px`,
      height: `${height}px`,
      margin: '0',
      padding: '0',
      border: '0',
      overflow: 'visible',
      background: 'none',
      color: 'inherit',
      pointerEvents: 'none',
      zIndex: '9999',
      willChange: 'transform',
    });
    rootElement.append(overlay);
    overlay.showPopover?.();

    if (!getIsMotionReduced()) {
      card.animate?.(
        [
          { transform: 'scale(1)', boxShadow: 'none' },
          { transform: 'scale(1.02)' },
        ],
        { duration: MOVE_DURATION, easing: EASING, fill: 'forwards' }
      );
    }

    return overlay;
  };

  const startDrag = (current: Press, pointer: Point) => {
    if (!root) return;

    const rootElement = root;
    const { item, isExternal, handle, pointerId } = current;
    const isRightToLeft = getComputedStyle(rootElement).direction === 'rtl';
    const sourceElements = isExternal
      ? []
      : getSourceElements(rootElement, item);
    const previewSelector = toSelector(SORTABLE_ATTRIBUTES.preview);
    const getPreviewElement = (element: HTMLElement): HTMLElement =>
      element.querySelector<HTMLElement>(previewSelector) ?? element;
    const previewRect = getPreviewElement(item).getBoundingClientRect();
    const lastRect = (sourceElements.at(-1) ?? item).getBoundingClientRect();
    const fullHeight = lastRect.bottom - previewRect.top;
    const height = Math.min(fullHeight, MAX_OVERLAY_HEIGHT);

    const previews: HTMLElement[] = [];
    let previewsHeight = 0;
    for (const element of isExternal ? [item] : sourceElements) {
      if (previewsHeight >= height) break;
      const preview = getPreviewElement(element);
      previews.push(preview);
      previewsHeight += preview.offsetHeight;
    }

    const anchor =
      item.querySelector(toSelector(SORTABLE_ATTRIBUTES.anchor)) ?? item;
    const anchorRect = anchor.getBoundingClientRect();
    const rootRect = rootElement.getBoundingClientRect();
    const listId = getListId(item);
    const homeIndex = getListItems(rootElement, listId).indexOf(item);
    const scrollers = getScrollers(rootElement);
    const scrollTops = scrollers.map(({ scrollTop }) => scrollTop);

    getSelection()?.removeAllRanges();
    styles.set(document.body, { 'user-select': 'none' });
    for (const scroller of scrollers) {
      styles.set(scroller, { 'overflow-anchor': 'none' });
    }
    try {
      handle.setPointerCapture(pointerId);
    } catch {
      // The pointer was released in between
    }

    const overlay = createOverlay(
      rootElement,
      previews,
      previewRect.width,
      height
    );

    rootElement.setAttribute(SORTABLE_ATTRIBUTES.sorting, '');
    collapse(sourceElements);

    const { canMove } = getOptions();
    const allSlots = measureSlots(
      rootElement,
      sourceElements,
      isRightToLeft,
      (isRightToLeft ? previewRect.left : previewRect.right) - rootRect.left
    );
    const homeSlot = isExternal
      ? null
      : (allSlots.find(
          (slot) => slot.listId === listId && slot.index === homeIndex
        ) ?? null);
    const slots = isExternal
      ? allSlots
      : allSlots.filter(
          (slot) =>
            slot === homeSlot ||
            (canMove?.({
              itemId: current.itemId,
              fromListId: listId,
              toListId: slot.listId,
              index: slot.index,
            }) ??
              true)
        );
    const bounds = isExternal
      ? queryAll(rootElement, toSelector(SORTABLE_ATTRIBUTES.item)).map(
          (element) => {
            const { top, bottom } = element.getBoundingClientRect();
            return {
              itemId: getItemId(element),
              top: top - rootRect.top,
              bottom: bottom - rootRect.top,
            };
          }
        )
      : [];

    const placeholder = document.createElement('div');
    placeholder.className = PLACEHOLDER_CLASS_NAME;
    placeholder.setAttribute('aria-hidden', 'true');
    Object.assign(placeholder.style, { top: '0', left: '0', opacity: '0' });
    rootElement.append(placeholder);

    const startEdge = isRightToLeft ? 'right' : 'left';

    drag = {
      press: current,
      pointer,
      sourceElements,
      overlay,
      placeholder,
      grab: {
        x: current.start.x - previewRect.left,
        // A cut item stays under the pointer
        y: Math.min(current.start.y - previewRect.top, height - 8),
      },
      overlayStart: { x: previewRect.left, y: previewRect.top },
      overlaySize: { width: previewRect.width, height },
      anchorOffset: anchorRect[startEdge] - previewRect[startEdge],
      isRightToLeft,
      slots,
      homeSlot,
      bounds,
      gapSize: fullHeight,
      target: homeSlot && { kind: 'slot', slot: homeSlot },
      openSlot: null,
      scrollers,
      frame: 0,
      isSettling: false,
    };

    // The gap takes the place of the item, then shrinks when the item is cut
    if (homeSlot) openSlot(drag, homeSlot, false);
    void rootElement.offsetHeight;
    scrollers.forEach((scroller, index) => {
      scroller.scrollTop = scrollTops[index] ?? 0;
    });
    // An item from outside takes the size of the ones already there
    drag.gapSize = isExternal
      ? (bounds[0]?.bottom ?? height) - (bounds[0]?.top ?? 0)
      : height;
    if (homeSlot && height < fullHeight) openSlot(drag, homeSlot);

    runFrame();
  };

  /** Removes every trace of the drag, before React renders the new order. */
  const clearDrag = (): (() => void) | undefined => {
    if (!drag) return undefined;

    const { overlay, placeholder, target, frame, press: source } = drag;
    cancelAnimationFrame(frame);
    clearTimeout(settleTimer);
    if (target?.kind === 'merge') {
      target.element.removeAttribute(SORTABLE_ATTRIBUTES.merge);
    }
    if (source.handle.hasPointerCapture?.(source.pointerId)) {
      source.handle.releasePointerCapture(source.pointerId);
    }
    overlay.remove();
    placeholder.remove();

    const scrollTops = drag.scrollers.map(({ scrollTop }) => scrollTop);
    const { scrollers } = drag;
    drag = null;
    styles.restore();
    basePixels.clear();

    return () =>
      scrollers.forEach((scroller, index) => {
        scroller.scrollTop = scrollTops[index] ?? 0;
      });
  };

  /** Unfolds an item that was cut while dragged. */
  const unfold = (element: HTMLElement | undefined, fromHeight: number) => {
    if (!element || getIsMotionReduced()) return;

    const { offsetHeight } = element;
    if (offsetHeight <= fromHeight + 1) return;

    element.animate?.(
      [
        { height: `${fromHeight}px`, overflow: 'clip' },
        { height: `${offsetHeight}px`, overflow: 'clip' },
      ],
      { duration: MOVE_DURATION, easing: EASING }
    );
  };

  const commitDrop = ({
    press: { itemId, isExternal, item },
    target,
    homeSlot,
    overlaySize,
    sourceElements,
  }: Drag) => {
    const previousTops = root && readTops(root, sourceElements);
    const previousIds = root && readIds(root);
    const restoreScroll = clearDrag();
    const { onMove, onInsert, onMerge } = getOptions();
    let movedId: string | undefined = itemId;

    flushSync(() => {
      if (!target) return;

      if (target.kind === 'merge') {
        onMerge?.(itemId, target.itemId);
      } else if (isExternal) {
        onInsert?.(itemId, target.slot.index);
      } else if (target.slot !== homeSlot) {
        movedId = onMove({
          itemId,
          fromListId: getListId(item),
          toListId: target.slot.listId,
          index: target.slot.index,
        });
      }
    });
    restoreScroll?.();

    if (root && previousTops && previousIds) {
      if (movedId !== undefined && sourceElements.length === 1) {
        unfold(findItem(root, movedId), overlaySize.height);
      }
      // What the gap did not cover, e.g. an item gone in a closed one
      if (!getArePositionalIds(root, previousIds, itemId, movedId)) {
        slideItems(root, previousTops);
      }
    }
    root?.removeAttribute(SORTABLE_ATTRIBUTES.sorting);
  };

  /** Lays the overlay where the item lands, then applies the drop. */
  const settle = (current: Drag) => {
    const { overlay, target, homeSlot, overlayStart, overlaySize } = current;
    current.isSettling = true;
    cancelAnimationFrame(current.frame);

    const isMotionReduced = getIsMotionReduced();
    if (!root || isMotionReduced) {
      commitDrop(current);
      return;
    }

    const rootRect = root.getBoundingClientRect();
    const slot = target?.kind === 'slot' ? target.slot : homeSlot;
    let destination = overlayStart;

    if (target?.kind === 'merge') {
      openSlot(current, null);
      const targetRect = target.element.getBoundingClientRect();
      destination = {
        x: targetRect.left + 24,
        y:
          targetRect.top + (targetRect.height - current.overlaySize.height) / 2,
      };
    } else if (slot) {
      destination = {
        x: current.press.isExternal
          ? rootRect.left + Math.min(slot.x, slot.endX)
          : rootRect.left +
            slot.x -
            current.anchorOffset -
            (current.isRightToLeft ? overlaySize.width : 0),
        y: rootRect.top + slot.y,
      };
    }

    const transition = `${SETTLE_DURATION}ms ${EASING}`;
    // An item from outside becomes another element: it fades into it
    const isFading = current.press.isExternal;
    Object.assign(overlay.style, {
      transition: `transform ${transition}, opacity ${transition}`,
      transform: `translate(${destination.x}px, ${destination.y}px)`,
      opacity: isFading ? '0' : '1',
    });
    overlay.firstElementChild?.animate?.(
      [{ transform: 'scale(1)', boxShadow: 'none' }],
      { duration: SETTLE_DURATION, easing: EASING, fill: 'forwards' }
    );
    settleTimer = setTimeout(() => commitDrop(current), SETTLE_DURATION);
  };

  const cancelDrag = () => {
    if (!drag || drag.isSettling) return;

    setTarget(drag, drag.homeSlot && { kind: 'slot', slot: drag.homeSlot });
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

    const pointer = { x: event.clientX, y: event.clientY };

    if (drag) {
      drag.pointer = pointer;
      return;
    }

    const distance = Math.hypot(
      pointer.x - press.start.x,
      pointer.y - press.start.y
    );

    if (press.isTouch) {
      if (distance > TOUCH_TOLERANCE) releasePress();
    } else if (distance > DRAG_THRESHOLD) {
      startDrag(press, pointer);
    }
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.pointerId) return;

    releasePress();
    if (!drag) return;

    ignoreNextClick();
    drag.pointer = { x: event.clientX, y: event.clientY };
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
    ignoreNextClick();
    cancelDrag();
  };

  /** A long press starts a drag, not the menu of the browser. */
  const handleContextMenu = (event: Event) => {
    if (press?.isTouch) event.preventDefault();
  };

  const startPress = (
    event: PointerEvent,
    handle: HTMLElement,
    item: HTMLElement,
    itemId: string,
    isExternal: boolean
  ) => {
    if (event.button !== 0 || !event.isPrimary || press || drag) return;

    const start = { x: event.clientX, y: event.clientY };
    const isTouch = event.pointerType === 'touch';
    const nextPress: Press = {
      pointerId: event.pointerId,
      start,
      handle,
      item,
      itemId,
      isExternal,
      isTouch,
    };

    press = nextPress;
    if (isTouch) {
      nextPress.holdTimer = setTimeout(
        () => startDrag(nextPress, start),
        TOUCH_HOLD_DURATION
      );
    }
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('keydown', handleEscape, { capture: true });
    window.addEventListener('contextmenu', handleContextMenu);
  };

  /** Handle grabbed by an event, when it belongs to this root. */
  const getGrabbedItem = (
    target: EventTarget | null
  ): { handle: HTMLElement; item: HTMLElement } | undefined => {
    if (!(target instanceof Element)) return undefined;

    const handle = target.closest<HTMLElement>(
      toSelector(SORTABLE_ATTRIBUTES.handle)
    );
    const item = handle?.closest<HTMLElement>(
      toSelector(SORTABLE_ATTRIBUTES.item)
    );
    const isEditable = target.closest(EDITABLE_SELECTOR) !== null;

    if (
      !handle ||
      !item ||
      isEditable ||
      item.closest(toSelector(SORTABLE_ATTRIBUTES.root)) !== root
    ) {
      return undefined;
    }

    return { handle, item };
  };

  const handlePointerDown = (event: PointerEvent) => {
    const grabbed = getGrabbedItem(event.target);
    if (!grabbed) return;

    startPress(
      event,
      grabbed.handle,
      grabbed.item,
      getItemId(grabbed.item),
      false
    );
  };

  /** Keeps the page still while an item is dragged with a finger. */
  const handleTouchMove = (event: TouchEvent) => {
    if (drag && event.cancelable) event.preventDefault();
  };

  /** Move asked by an arrow key, if the item can make it. */
  const findKeyboardMove = (
    rootElement: HTMLElement,
    item: HTMLElement,
    key: string
  ): SortableMove | undefined => {
    const { canMove = () => true, isTree } = getOptions();
    const itemId = getItemId(item);
    const fromListId = getListId(item);
    const siblings = getListItems(rootElement, fromListId);
    const itemIndex = siblings.indexOf(item);

    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const step = key === 'ArrowUp' ? -1 : 1;

      for (
        let index = itemIndex + step;
        index >= 0 && index < siblings.length;
        index += step
      ) {
        const move = { itemId, fromListId, toListId: fromListId, index };
        if (canMove(move)) return move;
      }
      return undefined;
    }

    if (!isTree) return undefined;

    const isRightToLeft = getComputedStyle(item).direction === 'rtl';
    const isDeeper = (key === 'ArrowRight') !== isRightToLeft;

    if (isDeeper) {
      const previousItem = siblings[itemIndex - 1];
      if (!previousItem) return undefined;

      const toListId = previousItem.hasAttribute(SORTABLE_ATTRIBUTES.into)
        ? getItemId(previousItem)
        : previousItem
            .querySelector(toSelector(SORTABLE_ATTRIBUTES.list))
            ?.getAttribute(SORTABLE_ATTRIBUTES.list);
      if (toListId === undefined || toListId === null) return undefined;

      const move = {
        itemId,
        fromListId,
        toListId,
        index: Number.POSITIVE_INFINITY,
      };
      return canMove(move) ? move : undefined;
    }

    const parentItem = item.hasAttribute(SORTABLE_ATTRIBUTES.parent)
      ? findItem(rootElement, fromListId)
      : getListElement(item)?.closest<HTMLElement>(
          toSelector(SORTABLE_ATTRIBUTES.item)
        );
    if (!parentItem || !rootElement.contains(parentItem)) return undefined;

    const toListId = getListId(parentItem);
    const move = {
      itemId,
      fromListId,
      toListId,
      index: getListItems(rootElement, toListId).indexOf(parentItem) + 1,
    };
    return canMove(move) ? move : undefined;
  };

  /** Heights of the items on screen, but the ones being moved. */
  const readTops = (
    rootElement: HTMLElement,
    movedElements: HTMLElement[]
  ): Map<HTMLElement, number> =>
    new Map(
      queryAll(rootElement, toSelector(SORTABLE_ATTRIBUTES.item))
        .filter(
          (item) => !movedElements.some((element) => element.contains(item))
        )
        .map((item) => [item, item.getBoundingClientRect().top])
    );

  /**
   * Slides the items from the place they had before a render.
   *
   * @param previousTops - Heights before the render, from `readTops`.
   */
  const slideItems = (
    rootElement: HTMLElement,
    previousTops: Map<HTMLElement, number>
  ) => {
    if (getIsMotionReduced()) return;

    const itemSelector = toSelector(SORTABLE_ATTRIBUTES.item);
    const items = queryAll(rootElement, itemSelector);
    for (const item of items) {
      for (const animation of item.getAnimations?.() ?? []) {
        if (animation.id === SORTABLE_ATTRIBUTES.sorting) animation.cancel();
      }
    }

    const distances = new Map(
      items.map((item) => {
        const { top } = item.getBoundingClientRect();
        return [item, (previousTops.get(item) ?? top) - top];
      })
    );

    for (const [item, distance] of distances) {
      // A nested item already slides with the one around it
      const parentItem = item.parentElement?.closest<HTMLElement>(itemSelector);
      const ownDistance = previousTops.has(item)
        ? distance - (parentItem ? (distances.get(parentItem) ?? 0) : 0)
        : 0;
      if (Math.abs(ownDistance) < 1) continue;

      const animation = item.animate?.(
        [
          { transform: `translateY(${ownDistance}px)` },
          { transform: 'translateY(0)' },
        ],
        { duration: MOVE_DURATION, easing: EASING }
      );
      if (animation) animation.id = SORTABLE_ATTRIBUTES.sorting;
    }
  };

  /**
   * Whether ids follow the position, e.g. the indexes of an array: elements
   * then show another item after a move, and cannot slide.
   */
  const getArePositionalIds = (
    rootElement: HTMLElement,
    previousIds: ReadonlySet<string>,
    itemId: string,
    movedId: string | undefined
  ): boolean =>
    movedId !== undefined &&
    movedId !== itemId &&
    (previousIds.has(movedId) || findItem(rootElement, itemId) !== undefined);

  const readIds = (rootElement: HTMLElement): Set<string> =>
    new Set(
      queryAll(rootElement, toSelector(SORTABLE_ATTRIBUTES.item)).map(getItemId)
    );

  const handleKeyDown = (event: KeyboardEvent) => {
    const { isTree, isAltOptional, onMove } = getOptions();
    const isVertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    const isHorizontal =
      event.key === 'ArrowLeft' || event.key === 'ArrowRight';

    if (
      !root ||
      drag ||
      !(isVertical || (isTree && isHorizontal)) ||
      !(event.altKey || isAltOptional)
    ) {
      return;
    }

    const grabbed = getGrabbedItem(event.target);
    if (!grabbed) return;

    // Alt with a horizontal arrow also leaves the page in some browsers
    event.preventDefault();
    event.stopPropagation();

    const move = findKeyboardMove(root, grabbed.item, event.key);
    if (!move) return;

    root.setAttribute(SORTABLE_ATTRIBUTES.sorting, '');
    const previousTops = readTops(root, []);
    const previousIds = readIds(root);
    let movedId: string | undefined;
    flushSync(() => {
      movedId = onMove(move);
    });
    const movedItem =
      movedId === undefined ? undefined : findItem(root, movedId);
    const previousTop = previousTops.get(grabbed.item);
    if (movedItem && previousTop !== undefined) {
      previousTops.set(movedItem, previousTop);
    }
    if (!getArePositionalIds(root, previousIds, move.itemId, movedId)) {
      slideItems(root, previousTops);
    }
    root.removeAttribute(SORTABLE_ATTRIBUTES.sorting);

    // The moved element can be another one, or have lost the focus
    const handle = movedItem?.matches(toSelector(SORTABLE_ATTRIBUTES.handle))
      ? movedItem
      : movedItem?.querySelector<HTMLElement>(
          toSelector(SORTABLE_ATTRIBUTES.handle)
        );
    const focusTarget =
      handle?.tagName === 'BUTTON'
        ? handle
        : handle?.querySelector<HTMLElement>('button');
    focusTarget?.focus();
  };

  const detach = () => {
    releasePress();
    clearDrag();
    if (!root) return;

    root.removeAttribute(SORTABLE_ATTRIBUTES.sorting);
    root.removeEventListener('pointerdown', handlePointerDown);
    root.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('touchmove', handleTouchMove);
    root = null;
  };

  return {
    attach: (element) => {
      detach();
      if (!element) return;

      root = element;
      element.setAttribute(SORTABLE_ATTRIBUTES.root, '');
      element.addEventListener('pointerdown', handlePointerDown);
      element.addEventListener('keydown', handleKeyDown);
      document.addEventListener('touchmove', handleTouchMove, {
        passive: false,
      });
    },
    pressExternalItem: (event, element, itemId) =>
      startPress(event, element, element, itemId, true),
  };
};
