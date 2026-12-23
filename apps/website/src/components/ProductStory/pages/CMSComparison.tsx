import {
  Website_Doc_CLI_Fill_Path,
  Website_Doc_FeatureFlags_Path,
  Website_Doc_IntlayerStudio_Path,
  Website_Doc_IntlayerVisualEditor_Path,
  Website_Doc_MCP_Path,
  Website_Doc_Markdown_Path,
  Website_Doc_SelfHosting_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from './ProductComparison';

/** Documentation page of each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  languages: '/doc/concept/content',
  translation: Website_Doc_CLI_Fill_Path,
  setup: '/doc/compiler',
  source: Website_Doc_IntlayerStudio_Path,
  hosting: Website_Doc_SelfHosting_Path,
  visual: Website_Doc_IntlayerVisualEditor_Path,
  media: Website_Doc_Markdown_Path,
  live: '/doc/concept/live-sync',
  assistant: Website_Doc_MCP_Path,
  experiments: Website_Doc_FeatureFlags_Path,
  stacks: '/doc/get-started',
};

/** Intlayer beside Sanity and Contentful. */
export const CMSComparison: FC = () => {
  const content = useIntlayer('cms-comparison');

  return (
    <ProductComparison
      identifier="cms-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="stacks"
    />
  );
};
