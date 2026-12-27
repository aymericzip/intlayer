import {
  App_Dashboard_Experiments,
  Website_Doc_ABTesting_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { useMotionValue } from '~/motion';
import { IDEStage } from '../IDEStage';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import { ABTestingStudio } from '../studio/ABTestingStudio';
import { ABTestingComparison } from './ABTestingComparison';
import { AB_TESTING_FILES } from './abTestingFiles';
import { ABTestingQuestions } from './ABTestingQuestions';

/** A/B testing page: the IDE first, then the experiment in Studio. */
export const ABTestingStory: FC = () => {
  // The hero rests on the fifth step: a version wins
  const heroPosition = useMotionValue(4);
  const { title, description, screenAlt, steps, closingDescription } =
    useIntlayer('ab-testing-story');
  const { hero, finalCta } = useIntlayer('ab-testing-landing');

  const actions = (
    <>
      <ProductAction
        isPrimary
        to={App_Dashboard_Experiments}
        signal="studio_open_click"
        label={hero.dashboard.value}
      >
        {hero.dashboard}
      </ProductAction>
      <ProductAction
        to={Website_Doc_ABTesting_Path}
        signal="documentation_click"
        label={hero.documentation.value}
      >
        {hero.documentation}
      </ProductAction>
    </>
  );

  return (
    <div className="flex w-full flex-col">
      <StoryHero
        title={title}
        description={description}
        actions={actions}
        visual={
          <figure aria-label={screenAlt.value}>
            <ABTestingStudio position={heroPosition} />
          </figure>
        }
      />
      <PageFrame>
        <ProductStrip />
        <ProductStory
          renderStage={(position, isPinned) => (
            <IDEStage
              files={AB_TESTING_FILES}
              position={position}
              isPinned={isPinned}
            >
              <ABTestingStudio position={position} />
            </IDEStage>
          )}
          steps={steps.map((step) => ({
            key: step.key.value,
            title: step.title,
            description: step.description,
          }))}
        />
      </PageFrame>
      <div className="border-t border-neutral">
        <ABTestingComparison />
        <ABTestingQuestions />
        <ProductFinalCTA
          title={finalCta.title}
          description={closingDescription}
          actions={actions}
        />
      </div>
    </div>
  );
};
