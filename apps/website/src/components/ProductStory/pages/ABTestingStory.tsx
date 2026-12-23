import {
  App_Dashboard_Analytics,
  Website_Doc_Analytics_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AB_TESTING_STEP_CODE } from '~/components/ABTestingLandingPage/codeExamples';
import { FAQSection } from '~/components/ABTestingLandingPage/FAQSection';
import { FeaturesSection } from '~/components/ABTestingLandingPage/FeaturesSection';
import { FinalCTASection } from '~/components/ABTestingLandingPage/FinalCTASection';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import type { StoryFile } from '../StoryIDE';
import { type StudioScene, StudioStage } from '../StudioStage';
import { StudioWindow } from '../StudioWindow';

/** Screen and framing of each step. */
const SCENES: readonly StudioScene[] = [
  { screen: 'experiments' },
  { screen: 'experiments' },
  { screen: 'experiments' },
  { screen: 'results', focus: { x: 0.477, y: 0.49, zoom: 1.7 } },
  { screen: 'results', focus: { x: 0.585, y: 0.55, zoom: 1.22 } },
];

const FILES: readonly StoryFile[] = [
  {
    path: 'src/hero-banner.black-friday.content.ts',
    lang: 'typescript',
    code: AB_TESTING_STEP_CODE.declare.code,
  },
  {
    path: 'intlayer.config.ts',
    lang: 'typescript',
    code: AB_TESTING_STEP_CODE.assign.code,
  },
  {
    path: 'src/CTAButton.tsx',
    lang: 'tsx',
    code: AB_TESTING_STEP_CODE.track.code,
  },
];

/** A/B testing page: the IDE first, then the results in Studio. */
export const ABTestingStory: FC = () => {
  const { title, description, screenAlt, steps } =
    useIntlayer('ab-testing-story');
  const { hero } = useIntlayer('ab-testing-landing');

  return (
    <div className="flex w-full flex-col">
      <StoryHero
        title={title}
        description={description}
        actions={
          <>
            <ProductAction
              isPrimary
              to={Website_Doc_Analytics_Path}
              label={hero.documentation.value}
            >
              {hero.documentation}
            </ProductAction>
            <ProductAction
              to={App_Dashboard_Analytics}
              label={hero.dashboard.value}
            >
              {hero.dashboard}
            </ProductAction>
          </>
        }
        visual={<StudioWindow name="results" alt={screenAlt.value} />}
      />
      <div className="border-t border-neutral">
        <ProductStrip />
      </div>
      <ProductStory
        renderStage={(position) => (
          <StudioStage scenes={SCENES} position={position} files={FILES} />
        )}
        steps={steps.map((step) => ({
          key: step.key.value,
          title: step.title,
          description: step.description,
        }))}
      />
      <div className="border-t border-neutral">
        <div className="mx-auto w-full max-w-325">
          <FeaturesSection />
          <FAQSection />
          <FinalCTASection />
        </div>
      </div>
    </div>
  );
};
