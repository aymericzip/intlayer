import {
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import type { RefObject } from 'react';

/**
 * Draws a chart with the native scroll, from the moment it enters the screen
 * until its top reaches the middle of it.
 *
 * @returns 0 when nothing is drawn, 1 when the chart is complete.
 */
export const useDrawProgress = (
  chartRef: RefObject<HTMLElement | null>
): MotionValue<number> => {
  const isMotionReduced = useReducedMotion();
  const complete = useMotionValue(1);
  const { scrollYProgress } = useScroll({
    target: chartRef,
    offset: ['start 100%', 'start 65%'],
  });

  return isMotionReduced ? complete : scrollYProgress;
};
