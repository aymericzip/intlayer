import { useEffect, useRef, useState } from 'react';
import { useClientValue } from './useClientValue';

/**
 * Tracks whether an element has come close enough to the viewport to be worth
 * loading.
 *
 * `loading="lazy"` is not enough for embeds inside tabs or carousels: the
 * browser only defers frames that are far down the page, so a frame parked
 * off-screen by a transform — an inactive tab panel — still loads immediately.
 * A live-app embed costs upwards of a megabyte and seconds of main thread,
 * which is the whole page's performance budget spent on something nobody is
 * looking at.
 *
 * @param rootMargin - Distance to the viewport from which the element counts.
 * @returns A ref to attach to the placeholder, and whether it became visible.
 */
export const useHasBecomeVisible = <ElementType extends HTMLElement>(
  rootMargin = '200px'
) => {
  const elementRef = useRef<ElementType>(null);
  const [hasIntersected, setHasIntersected] = useState(false);
  // Without the observer, the element is loaded right away
  const isObserverSupported = useClientValue(
    () => typeof IntersectionObserver !== 'undefined',
    true
  );
  const hasBecomeVisible = hasIntersected || !isObserverSupported;

  useEffect(() => {
    const element = elementRef.current;
    if (!element || hasBecomeVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasIntersected(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [hasBecomeVisible, rootMargin]);

  return { elementRef, hasBecomeVisible };
};
