import { type RefObject, useEffect, useEffectEvent } from 'react';

/** Elements that already use the arrow keys. */
const ARROW_KEYS_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="tablist"], [role="listbox"], [role="menu"], [role="dialog"]';

const isOnScreen = (element: Element): boolean => {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

/**
 * Moves between the plans with the left and right arrow keys, wherever the
 * focus is, as long as the cards are on screen.
 */
export const usePlanArrowKeys = (
  trackRef: RefObject<HTMLDivElement | null>,
  onMove: (step: number) => void
) => {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const { key, target } = event;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    const track = trackRef.current;
    if (event.defaultPrevented || !track || !isOnScreen(track)) return;
    if (target instanceof Element && target.closest(ARROW_KEYS_SELECTOR)) {
      return;
    }

    event.preventDefault();
    const isRtl = getComputedStyle(track).direction === 'rtl';
    onMove((key === 'ArrowRight') === isRtl ? -1 : 1);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
};
