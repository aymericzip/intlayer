import { useInView, useReducedMotion } from 'framer-motion';
import { type RefObject, useEffect, useState } from 'react';

type PlaybackOptions = {
  /** Element that starts the playback when it scrolls into view. */
  elementRef: RefObject<HTMLElement | null>;
  stepCount: number;
  /** Duration of a step, in milliseconds. */
  stepDuration: number;
  /** Plays again from the start when it changes. */
  playbackKey: string;
};

/**
 * Reveals steps one after the other, once the element is in view. Every step
 * is shown before hydration and when motion is reduced.
 *
 * @returns The number of steps shown, and a function to play again.
 */
export const usePlayback = ({
  elementRef,
  stepCount,
  stepDuration,
  playbackKey,
}: PlaybackOptions) => {
  const isMotionReduced = useReducedMotion();
  const isInView = useInView(elementRef, { once: true, amount: 0.3 });
  const [replayCount, setReplayCount] = useState(0);
  const [step, setStep] = useState(stepCount);

  useEffect(() => {
    if (isMotionReduced) {
      setStep(stepCount);
      return;
    }

    setStep(0);
    if (!isInView) return;

    let currentStep = 0;
    const interval = window.setInterval(() => {
      currentStep += 1;
      setStep(currentStep);
      if (currentStep >= stepCount) window.clearInterval(interval);
    }, stepDuration);

    return () => window.clearInterval(interval);
  }, [
    isInView,
    isMotionReduced,
    stepCount,
    stepDuration,
    playbackKey,
    replayCount,
  ]);

  return {
    step,
    replay: () => setReplayCount((count) => count + 1),
  };
};
