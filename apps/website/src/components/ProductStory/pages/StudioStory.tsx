import { ArrowRight } from '@intlayer/design-system/icons';
import {
  Studio_Origin,
  Website_ABTesting_Path,
  Website_Analytics_Path,
  Website_CMS_Path,
  Website_Database_Path,
  Website_Doc_IntlayerStudio_Path,
  Website_Doc_MCP_Path,
  Website_FeatureFlags_Path,
  Website_Markdown_Path,
  Website_Scanner_Path,
  Website_TMS_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { ProductSection } from '~/components/ProductLanding/layout';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FinalCTASection } from '~/components/StudioLandingPage/FinalCTASection';
import { useMotionValue } from '~/motion';
import { ProductStory } from '../ProductStory';
import { StoryHero } from '../StoryHero';
import { CMSStudio } from '../studio/CMSStudio';
import { StudioTour } from '../studio/StudioTour';

/** Page of each product, by key of the content. */
const PRODUCT_PATHS: Record<string, string> = {
  cms: Website_CMS_Path,
  tms: Website_TMS_Path,
  flags: Website_FeatureFlags_Path,
  experiments: Website_ABTesting_Path,
  analytics: Website_Analytics_Path,
  database: Website_Database_Path,
  markdown: Website_Markdown_Path,
  assistant: Website_Doc_MCP_Path,
  live: '/doc/concept/live-sync',
  scanner: Website_Scanner_Path,
};

/** Studio page: everything it does, each product linking to its own page. */
export const StudioStory: FC = () => {
  // The hero rests on a text rewritten beside its page
  const heroPosition = useMotionValue(2);
  const { title, description, screenAlt, steps, moreTitle, moreProducts } =
    useIntlayer('studio-overview');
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
              signal="studio_open_click"
              label={primaryCta.value}
            >
              {primaryCta}
            </ProductAction>
            <ProductAction
              to={Website_Doc_IntlayerStudio_Path}
              signal="documentation_click"
              label={secondaryCta.value}
            >
              {secondaryCta}
            </ProductAction>
          </>
        }
        visual={
          <figure aria-label={screenAlt.value}>
            <CMSStudio position={heroPosition} />
          </figure>
        }
      />
      <PageFrame>
        <ProductStrip />
        <ProductStory
          renderStage={(position) => <StudioTour position={position} />}
          steps={steps.map((step) => ({
            key: step.key.value,
            title: step.title,
            description: step.description,
            action: (
              <ProductAction
                to={PRODUCT_PATHS[step.key.value]}
                signal="product_page_click"
                label={step.link.value}
                className="w-fit"
              >
                {step.link}
              </ProductAction>
            ),
          }))}
        />
        <div className="border-t border-neutral">
          <ProductSection>
            <h2 className="max-w-3xl text-3xl leading-tight font-medium text-balance text-foreground md:text-5xl">
              {moreTitle}
            </h2>
            <ul className="mt-10 grid gap-x-12 md:mt-14 md:grid-cols-2">
              {moreProducts.map((product) => (
                <li
                  key={product.key.value}
                  className="border-t border-neutral/30"
                >
                  <Link
                    to={PRODUCT_PATHS[product.key.value]}
                    label={product.title.value}
                    color="custom"
                    underlined={false}
                    className="group flex h-full items-start gap-6 py-7 hover:no-underline"
                  >
                    <span className="flex flex-1 flex-col gap-2">
                      <span className="text-xl font-medium text-foreground decoration-[1.5] underline-offset-6 group-hover:underline group-focus-visible:underline">
                        {product.title}
                      </span>
                      <span className="max-w-md leading-relaxed text-muted-foreground">
                        {product.description}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </ProductSection>
          <FinalCTASection />
        </div>
      </PageFrame>
    </div>
  );
};
