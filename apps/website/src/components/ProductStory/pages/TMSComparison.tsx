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
import { DetailPopover } from '../DetailPopover';
import { StoryComparison } from '../StoryComparison';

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

/** Intlayer beside Crowdin and Lokalise, each point explained in a popover. */
export const TMSComparison: FC = () => {
  const { title, platform, intlayer, others, learnMore, details, rows } =
    useIntlayer('tms-comparison');

  return (
    <StoryComparison
      title={title}
      headers={{ topic: platform, intlayer, others }}
      rows={rows.map((row) => ({
        key: row.key.value,
        topic: row.topic,
        intlayer: row.intlayer,
        others: row.others,
        isLimitation: row.key.value === 'stacks',
        detail: (
          <DetailPopover
            identifier={`tms-comparison-${row.key.value}`}
            label={`${details.value}: ${row.topic.value}`}
            title={row.topic}
            description={row.detail}
            link={{
              to: DOCUMENTATION_PATHS[row.key.value],
              label: learnMore.value,
            }}
          />
        ),
      }))}
    />
  );
};
