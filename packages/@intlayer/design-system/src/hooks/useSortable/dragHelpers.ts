/** Duration of a slide, in milliseconds. */
export const MOVE_DURATION = 220;
export const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

/** Pixels to cross before a press becomes a drag. */
export const DRAG_THRESHOLD = 4;

/** Press on a touch screen before the drag, as a swipe scrolls the page. */
export const TOUCH_HOLD_DURATION = 250;
export const TOUCH_TOLERANCE = 8;

/** Fields that keep the pointer and the arrow keys for themselves. */
export const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""]';

export const getIsMotionReduced = (): boolean =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Inline styles set during a drag. The markup belongs to React: every change
 * is undone before it renders the new order.
 */
export const createStyleOverrides = () => {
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
    }
    // Applied before the transitions are back, so that nothing slides twice.
    // Once for all: a table has hundreds of cells
    void document.body.offsetHeight;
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
export const ignoreNextClick = () => {
  const ignoreClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener('click', ignoreClick, { capture: true, once: true });
  setTimeout(() =>
    window.removeEventListener('click', ignoreClick, { capture: true })
  );
};
