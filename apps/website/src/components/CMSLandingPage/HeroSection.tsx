import {
  App_Dashboard_Editor,
  Website_Doc_IntlayerCMS_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { WindowFrame } from '~/components/ProductLanding/layout';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductHero } from '~/components/ProductLanding/ProductHero';
import CMSScreenshotSmall from './CMS_screenshot-800.webp';
import CMSScreenshotLarge from './CMS_screenshot-1600.webp';

export const HeroSection: FC = () => {
  const { heroTag, heroTitle, heroDescription, primaryCta, secondaryCta } =
    useIntlayer('cms-landing-hero');

  return (
    <ProductHero
      eyebrow={heroTag}
      title={heroTitle}
      description={heroDescription}
      actions={
        <>
          <ProductAction
            isPrimary
            to={App_Dashboard_Editor}
            label={primaryCta.value}
          >
            {primaryCta}
          </ProductAction>
          <ProductAction
            to={Website_Doc_IntlayerCMS_Path}
            label={secondaryCta.value}
          >
            {secondaryCta}
          </ProductAction>
        </>
      }
      visual={
        <WindowFrame title={heroTag}>
          {/* The page's largest element: sized for its column, not the 3024px
              capture, so it no longer arrives seconds after the text */}
          <img
            src={CMSScreenshotSmall}
            srcSet={`${CMSScreenshotSmall} 800w, ${CMSScreenshotLarge} 1600w`}
            sizes="(min-width: 1024px) 58vw, 100vw"
            width={1600}
            height={1000}
            alt="Intlayer CMS - Visual content management interface"
            className="block h-auto w-full"
            fetchPriority="high"
          />
        </WindowFrame>
      }
    />
  );
};
