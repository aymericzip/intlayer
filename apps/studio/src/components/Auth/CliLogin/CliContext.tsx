import { useSession } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { OrganizationDropdown } from '#components/Dashboard/DashboardNavbar/OrganizationDropdown';
import { ProjectDropdown } from '#components/Dashboard/DashboardNavbar/ProjectDropdown';

/** Organization and project the CLI is being connected to, both switchable. */
export const CliContext: FC = () => {
  const { session } = useSession();
  const { context } = useIntlayer('cli-login-flow');

  if (!session?.organization) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-neutral/20 pb-4">
      <span className="text-sm text-neutral">{context}</span>
      <div className="flex min-w-0 items-center gap-1">
        <OrganizationDropdown />
        {session.project && (
          <>
            <span className="text-neutral" aria-hidden>
              /
            </span>
            <ProjectDropdown />
          </>
        )}
      </div>
    </div>
  );
};
