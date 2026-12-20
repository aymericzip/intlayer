import {
  useGetProjects,
  useSelectProject,
  useSession,
} from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { FolderOpen } from 'lucide-react';
import { useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectForm } from '#components/Dashboard/ProjectForm';
import { EmptyState } from '#components/EmptyState/EmptyState';

export const ProjectAdminDetailPage = ({
  projectId,
}: {
  projectId: string;
}) => {
  const { data, isLoading } = useGetProjects({
    ids: projectId,
    fetchAll: 'true',
  });
  const { mutate: selectProject, isPending } = useSelectProject();
  const { noProjectFound } = useIntlayer('project-admin-page');
  const { session } = useSession();
  const selectedProjectId = session?.project?.id;

  const project = (data?.data ?? [])[0];
  const targetProjectId = project?.id;

  // Only switch when the admin opens another project than the active one
  useEffect(() => {
    if (
      targetProjectId &&
      String(targetProjectId) !== String(selectedProjectId)
    ) {
      selectProject(targetProjectId);
    }
  }, [targetProjectId, selectedProjectId, selectProject]);

  return (
    <Loader isLoading={isLoading || isPending}>
      {project ? (
        <ProjectForm />
      ) : (
        <EmptyState Icon={FolderOpen} title={noProjectFound} />
      )}
    </Loader>
  );
};

export default ProjectAdminDetailPage;
