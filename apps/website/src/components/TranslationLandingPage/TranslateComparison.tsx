import { Website_Doc_CLI_Fill_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from '~/components/ProductStory/pages/ProductComparison';

/** Page explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  model: '/doc/concept/configuration#ai-configuration',
  extract: '/doc/concept/cli/extract',
  context: '/doc/concept/ci-cd#component-code-as-context',
  local: '/doc/concept/configuration#ai-configuration',
  changes: Website_Doc_CLI_Fill_Path,
  glossary: Website_Doc_CLI_Fill_Path,
};

/** Intlayer beside the DeepL API. */
export const TranslateComparison: FC = () => (
  <ProductComparison
    identifier="translate-comparison"
    content={useIntlayer('translate-comparison')}
    documentationPaths={DOCUMENTATION_PATHS}
    limitationKey="glossary"
  />
);
