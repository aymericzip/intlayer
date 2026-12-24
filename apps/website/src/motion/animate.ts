import { type Easing, ease } from './easing';
import type { MotionValue } from './motionValue';

type AnimateOptions = {
  /** In seconds. 0 goes to the end at once. */
  duration: number;
  /** @default 'easeInOut' */
  ease?: Easing;
  onUpdate?: (value: number) => void;
  onComplete?: () => void;
};

export type AnimationControls = {
  /** Stops where the animation is, without completing it. */
  stop: () => void;
};

/**
 * Animates a number, or a motion value from where it is. The clock starts on
 * the first frame, so a busy main thread does not shorten the animation.
 *
 * @example
 * const animation = animate(0, 100, { duration: 0.5, onUpdate: showNumber });
 * animation.stop();
 */
export const animate = (
  source: number | MotionValue<number>,
  target: number,
  { duration, ease: easing = 'easeInOut', onUpdate, onComplete }: AnimateOptions
): AnimationControls => {
  const start = typeof source === 'number' ? source : source.get();
  let frameRequestId: number | undefined;
  let startTime: number | undefined;

  const update = (value: number) => {
    if (typeof source !== 'number') source.set(value);
    onUpdate?.(value);
  };

  const runFrame = (time: number) => {
    startTime ??= time;
    const progress = Math.min(1, (time - startTime) / (duration * 1000));

    if (progress < 1) frameRequestId = requestAnimationFrame(runFrame);

    update(
      progress === 1
        ? target
        : start + (target - start) * ease(progress, easing)
    );

    if (progress === 1) onComplete?.();
  };

  if (duration > 0) {
    frameRequestId = requestAnimationFrame(runFrame);
  } else {
    update(target);
    onComplete?.();
  }

  return {
    stop: () => {
      if (frameRequestId !== undefined) cancelAnimationFrame(frameRequestId);
    },
  };
};
