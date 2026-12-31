import { SORTABLE_ATTRIBUTES } from '@intlayer/design-system/hooks';
import { type RefObject, useLayoutEffect, useRef } from 'react';

/** Marks the element that slides when its parent, the list item, moves. */
export const REORDER_ATTRIBUTE = 'data-reorder-content';

const ANIMATION_OPTIONS: KeyframeAnimationOptions = {
  duration: 250,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  // Added to a running slide, so a second move does not make the item jump
  composite: 'add',
};

/**
 * Slides the items of a list from their previous position when they move.
 * Moves made with `useSortable` are left out, as it already animates them.
 *
 * @returns The ref to attach to an ancestor of the items.
 */
export const useReorderAnimation = <
  TElement extends HTMLElement,
>(): RefObject<TElement | null> => {
  const containerRef = useRef<TElement>(null);
  const previousOffsets = useRef(new WeakMap<HTMLElement, number>());

  // Runs on every commit, as any of them can move an item
  useLayoutEffect(() => {
    const isMotionReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const elements =
      containerRef.current?.querySelectorAll<HTMLElement>(
        `[${REORDER_ATTRIBUTE}]`
      ) ?? [];

    for (const element of elements) {
      // Unlike a bounding box, it ignores the scroll and the running slides
      const offset = element.parentElement?.offsetTop ?? 0;
      const distance =
        (previousOffsets.current.get(element) ?? offset) - offset;

      previousOffsets.current.set(element, offset);

      if (
        distance !== 0 &&
        !isMotionReduced &&
        !element.closest(`[${SORTABLE_ATTRIBUTES.sorting}]`)
      ) {
        element.animate?.(
          [
            { transform: `translateY(${distance}px)` },
            { transform: 'translateY(0)' },
          ],
          ANIMATION_OPTIONS
        );
      }
    }
  });

  return containerRef;
};
