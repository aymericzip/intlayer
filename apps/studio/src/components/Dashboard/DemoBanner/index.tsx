import { useSession } from '@intlayer/design-system/api';
import { Eye } from '@intlayer/design-system/icons';
import { App_Auth_SignUp_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/**
 * Sticky strip shown while browsing the shared read-only demo account,
 * pointing visitors to sign-up to create their own project.
 */
export const DemoBanner: FC = () => {
  const { session } = useSession();
  const { message, createProject } = useIntlayer('demo-banner');

  if (!session?.isDemo) return null;

  return (
    <div className="flex w-full shrink-0 items-center justify-between gap-4 border-b border-warning/40! bg-warning/10 px-4 py-3 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-text/80">
        <Eye className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{message}</span>
      </span>
      <Link
        to={App_Auth_SignUp_Path}
        color="text"
        variant="button"
        size="sm"
        className="shrink-0"
        label={createProject.label.value}
      >
        {createProject.text}
      </Link>
    </div>
  );
};
