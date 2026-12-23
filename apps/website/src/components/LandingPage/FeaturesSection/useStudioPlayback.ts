import {
  type AnimationPlaybackControls,
  animate,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import {
  type FeatureSection,
  getPlayback,
  getStudioScene,
  SECONDS_PER_SCENE,
} from './studioPlayback';

type StudioPlayback = {
  /** Position in the story of Studio. */
  studioPosition: MotionValue<number>;
  /** Whether the scene is over and the visitor has not used Studio yet. */
  isWaiting: boolean;
  /** Leaves Studio as it is, for the visitor to use. */
  takeControl: () => void;
};

/**
 * Plays the scene of Studio by itself when its section is reached, whatever
 * the speed of the scroll. The visitor can stop it to take control.
 *
 * @param section - Section being read.
 * @param isInView - Waits for Studio to be on screen before playing.
 */
export const useStudioPlayback = (
  section: FeatureSection,
  isInView: boolean
): StudioPlayback => {
  const isMotionReduced = useReducedMotion() ?? false;
  const studioPosition = useMotionValue(0);
  const controlsRef = useRef<AnimationPlaybackControls>(undefined);
  const [isWaiting, setIsWaiting] = useState(false);
  const scene = getStudioScene(section);

  useEffect(() => {
    if (!isInView) return;

    const { start, isPlayed } = getPlayback(studioPosition.get(), scene);

    if (isPlayed) studioPosition.set(start);

    const controls = animate(studioPosition, scene, {
      duration:
        isPlayed && !isMotionReduced ? (scene - start) * SECONDS_PER_SCENE : 0,
      ease: 'linear',
      onComplete: () => setIsWaiting(true),
    });
    controlsRef.current = controls;

    return () => {
      controls.stop();
      setIsWaiting(false);
    };
  }, [scene, isInView, isMotionReduced, studioPosition]);

  const takeControl = () => {
    controlsRef.current?.stop();
    setIsWaiting(false);
  };

  return { studioPosition, isWaiting, takeControl };
};
