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
    fileName: 'intlayer.config.ts',
    lang: 'typescript',
    code: `import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  flags: {
    'hero-copy': {
      type: 'string',
      values: ['default', 'black_friday'],
      default: 'default',
    },
  },
  experiments: {
    'hero-copy': {
      flag: 'hero-copy',
      // The value served picks the variant of hero-banner
      dictionaries: ['hero-banner'],
      rules: [
        {
          kind: 'experiment',
          experiment: 'hero-test',
          arms: [{ value: 'default' }, { value: 'black_friday' }],
        },
      ],
    },
  },
};

export default config;`,
  },
  track: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: `import { useTracker } from 'react-intlayer/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return <button onClick={() => track('cta_click')}>Get started</button>;
};`,
  },
};
