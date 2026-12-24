import { scheduleLayoutRead } from '@intlayer/design-system/utils';
import { type RefObject, useEffect, useRef } from 'react';

/** Attribute carried by the navigation link of the displayed page. */
export const ACTIVE_NAV_ITEM_ATTRIBUTE = 'data-active-nav-item';

/** Distance kept from the edges, which the header blur and the fade cover. */
const EDGE_MARGIN = 64;

type VerticalBounds = Pick<DOMRect, 'top' | 'bottom' | 'height'>;

/**
 * Computes how far a container must scroll to center an item.
 *
 * @param container - Bounds of the scrollable container.
 * @param item - Bounds of the item to reveal.
 * @returns The scroll offset, or `0` when the item is already readable.
 */
export const getRevealOffset = (
  container: VerticalBounds,
  item: VerticalBounds
): number => {
  const isVisible =
    item.top >= container.top + EDGE_MARGIN &&
    item.bottom <= container.bottom - EDGE_MARGIN;

  if (isVisible) return 0;

  return item.top + item.height / 2 - (container.top + container.height / 2);
};

/** Waits for the accordions being opened or closed to reach their height. */
const waitForAccordions = async (container: HTMLElement): Promise<void> => {
  const accordionTransitions = container
    .getAnimations({ subtree: true })
    .filter(
      (animation) =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === 'grid-template-rows'
    );

  await Promise.allSettled(
    accordionTransitions.map((transition) => transition.finished)
  );
};

/**
 * Scrolls a navigation to the link of the displayed page, on load and each
 * time the page changes. Only the navigation scrolls, never the page.
 *
 * Call it after `useScrollPositionPersistence`: layout reads run in order,
 * so the position is restored first and kept when the link is already visible.
 *
 * @param containerRef - Scrollable navigation element.
 * @param activePath - Path identifying the displayed page.
 */
export const useRevealActiveNavItem = (
  containerRef: RefObject<HTMLElement | null>,
  activePath: string
): void => {
  const isFirstReveal = useRef(true);

  useEffect(() => {
    let isCancelled = false;

    const revealActiveItem = async () => {
      const container = containerRef.current;
      if (!container) return;

      await waitForAccordions(container);
      if (isCancelled) return;

      const activeItem = container.querySelector(
        `[${ACTIVE_NAV_ITEM_ATTRIBUTE}]`
      );
      if (!activeItem) return;

      const isInstant =
        isFirstReveal.current ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      isFirstReveal.current = false;

      const top = getRevealOffset(
        container.getBoundingClientRect(),
        activeItem.getBoundingClientRect()
      );
      if (top === 0) return;

      container.scrollBy({ top, behavior: isInstant ? 'instant' : 'smooth' });
    };

    const cancelReveal = scheduleLayoutRead(() => void revealActiveItem());

    return () => {
      isCancelled = true;
      cancelReveal();
    };
  }, [containerRef, activePath]);
};
