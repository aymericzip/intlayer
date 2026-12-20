import {
  useGetProjects,
  useSelectProject,
  useSession,
  useUnselectProject,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { ChevronsUpDown } from 'lucide-react';
import { type ComponentProps, type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectCreation } from '../ProjectForm/ProjectCreation';

type ProjectDropdownProps = Partial<ComponentProps<typeof DropDown.Panel>> & {
  align?: 'start' | 'end';
};

export const ProjectDropdown: FC<ProjectDropdownProps> = (props) => {
  const { session } = useSession();
  const isMounted = useIsMounted();

  const { data: projects } = useGetProjects();
  const {
    mutate: selectProject,
    isPending: isSelectingProject,
    variables: selectedProjectId,
  } = useSelectProject();
  const { mutate: unselectProject, isPending: isUnselectProjectLoading } =
    useUnselectProject();
  const { project } = session ?? {};
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const {
    projectTrigger,
    projectLogout,
    selectProjectInstruction,
    noOtherProjects,
    createNewProject,
  } = useIntlayer('dashboard-navbar');

  const handleUnselectProject = async () => {
    unselectProject(undefined);
  };

  const otherProjects = isMounted
    ? (projects?.data ?? []).filter(({ id }) => id !== project?.id).slice(0, 10)
    : [];

  return project ? (
    <>
      <ProjectCreation
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
      />
      <DropDown identifier="project-dropdown">
        <DropDown.Trigger
          identifier="project-dropdown"
          label={projectTrigger.label.value}
          variant="hoverable"
          color="text"
          size="custom"
          textAlign="left"
          IconRight={ChevronsUpDown}
          iconClassName="ms-1 size-3.5 opacity-70"
          className="min-h-8 max-w-56 gap-1.5 rounded-lg! px-2! py-1! text-sm font-medium"
        >
          <span className="truncate">{project.name}</span>
        </DropDown.Trigger>

        <DropDown.Panel isFocusable {...props} identifier="project-dropdown">
          <Container
            padding="lg"
            transparency="none"
            roundedSize="2xl"
            className="gap-2 border border-text/10"
          >
            <div className="flex flex-col gap-3">
              <span className="font-bold">{selectProjectInstruction}</span>
              {otherProjects.length ? (
                otherProjects.map(({ id, name }) => (
                  <Button
                    key={id}
                    variant="outline"
                    color="text"
                    label={name}
                    onClick={() => selectProject(id)}
                    disabled={isSelectingProject}
                    isLoading={isSelectingProject && selectedProjectId === id}
                  >
                    {name}
                  </Button>
                ))
              ) : (
                <span className="text-center text-xs text-neutral">
                  {noOtherProjects}
                </span>
              )}
            </div>
            <Button
              variant="outline"
              color="text"
              label={createNewProject.label.value}
              onClick={() => setIsCreationModalOpen(true)}
              className="mt-6"
            >
              {createNewProject.text}
            </Button>
            <Button
              variant="outline"
              color="text"
              label={projectLogout.label.value}
              onClick={handleUnselectProject}
              isLoading={isUnselectProjectLoading}
            >
              {projectLogout.text}
            </Button>
          </Container>
        </DropDown.Panel>
      </DropDown>
    </>
  ) : (
    <></>
  );
};
