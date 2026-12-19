import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { GitBranch } from 'lucide-react';
import type { FC } from 'react';
import { MemberAvatars } from '../Members/MemberAvatars';
import { ScreenshotLink } from './ProjectScreenshot';

export interface ProjectCardProps {
  project: ProjectAPI;
  onSelect: (projectId: string) => void;
  selectButtonLabel: string;
  selectButtonText: React.ReactNode;
}

export const ProjectCard: FC<ProjectCardProps> = ({
  project,
  onSelect,
  selectButtonLabel,
  selectButtonText,
}) => {
  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      padding="md"
      className="gap-4"
    >
      {project.imageUrl && (
        <Container
          className="aspect-video overflow-hidden"
          roundedSize="xl"
          background="none"
        >
          <ScreenshotLink href={project.configuration?.editor?.applicationURL}>
            <img
              src={project.imageUrl}
              alt={`${project.name} screenshot`}
              width={1280}
              height={720}
              crossOrigin="anonymous"
              className="aspect-video w-full object-cover"
            />
          </ScreenshotLink>
        </Container>
      )}
      <h3 className="text-xl font-bold">{project.name}</h3>

      {project.repository && (
        <div className="flex items-center gap-4">
          <div className="flex aspect-square size-12 items-center justify-center rounded-full">
            <GitBranch className="size-5" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={project.repository.url || undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-xs font-medium underline"
            >
              {project.repository.owner}/{project.repository.repository}
            </a>
            <span className="flex items-center gap-1 text-xs text-neutral">
              <GitBranch className="size-3" />
              {project.repository.branch}
            </span>
            <span className="rounded bg-text/10 px-2 py-0.5 text-xs">
              {project.repository.configFilePath}
            </span>
          </div>
        </div>
      )}

      <MemberAvatars membersIds={project.membersIds} />

      <Button
        onClick={() => onSelect(String(project.id))}
        label={selectButtonLabel}
        color="text"
        className="mt-auto"
      >
        {selectButtonText}
      </Button>
    </Container>
  );
};
