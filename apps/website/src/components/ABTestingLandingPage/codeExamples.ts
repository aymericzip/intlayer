import type { ProductStep } from '~/components/ProductLanding/ProductStepsSection';

type StepCode = Pick<ProductStep, 'fileName' | 'code' | 'lang'>;

/** Code of each setup step of the A/B testing landing page. */
export const AB_TESTING_STEP_CODE: Record<
  'declare' | 'assign' | 'track',
  StepCode
> = {
  declare: {
    fileName: 'hero-banner.black-friday.content.ts',
    lang: 'typescript',
    code: `import { t, type Dictionary } from 'intlayer';

const heroBannerBlackFriday = {
  key: 'hero-banner',
  variant: 'black_friday',
  content: {
    // The other keys come from the default hero-banner file
    headline: t({
      en: '50% off, today only',
      fr: "-50 %, aujourd'hui seulement",
    }),
  },
} satisfies Dictionary;

export default heroBannerBlackFriday;`,
  },
  assign: {
    fileName: 'Hero.tsx',
    lang: 'tsx',
    code: `import { useIntlayer } from 'react-intlayer';
import { useExperiment } from 'react-intlayer/analytics';

export const Hero = () => {
  const { variant, isAssigned } = useExperiment('homepage-hero', [
    'default',
    'black_friday',
  ]);
  const { headline } = useIntlayer('hero-banner', { variant });

  if (!isAssigned) return null;

  return <h1>{headline}</h1>;
};`,
  },
  track: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: `import { useConversion } from 'react-intlayer/analytics';

export const CTAButton = ({ variant }: { variant: string }) => {
  const trackConversion = useConversion();

  return (
    <button
      onClick={() =>
        trackConversion({
          experimentKey: 'homepage-hero',
          variant,
          goal: 'cta_click',
        })
      }
    >
      Get started
    </button>
  );
};`,
  },
};
