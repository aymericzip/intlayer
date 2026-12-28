import {
  useSession,
  useUnselectOrganization,
  useUnselectProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ArrowLeft } from '@intlayer/design-system/icons';
import {
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
} from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { getSidebarButtonClassName } from './getSidebarButtonClassName';

type SidebarBackButtonProps = {
  /** Render only the icon, for the collapsed sidebar. */
  isCollapsed?: boolean;
  className?: string;
};

/**
 * Sidebar header button that steps out of the current scope: unselects the
 * active project (back to all projects), or the active organization when no
 * project is selected (back to all organizations).
 */
export const SidebarBackButton: FC<SidebarBackButtonProps> = ({
  isCollapsed = false,
  className,
}) => {
  const { session } = useSession();
  const navigate = useLocalizedNavigate();
  const { mutate: unselectProject, isPending: isUnselectingProject } =
    useUnselectProject();
  const { mutate: unselectOrganization, isPending: isUnselectingOrganization } =
    useUnselectOrganization();
  const { backToAllProjects, backToAllOrganizations } =
    useIntlayer('dashboard-sidebar');

  const { organization, project } = session ?? {};

  if (project) {
    return (
      <Button
        type="button"
        variant="hoverable"
        color="text"
        size={isCollapsed ? 'icon-lg' : 'md'}
        textAlign="left"
        Icon={ArrowLeft}
        iconClassName="size-4"
        label={backToAllProjects.label.value}
        isLoading={isUnselectingProject}
        onClick={() =>
          unselectProject(undefined, {
            onSuccess: () => navigate({ to: App_Dashboard_Projects_Path }),
          })
        }
        className={cn(
          getSidebarButtonClassName(isCollapsed),
          !isCollapsed && 'min-w-0 flex-1',
          className
        )}
      >
        {isCollapsed ? undefined : backToAllProjects.text}
      </Button>
    );
  }

  if (organization) {
    return (
      <Button
        type="button"
        variant="hoverable"
        color="text"
        size={isCollapsed ? 'icon-lg' : 'md'}
        textAlign="left"
        Icon={ArrowLeft}
        iconClassName="size-4"
        label={backToAllOrganizations.label.value}
        isLoading={isUnselectingOrganization}
        onClick={() =>
          unselectOrganization(undefined, {
            onSuccess: () => navigate({ to: App_Dashboard_Organization_Path }),
          })
        }
        className={cn(
          getSidebarButtonClassName(isCollapsed),
          !isCollapsed && 'min-w-0 flex-1',
          className
        )}
      >
        {isCollapsed ? undefined : backToAllOrganizations.text}
      </Button>
    );
  }

  return null;
};
