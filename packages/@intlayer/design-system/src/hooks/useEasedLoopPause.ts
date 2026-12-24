import { useEffect, useRef } from 'react';

/** Time the loop takes to go from full speed to a stop, and back. */
const EASING_DURATION_MS = 1500;

/** A moving link is hard to aim at, with a pointer or with the keyboard. */
const shouldPause = (element: HTMLElement): boolean =>
  element.matches(':hover') || element.querySelector(':focus-visible') !== null;

/**
 * Slows an element's CSS loop animation down to a stop while it is hovered or
 * holds the keyboard focus, then speeds it back up.
 *
 * CSS can only pause an animation abruptly, so the playback rate of the CSS
 * animation is ramped instead. The element is marked with `data-eased-loop`,
 * for the stylesheet to drop its own `:hover` pause once the hook is active.
 *
 * @returns A ref to attach to the animated element.
 */
export const useEasedLoopPause = <ElementType extends HTMLElement>() => {
  const elementRef = useRef<ElementType>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element?.getAnimations) return;

    let frameId: number | null = null;
    let previousTime: number | null = null;

    const updateSpeed = (time: number) => {
      const targetRate = shouldPause(element) ? 0 : 1;
      const step = (time - (previousTime ?? time)) / EASING_DURATION_MS;
      let isSettled = true;

      for (const animation of element.getAnimations()) {
        const currentRate = animation.playbackRate;
        if (currentRate === targetRate) continue;

        const nextRate =
          targetRate > currentRate
            ? Math.min(targetRate, currentRate + step)
            : Math.max(targetRate, currentRate - step);

        animation.playbackRate = nextRate;
        if (nextRate !== targetRate) isSettled = false;
      }

      previousTime = isSettled ? null : time;
      frameId = isSettled ? null : requestAnimationFrame(updateSpeed);
    };

    const scheduleUpdate = () => {
      frameId ??= requestAnimationFrame(updateSpeed);
    };

    const abortController = new AbortController();
    const { signal } = abortController;

    for (const eventName of [
      'pointerenter',
      'pointerleave',
      'focusin',
      'focusout',
    ] as const) {
      element.addEventListener(eventName, scheduleUpdate, { signal });
    }

    element.dataset.easedLoop = '';
    scheduleUpdate();

    return () => {
      abortController.abort();
      if (frameId !== null) cancelAnimationFrame(frameId);
      delete element.dataset.easedLoop;
    };
  }, []);

  return elementRef;
};
