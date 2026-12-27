import {
  Studio_Origin,
  Website_Doc_IntlayerStudio_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FinalCTASection } from '~/components/StudioLandingPage/FinalCTASection';
import { useMotionValue } from '~/motion';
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
              to={Website_Doc_IntlayerStudio_Path}
              signal="documentation_click"
              label={secondaryCta.value}
            >
              {secondaryCta}
            </ProductAction>
            <ProductAction
              isPrimary
              to={Studio_Origin}
              signal="studio_open_click"
              label={primaryCta.value}
            >
              {primaryCta}
            </ProductAction>
          </>
        }
        visual={
          <figure aria-label={screenAlt.value}>
            <CMSStudio position={rewrittenPosition} />
          </figure>
        }
      />
      <PageFrame>
        <ProductStrip />
        <ProductStory
          renderStage={(position) => <CMSStudio position={position} />}
          steps={steps.map((step) => ({
            key: step.key.value,
            title: step.title,
            description: step.description,
          }))}
        />
      </PageFrame>
      <div className="border-t border-neutral">
        <CMSComparison />
        <CMSQuestions />
        <FinalCTASection />
      </div>
    </div>
  );
};
