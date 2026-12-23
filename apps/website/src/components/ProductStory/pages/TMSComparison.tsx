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
  project: Website_Doc_IntlayerStudio_Path,
  automation: '/doc/concept/ci-cd',
  ide: '/doc/concept/studio/navigation',
  hosting: Website_Doc_SelfHosting_Path,
  visual: Website_Doc_IntlayerVisualEditor_Path,
  live: '/doc/concept/live-sync',
  media: Website_Doc_Markdown_Path,
  context: Website_Doc_CLI_Fill_Path,
  assistant: Website_Doc_IntlayerStudio_Path,
  agents: Website_Doc_MCP_Path,
  library: '/doc/compatibility',
  experiments: Website_Doc_FeatureFlags_Path,
  stacks: '/doc/get-started',
};

/** Intlayer beside Crowdin and Lokalise. */
export const TMSComparison: FC = () => {
  const content = useIntlayer('tms-comparison');

  return (
    <ProductComparison
      identifier="tms-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="stacks"
    />
  );
};
