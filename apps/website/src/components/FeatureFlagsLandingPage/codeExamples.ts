import type { ProductStep } from '~/components/ProductLanding/ProductStepsSection';

type StepCode = Pick<ProductStep, 'fileName' | 'code' | 'lang'>;

/** Code of each setup step of the feature flags landing page. */
export const FEATURE_FLAGS_STEP_CODE: Record<
  'declare' | 'read' | 'switch',
  StepCode
> = {
  declare: {
    fileName: 'intlayer.config.ts',
    lang: 'typescript',
    code: `import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  flags: {
    'new-checkout': { type: 'boolean', default: false },
    'pricing-layout': {
      type: 'string',
      values: ['grid', 'list'],
      default: 'grid',
      description: 'Layout of the pricing page',
    },
  },
};

export default config;`,
  },
  read: {
    fileName: 'Checkout.tsx',
    lang: 'tsx',
    code: `import { useFlag } from 'react-intlayer/flags';

export const Checkout = () => {
  const isNewCheckout = useFlag('new-checkout'); // boolean
  const layout = useFlag('pricing-layout'); // 'grid' | 'list'

  return isNewCheckout ? (
    <NewCheckout layout={layout} />
  ) : (
    <LegacyCheckout />
  );
};`,
  },
  switch: {
    fileName: 'Terminal',
    lang: 'bash',
    code: `# Send the declared flags to the CMS
npx intlayer config push

# Run the app next to the live server
npx intlayer live --with 'vite preview'`,
  },
};
