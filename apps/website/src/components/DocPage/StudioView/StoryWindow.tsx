import type { MotionValue } from 'framer-motion';
import type { FC } from 'react';
import { InlineStage } from '~/components/ProductStory/InlineStage';
import { ABTestingStudio } from '~/components/ProductStory/studio/ABTestingStudio';
import { CMSStudio } from '~/components/ProductStory/studio/CMSStudio';
import { FlagsStudio } from '~/components/ProductStory/studio/FlagsStudio';
import { TMSStudio } from '~/components/ProductStory/studio/TMSStudio';
import type { StoryPage } from './studioPages';

type StoryScene = {
  Studio: FC<{ position: MotionValue<number> }>;
  /** Step of the landing page played once on screen. */
  stepIndex: number;
};

const STORY_SCENES: Record<StoryPage, StoryScene> = {
  editor: { Studio: CMSStudio, stepIndex: 2 },
  translate: { Studio: TMSStudio, stepIndex: 1 },
  assistant: { Studio: CMSStudio, stepIndex: 6 },
  flags: { Studio: FlagsStudio, stepIndex: 3 },
  experiments: { Studio: ABTestingStudio, stepIndex: 4 },
};

type StoryWindowProps = { page: StoryPage };

/** Studio of a landing page, playing the scene of one of its steps. */
export const StoryWindow: FC<StoryWindowProps> = ({ page }) => {
  const { Studio, stepIndex } = STORY_SCENES[page];

  return (
    <InlineStage
      stepIndex={stepIndex}
      renderStage={(position) => <Studio position={position} />}
    />
  );
};
