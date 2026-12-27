import { useGetProjects, useSelectProject } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { useSearch } from '@intlayer/design-system/hooks';
import { Plus } from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { NoResults } from '#components/EmptyState/NoResults';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { Skeleton } from '#components/Skeleton';
import { ProjectCard } from './ProjectCard';
import { ProjectCardSkeleton } from './ProjectCardSkeleton';
import { ProjectCreation } from './ProjectCreation';

/** Fills complete rows of 2, 3 and 4 cards. */
const PROJECTS_PER_PAGE = 12;

const GRID_CLASS_NAME =
  'grid w-full grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-4';

/** Cards of the projects still loading. */
const PROJECT_SKELETON_ITEMS = ['first', 'second', 'third'].map(
  (skeletonKey) => (
    <li key={skeletonKey}>
      <ProjectCardSkeleton />
    </li>
  )
);

/** Project list still loading: its search, its button and its cards. */
export const ProjectListSkeleton: FC = () => (
  <div
    aria-hidden
    className="mx-auto flex size-full max-w-7xl flex-1 flex-col gap-6"
  >
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <Skeleton className="h-9 w-full max-w-md rounded-xl" />
      <Skeleton className="h-8 w-36 rounded-xl" />
    </div>
    <ul className={GRID_CLASS_NAME}>{PROJECT_SKELETON_ITEMS}</ul>
  </div>
);

export const ProjectList: FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  // A search starts over from its first page
  const { search, setSearch } = useSearch({
    onSearch: () => setCurrentPage(1),
    onClear: () => setCurrentPage(1),
  });

  const { data: projectsResponse, isPending } = useGetProjects({
    search,
    page: currentPage.toString(),
    pageSize: PROJECTS_PER_PAGE.toString(),
  });
  const {
    mutate: selectProject,
    isPending: isSelectingProject,
    variables: selectedProjectId,
  } = useSelectProject();

  const totalPages = projectsResponse?.total_pages ?? 1;
  const totalItems = projectsResponse?.total_items ?? 0;
  const projects = projectsResponse?.data ?? [];
  const hasProjectImage = projects.some(({ imageUrl }) => Boolean(imageUrl));

  const { searchPlaceholder, createProjectButton, noProjectFound } =
    useIntlayer('project-list');

  if (!isPending && projectsResponse && projects.length === 0 && !search) {
    return (
      <div className="m-auto w-full max-w-2xl p-6">
        <ProjectCreation inline />
      </div>
    );
  }

  return (
    <div className="mx-auto flex size-full max-w-7xl flex-1 flex-col gap-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="w-full max-w-md">
          <SearchInput
            aria-label={searchPlaceholder.value}
            placeholder={searchPlaceholder.value}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button
          type="button"
          color="text"
          label={createProjectButton.ariaLabel.value}
          onClick={() => setIsCreationModalOpen(true)}
          Icon={Plus}
        >
          {createProjectButton.text}
        </Button>
      </div>

      {!isPending && projects.length === 0 ? (
        <NoResults title={noProjectFound} />
      ) : (
        <ul className={GRID_CLASS_NAME} aria-busy={isPending || undefined}>
          {isPending
            ? PROJECT_SKELETON_ITEMS
            : projects.map((project) => (
                <li key={String(project.id)}>
                  <ProjectCard
                    project={project}
                    onSelect={selectProject}
                    hasCover={hasProjectImage}
                    isPending={
                      isSelectingProject && selectedProjectId === project.id
                    }
                  />
                </li>
              ))}
        </ul>
      )}

      <ListPagination
        page={currentPage}
        pageSize={PROJECTS_PER_PAGE}
        totalItems={totalItems}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        className="mt-auto"
      />

      {!isPending && (
        <ProjectCreation
          isOpen={isCreationModalOpen}
          onClose={() => setIsCreationModalOpen(false)}
        />
      )}
    </div>
  );
};
