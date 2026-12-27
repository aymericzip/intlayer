import {
  App_Dashboard_Flags,
  Website_Doc_FeatureFlags_Path,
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
import { FlagsStudio } from '../studio/FlagsStudio';
import { FeatureFlagsComparison } from './FeatureFlagsComparison';
import { FEATURE_FLAGS_FILES } from './featureFlagsFiles';
import { FeatureFlagsQuestions } from './FeatureFlagsQuestions';

/** Feature flags page: the IDE first, then the flags in Studio. */
export const FeatureFlagsStory: FC = () => {
  // The hero rests on the fifth step: the flag is on
  const heroPosition = useMotionValue(4);
  const { title, description, screenAlt, steps, closingDescription } =
    useIntlayer('feature-flags-story');
  const { hero, finalCta } = useIntlayer('feature-flags-landing');

  const actions = (
    <>
      <ProductAction
        to={Website_Doc_FeatureFlags_Path}
        signal="documentation_click"
        label={hero.documentation.value}
      >
        {hero.documentation}
      </ProductAction>
      <ProductAction
        isPrimary
        to={App_Dashboard_Flags}
        signal="studio_open_click"
        label={hero.dashboard.value}
      >
        {hero.dashboard}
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
            <FlagsStudio position={heroPosition} />
          </figure>
        }
      />
      <PageFrame>
        <ProductStrip />
        <ProductStory
          renderStage={(position, isPinned) => (
            <IDEStage
              files={FEATURE_FLAGS_FILES}
              position={position}
              isPinned={isPinned}
            >
              <FlagsStudio position={position} />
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
        <FeatureFlagsComparison />
        <FeatureFlagsQuestions />
        <ProductFinalCTA
          title={finalCta.title}
          description={closingDescription}
          actions={actions}
        />
      </div>
    </div>
  );
};
