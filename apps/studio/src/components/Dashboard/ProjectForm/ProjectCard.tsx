import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { Container } from '@intlayer/design-system/container';
import { Loader } from '@intlayer/design-system/loader';
import { GitBranch } from 'lucide-react';
import { type FC, useState } from 'react';
import { EntityLogo } from '#components/EntityLogo/EntityLogo';
import { MemberAvatars } from '../Members/MemberAvatars';
import { ProjectLogo } from './ProjectLogo';

type ProjectCardProps = {
  project: ProjectAPI;
  onSelect: (projectId: string) => void;
  /** The project is being opened. */
  isPending: boolean;
  /**
   * Reserves the cover area: the project image, or its first letter when it has
   * none. Set for every card of a list so that they stay aligned.
   */
  hasCover: boolean;
};

/** Host and path of a URL, without the protocol. */
const getDisplayedUrl = (url: string): string =>
  url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/**
 * Project of the list. The whole card opens the project; the links to the
 * site and the repository stay above that click area.
 */
export const ProjectCard: FC<ProjectCardProps> = ({
  project,
  onSelect,
  isPending,
  hasCover,
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string>();

  const { name, imageUrl, repository, membersIds } = project;
  const applicationURL = project.configuration?.editor?.applicationURL;
  const hasImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      padding="none"
      className="group/card relative h-full overflow-hidden transition-colors focus-within:border-text/40 hover:border-text/40"
    >
      <button
        type="button"
        aria-label={name}
        aria-busy={isPending || undefined}
        onClick={() => onSelect(String(project.id))}
        className="absolute inset-0 z-10 cursor-pointer rounded-[inherit] focus-visible:ring-2 focus-visible:ring-text/40 focus-visible:outline-none focus-visible:ring-inset"
      />

      {hasCover && (
        <div className="flex aspect-16/9 w-full items-center justify-center overflow-hidden border-b border-neutral/15 bg-text/5">
          {hasImage ? (
            <img
              src={imageUrl}
              alt=""
              width={1280}
              height={720}
              loading="lazy"
              crossOrigin="anonymous"
              className="size-full object-cover object-top"
              onError={() => setFailedImageUrl(imageUrl)}
            />
          ) : (
            <EntityLogo
              name={name}
              size="lg"
              className="size-16 rounded-full text-2xl"
            />
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <ProjectLogo project={project} size="lg" />
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="truncate font-semibold" title={name}>
              {name}
            </h3>
            {applicationURL && (
              <a
                href={applicationURL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="relative z-20 max-w-full self-start truncate text-sm text-neutral hover:text-text hover:underline"
              >
                {getDisplayedUrl(applicationURL)}
              </a>
            )}
          </div>
          {isPending && <Loader className="size-5 flex-none" />}
        </div>

        <div className="mt-auto flex min-h-7 items-center justify-between gap-3">
          {repository ? (
            <a
              href={repository.url || undefined}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              title={`${repository.owner}/${repository.repository} (${repository.branch})`}
              className="relative z-20 flex min-w-0 items-center gap-1.5 text-xs text-neutral hover:text-text hover:underline"
            >
              <GitBranch className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {repository.owner}/{repository.repository}
              </span>
            </a>
          ) : (
            <span />
          )}
          <MemberAvatars membersIds={membersIds} />
        </div>
      </div>
    </Container>
  );
};
