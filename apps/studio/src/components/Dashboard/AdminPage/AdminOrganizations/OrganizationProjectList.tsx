import { useGetProjects } from '@intlayer/design-system/api';
import { getAppAdminProjectRoute } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectLogo } from '../../ProjectForm/ProjectLogo';
import { ADMIN_ENTITY_PAGE_SIZE, AdminEntityList } from '../AdminEntityList';

/** Projects of an organization, for the admins. */
export const OrganizationProjectList: FC<{ organizationId: string }> = ({
  organizationId,
}) => {
  const { projects, noProject } = useIntlayer('admin-entity-page');
  const [page, setPage] = useState(1);
  const { data, isPending, isError, refetch } = useGetProjects(
    {
      organizationId,
      fetchAll: 'true',
      page: String(page),
      pageSize: String(ADMIN_ENTITY_PAGE_SIZE),
    },
    { enabled: true }
  );

  return (
    <AdminEntityList
      title={projects}
      emptyLabel={noProject}
      items={(data?.data ?? []).map((project) => ({
        id: project.id,
        href: getAppAdminProjectRoute(project.id),
        name: project.name,
        media: <ProjectLogo project={project} />,
      }))}
      totalItems={data?.total_items ?? 0}
      isPending={isPending}
      isError={isError}
      onRetry={() => refetch()}
      page={page}
      onPageChange={setPage}
    />
  );
};
