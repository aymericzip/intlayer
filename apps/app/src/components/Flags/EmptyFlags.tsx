import { Flag } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import {
  PUSH_CONFIGURATION_COMMAND,
  SetupSteps,
} from '#components/EmptyState/SetupSteps';

/** Declaration of two flags, one of each type. */
export const FLAGS_CONFIGURATION_EXAMPLE = `// intlayer.config.ts
export default {
  flags: {
    'new-checkout': { type: 'boolean', default: false },
    'pricing-layout': {
      type: 'string',
      values: ['grid', 'list'],
      default: 'grid',
    },
  },
};`;

/** Guides a project through declaring and publishing its first flags. */
export const EmptyFlags: FC = () => {
  const { emptyState } = useIntlayer('flags-dashboard');

  return (
    <EmptyState Icon={Flag} title={emptyState.title}>
      <SetupSteps
        steps={[
          {
            title: emptyState.declare.value,
            code: FLAGS_CONFIGURATION_EXAMPLE,
            lang: 'typescript',
          },
          { title: emptyState.push.value, code: PUSH_CONFIGURATION_COMMAND },
        ]}
      />
    </EmptyState>
  );
};
