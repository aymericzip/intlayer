import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import { clamp } from '../storyPosition';

type StoryRange = readonly [start: number, end: number];

/**
 * Counts up while the story goes through a range, and back down when the
 * reader scrolls up. Renders only when the count changes.
 *
 * @param position - Position of the story.
 * @param range - Positions of the first and last counts.
 * @param total - Last count.
 */
export const useStoryCount = (
  position: MotionValue<number>,
  [start, end]: StoryRange,
  total: number
): number => {
  const toCount = (value: number) =>
    Math.round(clamp((value - start) / (end - start)) * total);
  const [count, setCount] = useState(() => toCount(position.get()));

  useMotionValueEvent(position, 'change', (value) => setCount(toCount(value)));

  return count;
};

/**
 * Whether the story has reached a point.
 *
 * @param position - Position of the story.
 * @param threshold - Position to reach.
 */
export const useStoryReached = (
  position: MotionValue<number>,
  threshold: number
): boolean => {
  const [isReached, setIsReached] = useState(() => position.get() >= threshold);

  useMotionValueEvent(position, 'change', (value) =>
    setIsReached(value >= threshold)
  );

  return isReached;
};
