import {
  Website_Doc_ABTesting_Path,
  Website_Doc_Analytics_Path,
  Website_Doc_MCP_Path,
  Website_Doc_SelfHosting_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from '~/components/ProductStory/pages/ProductComparison';

/** Page explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  setup: `${Website_Doc_Analytics_Path}#installation`,
  language: `${Website_Doc_Analytics_Path}#what-it-tracks`,
  content: `${Website_Doc_Analytics_Path}#automatic-node-level-tracking`,
  experiments: Website_Doc_ABTesting_Path,
  cookies: `${Website_Doc_Analytics_Path}#privacy--performance`,
  history: Website_Doc_Analytics_Path,
  hosting: Website_Doc_SelfHosting_Path,
  agents: `${Website_Doc_MCP_Path}#analytics-tools`,
  sources: Website_Doc_Analytics_Path,
};

/** Intlayer beside Google Analytics 4. */
export const AnalyticsComparison: FC = () => {
  const content = useIntlayer('analytics-comparison');

  return (
    <ProductComparison
      identifier="analytics-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="sources"
    />
  );
};
