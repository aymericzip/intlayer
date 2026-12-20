import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { useGetProjects, useSelectProject } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useSearch } from '@intlayer/design-system/hooks';
import { SearchInput } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import {
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { Plus } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { NoProjectView } from './NoProjectView';
import { ProjectCard } from './ProjectCard';
import { ProjectCardSkeleton } from './ProjectCardSkeleton';
import { ProjectCreationForm } from './ProjectCreationForm';

export const ProjectList: FC = () => {
  const { search, setSearch } = useSearch({});

  const [currentPage, setCurrentPage] = useState(1);
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const itemsPerPage = 10;

  const {
    data: projectsResponse,
    isPending,
    refetch,
  } = useGetProjects({
    search,
    page: currentPage.toString(),
    pageSize: itemsPerPage.toString(),
  });
  const { mutate: selectProject } = useSelectProject();

  const totalPages = projectsResponse?.total_pages ?? 1;
  const totalItems = projectsResponse?.total_items ?? 0;
  const projects = projectsResponse?.data ?? [];

  const {
    selectButton,
    searchPlaceholder,
    createProjectButton,
    noProjectFound,
  } = useIntlayer('project-list');

  const handleSelectProject = (projectId: string) => {
    selectProject(projectId);
  };

  return (
    <div className="flex size-full flex-1 flex-col gap-10">
      <SearchInput
        placeholder={searchPlaceholder.value}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      {isPending ? (
        <div className="flex w-full flex-1 flex-col p-10">
          <ul className="flex w-full flex-wrap gap-3">
            {[1, 2, 3].map((i) => (
              <li
                className="flex w-full max-w-sm flex-col gap-3 rounded-lg"
                key={i}
              >
                <ProjectCardSkeleton />
              </li>
            ))}
          </ul>
        </div>
      ) : projects.length > 0 ? (
        <div className="flex w-full flex-1 flex-col p-10">
          <ul className="flex w-full flex-wrap gap-3">
            {projects.map((project: ProjectAPI) => (
              <li
                className="flex w-full max-w-sm flex-col gap-3 rounded-lg"
                key={String(project.id)}
              >
                <ProjectCard
                  project={project}
                  onSelect={handleSelectProject}
                  selectButtonLabel={selectButton.label.value}
                  selectButtonText={selectButton.text}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Container roundedSize="3xl" className="m-auto flex justify-center p-6">
          {search ? (
            <span className="m-auto text-sm text-neutral">
              {noProjectFound}
            </span>
          ) : (
            <NoProjectView
              onClickCreateProject={() => setIsCreationModalOpen(true)}
            />
          )}
        </Container>
      )}
      <Button
        type="submit"
        color="text"
        label={createProjectButton.ariaLabel.value}
        className="ms-auto mt-12"
        variant="outline"
        onClick={() => setIsCreationModalOpen(true)}
        Icon={Plus}
      >
        {createProjectButton.text}
      </Button>

      <div className="flex w-full flex-row items-end justify-between gap-4 pt-8">
        <div className="flex flex-col gap-4">
          <ShowingResultsNumberItems
            currentPage={currentPage}
            pageSize={itemsPerPage}
            totalItems={totalItems}
          />
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => {
            setCurrentPage(page);
            refetch();
          }}
        />
      </div>

      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        hasCloseButton
        border
        borderColor="neutral"
        roundedSize="2xl"
      >
        <ProjectCreationForm
          onProjectCreated={() => setIsCreationModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
