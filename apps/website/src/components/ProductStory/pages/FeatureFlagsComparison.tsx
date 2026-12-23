import {
  Website_Doc_IntlayerStudio_Path,
  Website_Doc_FeatureFlags_Path,
  Website_Doc_MCP_Path,
  Website_Doc_SelfHosting_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from './ProductComparison';

/** Page explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  content: `${Website_Doc_FeatureFlags_Path}#flags-that-pick-content`,
  types: `${Website_Doc_FeatureFlags_Path}#setup`,
  loading: `${Website_Doc_FeatureFlags_Path}#in-production`,
  account: `${Website_Doc_FeatureFlags_Path}#where-values-come-from`,
  hosting: Website_Doc_SelfHosting_Path,
  audience: `${Website_Doc_FeatureFlags_Path}#targeting-and-experiments`,
  assistant: Website_Doc_MCP_Path,
  tools: Website_Doc_IntlayerStudio_Path,
  stacks: '/doc/get-started',
};

/** Intlayer beside LaunchDarkly. */
export const FeatureFlagsComparison: FC = () => {
  const content = useIntlayer('feature-flags-comparison');

  return (
    <ProductComparison
      identifier="feature-flags-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="stacks"
    />
  );
};
