import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { type FC, type ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';

type ExperimentLayoutProps = {
  children: ReactNode;
};

/** Frame shared by every experiment page. */
export const ExperimentLayout: FC<ExperimentLayoutProps> = ({ children }) => {
  const content = useIntlayer('experiments-dashboard');

  return (
    <DashboardContentLayout title={content.title} help="experiments">
      <div className="flex w-full min-w-0 flex-1 shrink-0 flex-col gap-6 py-4">
        {children}
      </div>
    </DashboardContentLayout>
  );
};

/** Whether the session may change experiments (`experiment:write`). */
export const canWriteExperiments = (
  permissions: readonly string[] | undefined
): boolean => permissions?.includes('experiment:write') ?? false;

export type ExperimentProps = { experiment: ExperimentAPI };
