import { scheduleFrameTask } from '@intlayer/design-system/utils';
import { type RefObject, useEffect } from 'react';
import { type MotionValue, useMotionValue } from '~/motion';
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
    // Distance from the top of the viewport to the text being read
    let readingOffset = 0;

    const update = () => {
      const next = getStoryPosition(centers, window.scrollY + readingOffset);
      position.set(isMotionReduced ? Math.round(next) : next);
    };

    const measure = () => {
      readingOffset = window.innerHeight * 0.5;
      centers = Array.from(
        story.querySelectorAll<HTMLElement>(STEP_SELECTOR),
        (step) => {
          const { top, height } = step.getBoundingClientRect();
          return top + window.scrollY + height / 2;
        }
      );
      update();
    };

    // Read with the other measures of the frame, before anything is written:
    // reading in the scroll event forces a layout of its own
    let cancelUpdate = () => {};
    let cancelMeasure = () => {};
    const scheduleUpdate = () => {
      cancelUpdate = scheduleFrameTask(update);
    };
    const scheduleMeasure = () => {
      cancelMeasure = scheduleFrameTask(measure);
    };

    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(document.body);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasure);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleMeasure);
      cancelUpdate();
      cancelMeasure();
    };
  }, [storyRef, isMotionReduced, position]);

  return position;
};
