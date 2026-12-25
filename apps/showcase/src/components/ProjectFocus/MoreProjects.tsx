import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectCard } from '#/components/ProjectCard';
import { ProjectCardSkeleton } from '#/components/ProjectCardSkeleton';
import { useGetOtherShowcaseProjects } from '#/hooks/useShowcaseProjects';
import type { ShowcaseProject } from '#/utils/projectActions/types';

/** One row of the grid on a wide screen. */
const PROJECT_COUNT = 3;

interface MoreProjectsProps {
  excludeId: string;
}

export const MoreProjects: FC<MoreProjectsProps> = ({ excludeId }) => {
  const content = useIntlayer('project-more-projects');

  const { data: response, isPending } = useGetOtherShowcaseProjects({
    excludeId,
    limit: PROJECT_COUNT,
  });

  const otherProjects = response?.data ?? [];

  if (!isPending && otherProjects.length === 0) return null;

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h2 className="text-3xl leading-tight font-medium text-balance text-text md:text-4xl">
          {content.moreProjects}
        </h2>
        <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
          {content.moreProjectsDescription}
        </p>
      </header>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isPending
          ? Array.from({ length: PROJECT_COUNT }, (_, index) => (
              <li key={index}>
                <ProjectCardSkeleton />
              </li>
            ))
          : otherProjects.map((project: ShowcaseProject) => (
              <li key={project.id}>
                <ProjectCard project={project} titleAs="h3" />
              </li>
            ))}
      </ul>
    </section>
  );
};
