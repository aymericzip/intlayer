import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { App_Dashboard } from '@intlayer/design-system/routes';
import { type FC, type ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';

type ExperimentLayoutProps = {
  children: ReactNode;
};

/** Authenticated frame shared by every experiment page. */
export const ExperimentLayout: FC<ExperimentLayoutProps> = ({ children }) => {
  const { locale } = useLocale();
  const content = useIntlayer('experiments-dashboard');

  return (
    <AuthenticationBarrier
      accessRule={['authenticated', 'project-required']}
      locale={locale}
      redirectionRoute={App_Dashboard}
    >
      <DashboardContentLayout title={content.title}>
        <div className="flex w-full min-w-0 flex-1 shrink-0 flex-col gap-6 py-6 md:py-8">
          {children}
        </div>
      </DashboardContentLayout>
    </AuthenticationBarrier>
  );
};

/** Whether the session may change experiments (`experiment:write`). */
export const canWriteExperiments = (
  permissions: readonly string[] | undefined
): boolean => permissions?.includes('experiment:write') ?? false;

export type ExperimentProps = { experiment: ExperimentAPI };
