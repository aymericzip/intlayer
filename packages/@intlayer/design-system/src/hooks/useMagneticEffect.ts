'use client';

import { type RefObject, useEffect, useRef } from 'react';

/** Distance around the element, in pixels, from which it is attracted. */
const ATTRACTION_RADIUS = 32;

/** Longest move of the element toward the pointer, in pixels. */
const MAX_OFFSET = 6;

/** Starts fast, so the element keeps up with a pointer that keeps moving. */
const ATTRACTION_EASING = 'cubic-bezier(0, 0, 0.2, 1)';

/** Overshoots, so the element springs back in place. */
const RELEASE_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

type MagneticEffectOptions = {
  isEnabled?: boolean;
};

/** Current `translate` of an element, including a transition in progress. */
const getTranslation = (element: HTMLElement): [x: number, y: number] => {
  const [x, y] = (getComputedStyle(element).translate ?? '')
    .split(' ')
    .map((length) => Number.parseFloat(length) || 0);

  return [x ?? 0, y ?? 0];
};

/**
 * Attracts an element toward the mouse when it comes close, and releases it
 * when it leaves. The element needs a CSS transition covering `translate`.
 * Does nothing with a touch pointer or with reduced motion.
 *
 * @returns The ref to attach to the element.
 */
export const useMagneticEffect = <TElement extends HTMLElement>({
  isEnabled = true,
}: MagneticEffectOptions = {}): RefObject<TElement | null> => {
  const elementRef = useRef<TElement>(null);

  useEffect(() => {
    const isMotionReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const element = elementRef.current;
    if (!element || !isEnabled || isMotionReduced) return;

    let isAttracted = false;

    const release = () => {
      if (!isAttracted) return;

      isAttracted = false;
      element.style.setProperty('transition-timing-function', RELEASE_EASING);
      element.style.setProperty('translate', '0px 0px');
    };

    const handlePointerMove = ({
      clientX,
      clientY,
      pointerType,
    }: PointerEvent) => {
      if (pointerType !== 'mouse') return;

      const { left, top, width, height } = element.getBoundingClientRect();
      const [translateX, translateY] = isAttracted
        ? getTranslation(element)
        : [0, 0];

      // Measured from the resting place, so the move does not feed itself
      const distanceX = clientX - (left - translateX + width / 2);
      const distanceY = clientY - (top - translateY + height / 2);
      const reachX = width / 2 + ATTRACTION_RADIUS;
      const reachY = height / 2 + ATTRACTION_RADIUS;

      if (
        width === 0 ||
        Math.abs(distanceX) > reachX ||
        Math.abs(distanceY) > reachY
      ) {
        release();
        return;
      }

      const offsetX = (distanceX / reachX) * MAX_OFFSET;
      const offsetY = (distanceY / reachY) * MAX_OFFSET;

      isAttracted = true;
      element.style.setProperty(
        'transition-timing-function',
        ATTRACTION_EASING
      );
      element.style.setProperty(
        'translate',
        `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`
      );
    };

    const root = document.documentElement;

    document.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    root.addEventListener('pointerleave', release);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      root.removeEventListener('pointerleave', release);
      release();
    };
  }, [isEnabled]);

  return elementRef;
};
