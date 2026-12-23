import {
  Studio_Origin,
  Website_Doc_IntlayerStudio_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FAQSection } from '~/components/StudioLandingPage/FAQSection';
import { FeaturesSection } from '~/components/StudioLandingPage/FeaturesSection';
import { FinalCTASection } from '~/components/StudioLandingPage/FinalCTASection';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import { type StudioScene, StudioStage } from '../StudioStage';
import { StudioWindow } from '../StudioWindow';

/** Screen and framing of each step. */
const SCENES: readonly StudioScene[] = [
  { screen: 'hover' },
  { screen: 'selected' },
  { screen: 'live' },
  { screen: 'list' },
];

/** CMS page: a text picked and rewritten in the visual editor. */
export const CMSStory: FC = () => {
  const { title, description, screenAlt, steps } = useIntlayer('studio-story');
  const { primaryCta, secondaryCta } = useIntlayer('studio-landing-hero');

  return (
    <div className="flex w-full flex-col">
      <StoryHero
        title={title}
        description={description}
        actions={
          <>
            <ProductAction
              isPrimary
              to={Studio_Origin}
              label={primaryCta.value}
            >
              {primaryCta}
            </ProductAction>
            <ProductAction
              to={Website_Doc_IntlayerStudio_Path}
              label={secondaryCta.value}
            >
              {secondaryCta}
            </ProductAction>
          </>
        }
        visual={<StudioWindow name="selected" alt={screenAlt.value} />}
      />
      <div className="border-t border-neutral">
        <ProductStrip />
      </div>
      <ProductStory
        renderStage={(position) => (
          <StudioStage scenes={SCENES} position={position} />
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
