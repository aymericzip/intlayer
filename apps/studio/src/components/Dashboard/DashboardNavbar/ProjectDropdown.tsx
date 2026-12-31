import {
  useGetProjects,
  useSelectProject,
  useSession,
} from '@intlayer/design-system/api';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { ChevronsUpDown } from '@intlayer/design-system/icons';
import { type ComponentProps, type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getProjectSearchKeywords } from '../ProjectForm/getProjectSearchKeywords';
import { ProjectCreation } from '../ProjectForm/ProjectCreation';
import { ProjectLogo } from '../ProjectForm/ProjectLogo';
import { focusSelectorMenu } from './focusSelectorMenu';
import { SelectorMenu } from './SelectorMenu';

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
  const { project } = session ?? {};
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const { projectTrigger, selectProjectInstruction, createNewProject } =
    useIntlayer('dashboard-navbar');
  const { searchPlaceholder, noProjectFound } = useIntlayer('project-list');

  // The current project stays first, and is the only one until hydration
  const listedProjects = project
    ? [
        project,
        ...(isMounted ? (projects?.data ?? []) : []).filter(
          ({ id }) => id !== project.id
        ),
      ]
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
          onClick={focusSelectorMenu}
          label={projectTrigger.label.value}
          variant="hoverable"
          color="text"
          size="custom"
          textAlign="left"
          IconRight={ChevronsUpDown}
          iconClassName="ms-1 size-3.5 opacity-70"
          className="min-h-8 max-w-56 gap-1.5 rounded-lg! px-2! py-1! text-sm font-medium"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ProjectLogo project={project} size="sm" />
            <span className="truncate">{project.name}</span>
          </span>
        </DropDown.Trigger>

        <DropDown.Panel isFocusable {...props} identifier="project-dropdown">
          <SelectorMenu
            title={selectProjectInstruction}
            items={listedProjects.map((listedProject) => ({
              id: String(listedProject.id),
              name: listedProject.name,
              keywords: getProjectSearchKeywords(listedProject),
              icon: <ProjectLogo project={listedProject} />,
            }))}
            selectedId={String(project.id)}
            pendingId={
              isSelectingProject ? String(selectedProjectId) : undefined
            }
            onSelect={selectProject}
            search={{
              placeholder: searchPlaceholder.value,
              emptyMessage: noProjectFound,
            }}
            createAction={{
              label: createNewProject.label.value,
              text: createNewProject.text,
              onClick: () => setIsCreationModalOpen(true),
            }}
          />
        </DropDown.Panel>
      </DropDown>
    </>
  ) : (
    <></>
  );
};
