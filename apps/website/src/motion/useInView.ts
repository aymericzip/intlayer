import { type RefObject, useEffect, useState } from 'react';

export type ViewportOptions = {
  /** Stays in view once it has been seen. */
  once?: boolean;
  /** Margin around the screen, as a CSS `margin` in pixels. */
  margin?: string;
  /** Visible part of the element required, from 0 to 1. */
  amount?: number;
};

/** Follows the visibility of an element. Returns the function to stop. */
export const observeInView = (
  element: Element,
  onChange: (isInView: boolean) => void,
  { once = false, margin, amount = 0 }: ViewportOptions
): (() => void) => {
  let isInView = false;

  const observer = new IntersectionObserver(
    (entries) => {
      const isIntersecting = entries[entries.length - 1].isIntersecting;
      if (isIntersecting === isInView) return;

      isInView = isIntersecting;
      if (isInView && once) observer.disconnect();
      onChange(isInView);
    },
    { rootMargin: margin, threshold: amount }
  );
  observer.observe(element);

  return () => observer.disconnect();
};

/** Whether an element is on screen. False on the server. */
export const useInView = (
  elementRef: RefObject<Element | null>,
  { once, margin, amount }: ViewportOptions = {}
): boolean => {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!elementRef.current) return;

    return observeInView(elementRef.current, setIsInView, {
      once,
      margin,
      amount,
    });
  }, [elementRef, once, margin, amount]);

  return isInView;
};
