import {
  type MotionValue,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { type FC, useState } from 'react';
import { ABTestingStudio } from './ABTestingStudio';
import { CMSStudio } from './CMSStudio';
import { FlagsStudio } from './FlagsStudio';
import { TMSStudio } from './TMSStudio';

type TourStop = {
  Studio: FC<{ position: MotionValue<number> }>;
  /** Part of the story of the product played on arrival. */
  scene: readonly [start: number, end: number];
};

/** Products shown one after the other, in the order of the steps. */
const TOUR_STOPS: readonly TourStop[] = [
  { Studio: CMSStudio, scene: [1, 2] },
  { Studio: TMSStudio, scene: [0, 1] },
  { Studio: FlagsStudio, scene: [3.4, 4] },
  { Studio: ABTestingStudio, scene: [3.5, 4] },
];

type StudioTourSceneProps = TourStop & {
  step: number;
  position: MotionValue<number>;
};

const StudioTourScene: FC<StudioTourSceneProps> = ({
  Studio,
  scene,
  step,
  position,
}) => {
  const scenePosition = useTransform(position, [step - 0.5, step], [...scene]);

  return <Studio position={scenePosition} />;
};

type StudioTourProps = { position: MotionValue<number> };

/** One Studio window going from product to product along the scroll. */
export const StudioTour: FC<StudioTourProps> = ({ position }) => {
  const [step, setStep] = useState(() => Math.round(position.get()));

  useMotionValueEvent(position, 'change', (value) =>
    setStep(Math.round(value))
  );

  return (
    <StudioTourScene
      key={step}
      step={step}
      position={position}
      {...TOUR_STOPS[step]}
    />
  );
};
