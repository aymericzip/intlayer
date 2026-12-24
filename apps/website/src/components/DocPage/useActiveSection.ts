import { useGetElementOrWindow } from '@intlayer/design-system/hooks';
import {
  observeScrollExtent,
  scheduleLayoutRead,
} from '@intlayer/design-system/utils';
import { type RefObject, useEffect, useState } from 'react';

type UseActiveSectionOptions = {
  contentElement: HTMLElement | null;
  /** All headings to track */
  headings: HTMLElement[];
  /** Map of parent headings to their children */
  headingMap: Map<HTMLElement, HTMLElement[]>;
  /** Optional ref to navigation element for click tracking */
  navRef?: RefObject<HTMLElement | null>;
  /** Offset from top of viewport to consider a heading active (default: 1/3 of viewport height) */
  scrollOffset?: number;
};

type UseActiveSectionReturn = {
  /** Currently active parent heading */
  activeParent: HTMLElement | null;
  /** Currently active child heading */
  activeChild: HTMLElement | null;
};

/**
 * Computes an element's vertical offset relative to its scroll container
 * using `offsetTop` rather than `getBoundingClientRect()`, avoiding forced reflows
 * from full matrix and viewport calculations.
 */
const getElementOffsetRelativeTo = (
  element: HTMLElement,
  container: HTMLElement
): number => {
  let top = 0;
  let current: HTMLElement | null = element;
  while (current && current !== container) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  if (current === container) {
    return top;
  }
  // Fallback if not in the offsetParent hierarchy
  return (
    element.getBoundingClientRect().top -
    container.getBoundingClientRect().top +
    container.scrollTop
  );
};

/**
 * Custom hook to detect and track the currently active section based on scroll position
 * @param options Configuration options for the hook
 * @returns Object containing active parent and child headings
 */
export const useActiveSection = ({
  contentElement,
  headings,
  headingMap,
  navRef,
  scrollOffset,
}: UseActiveSectionOptions): UseActiveSectionReturn => {
  const containerElement = useGetElementOrWindow(contentElement ?? undefined);
  const [activeParent, setActiveParent] = useState<HTMLElement | null>(null);
  const [activeChild, setActiveChild] = useState<HTMLElement | null>(null);

  useEffect(() => {
    /**
     * Offset of every tracked heading within the scroll container, measured
     * once per layout change instead of once per scroll frame: a long page
     * holds hundreds of headings, and `getBoundingClientRect()` on each of
     * them would recompute layout on every frame the user scrolls.
     */
    const headingOffsets = new Map<HTMLElement, number>();
    /** Height the offset is compared against, cached alongside the offsets. */
    let containerHeight = 0;
    let areOffsetsStale = true;

    const measureOffsets = () => {
      headingOffsets.clear();

      if (!contentElement) {
        const windowScroll = window.scrollY;
        for (const [parent, children] of headingMap) {
          for (const heading of [parent, ...children]) {
            headingOffsets.set(
              heading,
              heading.getBoundingClientRect().top + windowScroll
            );
          }
        }
        containerHeight = window.innerHeight;
        areOffsetsStale = false;
        return;
      }

      for (const [parent, children] of headingMap) {
        for (const heading of [parent, ...children]) {
          headingOffsets.set(
            heading,
            getElementOffsetRelativeTo(heading, contentElement)
          );
        }
      }

      containerHeight = contentElement.clientHeight;
      areOffsetsStale = false;
    };

    const getActiveSection = () => {
      if (areOffsetsStale) measureOffsets();

      const offset = scrollOffset ?? containerHeight / 3;
      const scrollPosition = contentElement?.scrollTop ?? window.scrollY;
      const threshold = scrollPosition + offset;

      const isAboveThreshold = (heading: HTMLElement) =>
        (headingOffsets.get(heading) ?? Number.POSITIVE_INFINITY) < threshold;

      // Find the last heading that is above the scroll position
      const newActiveParent = headings.findLast(isAboveThreshold) ?? null;

      const newActiveChild = newActiveParent
        ? ((headingMap.get(newActiveParent) ?? []).findLast(isAboveThreshold) ??
          null)
        : null;

      setActiveParent((previous) =>
        previous === newActiveParent ? previous : newActiveParent
      );
      setActiveChild((previous) =>
        previous === newActiveChild ? previous : newActiveChild
      );
    };

    let cancelScheduledRead: (() => void) | null = null;
    let cancelScheduledRefresh: (() => void) | null = null;

    const scheduleActiveSectionRead = () => {
      if (cancelScheduledRead) return;

      cancelScheduledRead = scheduleLayoutRead(() => {
        cancelScheduledRead = null;
        getActiveSection();
      });
    };

    /** Must run right after layout: it measures every heading. */
    const refreshOffsets = () => {
      areOffsetsStale = true;
      getActiveSection();
    };

    const scheduleOffsetsRefresh = () => {
      cancelScheduledRefresh ??= scheduleLayoutRead(() => {
        cancelScheduledRefresh = null;
        refreshOffsets();
      });
    };

    // Initial detection
    scheduleOffsetsRefresh();

    const navigationElement = navRef?.current;

    // Anything reflowing the content — a font swapping in, an image loading, a
    // code block collapsing — moves the headings. The refresh is shared by
    // every resize reported in the meantime.
    const stopObservingContent = contentElement
      ? observeScrollExtent(contentElement, scheduleOffsetsRefresh)
      : null;

    navigationElement?.addEventListener('click', scheduleActiveSectionRead);
    containerElement?.addEventListener('scroll', scheduleActiveSectionRead, {
      passive: true,
    });
    window.addEventListener('resize', scheduleOffsetsRefresh, {
      passive: true,
    });
    window.addEventListener('orientationchange', scheduleOffsetsRefresh);

    return () => {
      cancelScheduledRefresh?.();
      cancelScheduledRead?.();
      stopObservingContent?.();

      navigationElement?.removeEventListener(
        'click',
        scheduleActiveSectionRead
      );
      containerElement?.removeEventListener(
        'scroll',
        scheduleActiveSectionRead
      );
      window.removeEventListener('resize', scheduleOffsetsRefresh);
      window.removeEventListener('orientationchange', scheduleOffsetsRefresh);
    };
  }, [
    contentElement,
    containerElement,
    headings,
    headingMap,
    navRef,
    scrollOffset,
  ]);

  return {
    activeParent,
    activeChild,
  };
};
