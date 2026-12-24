import type { MouseEvent } from 'react';
import { animate, type BezierPoints } from '~/motion';

/** Slow at both ends, so that the eye can follow the page. */
const EASE_IN_OUT: BezierPoints = [0.65, 0, 0.35, 1];

/** Seconds spent holding the section in place once it is reached. */
const SETTLE_DURATION = 0.8;

const USER_INTENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** Duration of the scroll, in seconds: longer from further away. */
export const getScrollDuration = (distance: number): number =>
  Math.min(1.6, 0.7 + Math.abs(distance) / 5000);

/** Scroll position that puts the element under its `scroll-margin-top`. */
const getScrollTarget = (element: HTMLElement): number => {
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop);
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  const target =
    element.getBoundingClientRect().top + window.scrollY - (margin || 0);

  return Math.min(Math.max(0, target), maximum);
};

/**
 * Scrolls to a section with an animation. The sections on the way load while
 * they are crossed and move the target, so it is measured on every frame. Any
 * gesture of the visitor stops the animation.
 */
export const scrollToSection = (element: HTMLElement): void => {
  const start = window.scrollY;
  const listeners = new AbortController();

  const animation = animate(0, 1, {
    duration: getScrollDuration(getScrollTarget(element) - start),
    ease: EASE_IN_OUT,
    onUpdate: (progress) =>
      window.scrollTo({
        top: start + (getScrollTarget(element) - start) * progress,
        behavior: 'instant',
      }),
    onComplete: () => {
      settling = animate(0, 1, {
        duration: SETTLE_DURATION,
        onUpdate: () =>
          window.scrollTo({
            top: getScrollTarget(element),
            behavior: 'instant',
          }),
        onComplete: () => listeners.abort(),
      });
    },
  });
  let settling: typeof animation | undefined;

  const stop = () => {
    animation.stop();
    settling?.stop();
    listeners.abort();
  };

  for (const intent of USER_INTENTS) {
    window.addEventListener(intent, stop, {
      passive: true,
      signal: listeners.signal,
    });
  }
};

/**
 * Click handler of the `#section` links. A modified click, reduced motion or
 * an unknown section keep the behaviour of the browser.
 */
export const handleSectionLinkClick = (
  event: MouseEvent<HTMLAnchorElement>
): void => {
  const id = decodeURIComponent(event.currentTarget.hash.slice(1));
  const element = document.getElementById(id);

  if (
    !element ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  event.preventDefault();
  scrollToSection(element);
};
