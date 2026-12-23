import { type MotionValue, useMotionValue } from 'framer-motion';
import { type RefObject, useEffect } from 'react';
import { getStoryPosition } from './storyPosition';

/** Selector of the sections that drive a story. */
const STEP_SELECTOR = '[data-story-step]';

/**
 * Follows the native scroll through the steps of a story.
 *
 * @param storyRef - Element holding the `[data-story-step]` sections.
 * @param isMotionReduced - Jumps from step to step instead of gliding.
 * @returns A motion value resting on whole numbers, one per step.
 */
export const useStoryPosition = (
  storyRef: RefObject<HTMLElement | null>,
  isMotionReduced: boolean
): MotionValue<number> => {
  const position = useMotionValue(0);

  useEffect(() => {
    const story = storyRef.current;
    if (!story) return;

    let centers: number[] = [];
    let readingLine = 0.5;

    const update = () => {
      const next = getStoryPosition(
        centers,
        window.scrollY + window.innerHeight * readingLine
      );
      position.set(isMotionReduced ? Math.round(next) : next);
    };

    const measure = () => {
      // Phones read below the pinned screen
      readingLine = window.matchMedia('(min-width: 1024px)').matches
        ? 0.5
        : 0.7;
      centers = Array.from(
        story.querySelectorAll<HTMLElement>(STEP_SELECTOR),
        (step) => {
          const { top, height } = step.getBoundingClientRect();
          return top + window.scrollY + height / 2;
        }
      );
      update();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [storyRef, isMotionReduced, position]);

  return position;
};
