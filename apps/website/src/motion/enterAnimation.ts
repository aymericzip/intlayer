import type { CSSProperties } from 'react';
import { type Easing, getSpringTiming, toCSSEasing } from './easing';
import { resolveMotionStyle, type TargetStyle } from './motionStyle';
import { isReducedMotionPreferred } from './useReducedMotion';

export type Transition = {
  /** In seconds. */
  duration?: number;
  /** In seconds. The function is called when the animation starts. */
  delay?: number | ((element: HTMLElement) => number);
  /** @default 'easeInOut' */
  ease?: Easing;
  /** Moves like a spring, which sets the duration. */
  spring?: { stiffness: number; damping: number };
};

type Timing = { duration: number; easing: string };

/** Without a transition, movements are springs and the rest is a short fade. */
const DEFAULT_TIMING: Timing = {
  duration: 0.3,
  easing: toCSSEasing([0.25, 0.1, 0.35, 1]),
};
const DEFAULT_SPRING = { stiffness: 500, damping: 25 };

const getTiming = (property: string, transition: Transition): Timing => {
  const { duration, ease: easing = 'easeInOut', spring } = transition;

  if (spring) return getSpringTiming(spring);
  if (duration !== undefined) {
    return { duration, easing: toCSSEasing(easing) };
  }

  return property === 'transform'
    ? getSpringTiming(DEFAULT_SPRING)
    : DEFAULT_TIMING;
};

/**
 * Animates the inline style of an element to a target, from wherever it is.
 * With reduced motion, the fades stay and the movements are dropped.
 *
 * @returns A function stopping the animation where it is.
 */
export const animateStyle = (
  element: HTMLElement,
  target: TargetStyle,
  transition: Transition = {}
): (() => void) => {
  const { delay = 0 } = transition;
  const delaySeconds = typeof delay === 'function' ? delay(element) : delay;
  const isMotionReduced = isReducedMotionPreferred();

  const animations = Object.entries(
    resolveMotionStyle(target) satisfies CSSProperties
  ).flatMap(([property, value]) => {
    const complete = () => {
      Object.assign(element.style, { [property]: String(value) });
    };

    if (
      typeof element.animate !== 'function' ||
      (isMotionReduced && property === 'transform')
    ) {
      complete();
      return [];
    }

    const { duration, easing } = getTiming(property, transition);
    // Without a first keyframe, it starts from the current style
    const animation = element.animate(
      { [property]: value },
      {
        duration: duration * 1000,
        delay: delaySeconds * 1000,
        easing,
        fill: 'both',
      }
    );
    animation.onfinish = () => {
      complete();
      animation.cancel();
    };

    return [animation];
  });

  return () => {
    // `commitStyles` throws on an element which is not displayed
    const isDisplayed = element.getClientRects().length > 0;

    for (const animation of animations) {
      if (animation.playState === 'idle') continue;
      if (isDisplayed) animation.commitStyles();
      animation.cancel();
    }
  };
};
