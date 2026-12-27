import {
  App_Dashboard_Projects,
  App_Pricing,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FinalCTASection } from '~/components/TMSLandingPage/FinalCTASection';
import { useMotionValue } from '~/motion';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import { TMSStudio } from '../studio/TMSStudio';
import { TMSComparison } from './TMSComparison';
import { TMSQuestions } from './TMSQuestions';

/** TMS page: the translation grid, the visual editor, then the assistant of Studio. */
export const TMSStory: FC = () => {
  // The hero rests on the second step: every language filled
  const filledPosition = useMotionValue(1);
  const { title, description, screenAlt, steps } = useIntlayer('tms-story');
  const { primaryCta, secondaryCta } = useIntlayer('hero-section-tms');

  return (
    <div className="flex w-full flex-col">
      <StoryHero
        title={title}
        description={description}
        actions={
          <>
            <ProductAction
              to={App_Pricing}
              signal="pricing_click"
              label={secondaryCta.value}
            >
              {secondaryCta}
            </ProductAction>
            <ProductAction
              isPrimary
              to={App_Dashboard_Projects}
              signal="studio_open_click"
              label={primaryCta.value}
            >
              {primaryCta}
            </ProductAction>
          </>
        }
        visual={
          <figure aria-label={screenAlt.value}>
            <TMSStudio position={filledPosition} />
          </figure>
        }
      />
      <PageFrame>
        <ProductStrip />
        <ProductStory
          renderStage={(position) => <TMSStudio position={position} />}
          steps={steps.map((step) => ({
            key: step.key.value,
            title: step.title,
            description: step.description,
          }))}
        />
      </PageFrame>
      <div className="border-t border-neutral">
        <TMSComparison />
        <TMSQuestions />
        <FinalCTASection />
      </div>
    </div>
  );
};
