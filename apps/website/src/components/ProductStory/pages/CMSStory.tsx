import {
  Studio_Origin,
  Website_Doc_IntlayerStudio_Path,
} from '@intlayer/design-system/routes';
import { useMotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FinalCTASection } from '~/components/StudioLandingPage/FinalCTASection';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import { CMSStudio } from '../studio/CMSStudio';
import { CMSComparison } from './CMSComparison';
import { CMSQuestions } from './CMSQuestions';

/** CMS page: a content found, rewritten, translated, then published in Studio. */
export const CMSStory: FC = () => {
  // The hero rests on the third step: a text rewritten beside its page
  const rewrittenPosition = useMotionValue(2);
  const { title, description, screenAlt, steps } = useIntlayer('cms-story');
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
        visual={
          <figure aria-label={screenAlt.value}>
            <CMSStudio position={rewrittenPosition} />
          </figure>
        }
      />
      <div className="border-t border-neutral">
        <ProductStrip />
      </div>
      <ProductStory
        renderStage={(position) => <CMSStudio position={position} />}
        steps={steps.map((step) => ({
          key: step.key.value,
          title: step.title,
          description: step.description,
        }))}
      />
      <div className="border-t border-neutral">
        <div className="mx-auto w-full max-w-325">
          <CMSComparison />
          <CMSQuestions />
          <FinalCTASection />
        </div>
      </div>
    </div>
  );
};
