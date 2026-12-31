import {
  useGetOrganizations,
  useGetProjects,
  useSelectProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { ChartLine, Info, LogIn, Users } from '@intlayer/design-system/icons';
import {
  App_Admin_Projects_Path,
  App_Dashboard_Projects_Path,
  getAppAdminOrganizationRoute,
} from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { ProjectLogo } from '../../ProjectForm/ProjectLogo';
import { getDisplayedUrl } from '../../ProjectForm/projectUrl';
import { AdminDetailLayout } from '../AdminDetailLayout';
import { AdminDetailSkeleton } from '../AdminDetailSkeleton';
import { AdminField } from '../AdminField';
import { AdminMemberList } from '../AdminMemberList';
import { ProjectActivity } from './ProjectActivity';

type ProjectTab = 'details' | 'activity' | 'members';

type ProjectAdminDetailPageProps = { projectId: string };

/** Name of the organization of a project, linked to its admin page. */
const ProjectOrganizationLink: FC<{ organizationId: string }> = ({
  organizationId,
}) => {
  const { data } = useGetOrganizations({
    ids: organizationId,
    fetchAll: 'true',
  });
  const name = data?.data?.[0]?.name ?? organizationId;

  return (
    <Link
      to={getAppAdminOrganizationRoute(organizationId)}
      label={name}
      color="text"
      underlined
    >
      {name}
    </Link>
  );
};

/**
 * Overview of a project for the admins. The active project of the admin only
 * changes with the "open" button.
 */
export const ProjectAdminDetailPage: FC<ProjectAdminDetailPageProps> = ({
  projectId,
}) => {
  const { noProjectFound } = useIntlayer('project-admin-page');
  const {
    openProject,
    details,
    members,
    id,
    organization,
    website,
    repository: repositoryLabel,
    locales: localesLabel,
    environments: environmentsLabel,
    createdAt,
    updatedAt,
  } = useIntlayer('admin-entity-page');
  const { title: activity } = useIntlayer('admin-activity-card');
  const [tab, setTab] = usePersistedStore<ProjectTab>(
    'intlayer:admin-project:tab',
    'details'
  );
  const formatDate = useDate();
  const navigate = useLocalizedNavigate();
  const { data, isPending, isError, refetch } = useGetProjects(
    { ids: projectId, fetchAll: 'true' },
    { enabled: true }
  );
  const { mutate: selectProject, isPending: isOpening } = useSelectProject();

  if (isPending)
    return <AdminDetailSkeleton returnPath={App_Admin_Projects_Path} />;

  if (isError) return <PageError onRetry={() => refetch()} />;

  const project = data?.data?.[0];

  if (!project) return <EmptyState glyph="folder" title={noProjectFound} />;

  const { repository, environments } = project;
  const applicationURL = project.configuration?.editor?.applicationURL;
  const locales = project.configuration?.internationalization?.locales;

  const handleOpen = () =>
    selectProject(project.id, {
      onSuccess: () => navigate({ to: App_Dashboard_Projects_Path }),
    });

  return (
    <AdminDetailLayout
      returnPath={App_Admin_Projects_Path}
      media={<ProjectLogo project={project} size="sm" />}
      title={project.name}
      tabs={[
        { key: 'details', label: details, Icon: Info },
        { key: 'activity', label: activity, Icon: ChartLine },
        { key: 'members', label: members, Icon: Users },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      rightContent={
        <Button
          label={openProject.value}
          Icon={LogIn}
          color="text"
          isLoading={isOpening}
          onClick={handleOpen}
        >
          {openProject}
        </Button>
      }
    >
      {tab === 'details' && (
        <Container
          roundedSize="3xl"
          padding="md"
          border
          borderColor="neutral"
          className="gap-4"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <AdminField label={id}>
              <CopyToClipboard text={project.id} size={10}>
                <span dir="ltr" className="font-mono text-xs break-all">
                  {project.id}
                </span>
              </CopyToClipboard>
            </AdminField>
            <AdminField label={organization}>
              <ProjectOrganizationLink
                organizationId={project.organizationId}
              />
            </AdminField>
            <AdminField label={website}>
              {applicationURL ? (
                <Link
                  to={applicationURL}
                  label={getDisplayedUrl(applicationURL)}
                  isExternalLink
                  dir="ltr"
                  color="text"
                  underlined
                >
                  {getDisplayedUrl(applicationURL)}
                </Link>
              ) : (
                '—'
              )}
            </AdminField>
            <AdminField label={repositoryLabel}>
              <bdi dir="ltr" className="break-all">
                {repository
                  ? `${repository.owner}/${repository.repository}`
                  : '—'}
              </bdi>
            </AdminField>
            <AdminField label={localesLabel}>
              <bdi dir="ltr">{locales?.join(', ') || '—'}</bdi>
            </AdminField>
            <AdminField label={environmentsLabel}>
              {environments?.map(({ name }) => name).join(', ') || '—'}
            </AdminField>
            <AdminField label={createdAt}>
              {formatDate(project.createdAt, 'short')}
            </AdminField>
            <AdminField label={updatedAt}>
              {formatDate(project.updatedAt, 'short')}
            </AdminField>
          </div>
        </Container>
      )}

      {tab === 'activity' && <ProjectActivity projectId={project.id} />}

      {tab === 'members' && (
        <AdminMemberList
          key={project.id}
          membersIds={project.membersIds}
          adminsIds={project.adminsIds}
          viewersIds={project.viewersIds}
        />
      )}
    </AdminDetailLayout>
  );
};

export default ProjectAdminDetailPage;
