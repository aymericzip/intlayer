import type { ItemSelectorOrientation } from '@hooks/useItemSelector';

/** Longest stretch of the moving indicator, in pixels. */
const MAX_STRETCH = 8;

const MOVE_DURATION_MS = 400;
const PRESS_DURATION_MS = 250;

/**
 * Squashes the sliding indicator of a selector: `move` flattens it along its way and
 * compresses it on arrival, `press` compresses it in place. Does nothing with
 * reduced motion.
 *
 * @returns The running animation, to cancel it before the next one.
 */
export const squashIndicator = (
  indicator: HTMLElement,
  kind: 'move' | 'press',
  orientation: ItemSelectorOrientation
): Animation | undefined => {
  const isMotionReduced = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  if (isMotionReduced) return;

  const isVertical = orientation === 'vertical';
  const length = isVertical ? indicator.offsetHeight : indicator.offsetWidth;
  // Bounded in pixels, so a wide indicator stays within the selector
  const stretch = 1 + Math.min(0.18, MAX_STRETCH / Math.max(length, 1));

  /** `along` is the scale on the axis of the selector, `across` on the other. */
  const toScale = (along: number, across: number): string =>
    isVertical ? `${across} ${along}` : `${along} ${across}`;

  if (kind === 'press') {
    return indicator.animate?.(
      [
        { scale: '1 1' },
        { scale: toScale(0.93, 0.84), offset: 0.4 },
        { scale: '1 1' },
      ],
      { duration: PRESS_DURATION_MS, easing: 'ease-out' }
    );
  }

  return indicator.animate?.(
    [
      { scale: '1 1' },
      { scale: toScale(stretch, 0.76), offset: 0.35 },
      { scale: toScale(0.92, 1), offset: 0.75 },
      { scale: '1 1' },
    ],
    { duration: MOVE_DURATION_MS, easing: 'ease-in-out' }
  );
};
