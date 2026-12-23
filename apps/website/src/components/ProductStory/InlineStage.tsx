import {
  animate,
  type MotionValue,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { type FC, type ReactNode, useEffect, useRef } from 'react';
import { WindowSkeleton } from '~/components/Skeleton/Skeleton';
import { getStepStart } from './storyPosition';

/** Time taken to play the scene of a step, in seconds. */
const SCENE_DURATION = 2.5;

type InlineStageProps = {
  stepIndex: number;
  renderStage: (position: MotionValue<number>) => ReactNode;
};

/**
 * Visual of a single step, scrolling with its text. It is mounted when it gets
 * close, then plays its scene by itself once it is on screen.
 */
export const InlineStage: FC<InlineStageProps> = ({
  stepIndex,
  renderStage,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion() ?? false;
  const isNear = useInView(containerRef, { once: true, margin: '400px 0px' });
  const isVisible = useInView(containerRef, { once: true, amount: 0.5 });
  const position = useMotionValue(getStepStart(stepIndex));

  useEffect(() => {
    if (!isVisible) return;

    const controls = animate(position, stepIndex, {
      duration: isMotionReduced ? 0 : SCENE_DURATION,
      ease: 'linear',
    });

    return () => controls.stop();
  }, [isVisible, isMotionReduced, position, stepIndex]);

  return (
    <div ref={containerRef} className="size-full">
      {isNear ? renderStage(position) : <WindowSkeleton className="h-full" />}
    </div>
  );
};
