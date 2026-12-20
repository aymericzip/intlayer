import {
  App_Dashboard_Projects,
  App_Pricing,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { WindowFrame } from '~/components/ProductLanding/layout';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductHero } from '~/components/ProductLanding/ProductHero';
import TMSScreenshotSmall from './TMS_screenshot-800.webp';
import TMSScreenshotLarge from './TMS_screenshot-1600.webp';

export const HeroSection: FC = () => {
  const {
    heroTag,
    heroTitle,
    heroDescription,
    primaryCta,
    secondaryCta,
    screenshotAlt,
  } = useIntlayer('hero-section-tms');

  return (
    <ProductHero
      eyebrow={heroTag}
      title={heroTitle}
      description={heroDescription}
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
        <WindowFrame title={heroTag}>
          {/* Sized for its column, not the 3024px capture (LCP candidate) */}
          <img
            src={TMSScreenshotSmall}
            srcSet={`${TMSScreenshotSmall} 800w, ${TMSScreenshotLarge} 1600w`}
            sizes="(min-width: 1024px) 58vw, 100vw"
            width={1600}
            height={1000}
            alt={screenshotAlt.value}
            className="block h-auto w-full"
            fetchPriority="high"
          />
        </WindowFrame>
      }
    />
  );
};
