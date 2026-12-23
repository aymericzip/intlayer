import {
  App_Dashboard_Flags,
  Website_Doc_FeatureFlags_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FEATURE_FLAGS_STEP_CODE } from '~/components/FeatureFlagsLandingPage/codeExamples';
import { FAQSection } from '~/components/FeatureFlagsLandingPage/FAQSection';
import { FeaturesSection } from '~/components/FeatureFlagsLandingPage/FeaturesSection';
import { FinalCTASection } from '~/components/FeatureFlagsLandingPage/FinalCTASection';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import type { StoryFile } from '../StoryIDE';
import { type StudioScene, StudioStage } from '../StudioStage';
import { StudioWindow } from '../StudioWindow';

/** Screen and framing of each step. */
const SCENES: readonly StudioScene[] = [
  { screen: 'flags-off' },
  { screen: 'flags-off' },
  { screen: 'flags-off', focus: { x: 0.585, y: 0.41, zoom: 1.22 } },
  { screen: 'flags-on', focus: { x: 0.479, y: 0.46, zoom: 1.7 } },
];

const FILES: readonly StoryFile[] = [
  {
    path: 'intlayer.config.ts',
    lang: 'typescript',
    code: FEATURE_FLAGS_STEP_CODE.declare.code,
  },
  {
    path: 'src/Checkout.tsx',
    lang: 'tsx',
    code: FEATURE_FLAGS_STEP_CODE.read.code,
  },
];

/** Feature flags page: the IDE first, then the flags in Studio. */
export const FeatureFlagsStory: FC = () => {
  const { title, description, screenAlt, steps } = useIntlayer(
    'feature-flags-story'
  );
  const { hero } = useIntlayer('feature-flags-landing');

  return (
    <div className="flex w-full flex-col">
      <StoryHero
        title={title}
        description={description}
        actions={
          <>
            <ProductAction
              isPrimary
              to={Website_Doc_FeatureFlags_Path}
              label={hero.documentation.value}
            >
              {hero.documentation}
            </ProductAction>
            <ProductAction
              to={App_Dashboard_Flags}
              label={hero.dashboard.value}
            >
              {hero.dashboard}
            </ProductAction>
          </>
        }
        visual={<StudioWindow name="flags-on" alt={screenAlt.value} />}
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
