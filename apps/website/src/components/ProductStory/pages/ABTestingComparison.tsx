import {
  App_Pricing,
  Website_Doc_ABTesting_Path,
  Website_Doc_MCP_Path,
  Website_Doc_SelfHosting_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from './ProductComparison';

/** Page explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  setup: `${Website_Doc_ABTesting_Path}#setup`,
  flicker: `${Website_Doc_ABTesting_Path}#server-side-rendering`,
  languages: `${Website_Doc_ABTesting_Path}#setup`,
  statistics: `${Website_Doc_ABTesting_Path}#measuring-results`,
  winner: `${Website_Doc_ABTesting_Path}#ending-an-experiment`,
  hosting: Website_Doc_SelfHosting_Path,
  price: App_Pricing,
  assistant: Website_Doc_MCP_Path,
  layout: `${Website_Doc_ABTesting_Path}#testing-code-instead-of-content`,
};

/** Intlayer beside Optimizely Web Experimentation. */
export const ABTestingComparison: FC = () => {
  const content = useIntlayer('ab-testing-comparison');

  return (
    <ProductComparison
      identifier="ab-testing-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="layout"
    />
  );
};
