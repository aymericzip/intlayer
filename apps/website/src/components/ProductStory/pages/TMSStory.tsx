import {
  App_Dashboard_Projects,
  App_Pricing,
} from '@intlayer/design-system/routes';
import { useMotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FinalCTASection } from '~/components/TMSLandingPage/FinalCTASection';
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
              isPrimary
              to={App_Dashboard_Projects}
              label={primaryCta.value}
            >
              {primaryCta}
            </ProductAction>
            <ProductAction to={App_Pricing} label={secondaryCta.value}>
              {secondaryCta}
            </ProductAction>
          </>
        }
        visual={
          <figure aria-label={screenAlt.value}>
            <TMSStudio position={filledPosition} />
          </figure>
        }
      />
      <div className="border-t border-neutral">
        <ProductStrip />
      </div>
      <ProductStory
        renderStage={(position) => <TMSStudio position={position} />}
        steps={steps.map((step) => ({
          key: step.key.value,
          title: step.title,
          description: step.description,
        }))}
      />
      <div className="border-t border-neutral">
        <div className="mx-auto w-full max-w-325">
          <TMSComparison />
          <TMSQuestions />
          <FinalCTASection />
        </div>
      </div>
    </div>
  );
};
