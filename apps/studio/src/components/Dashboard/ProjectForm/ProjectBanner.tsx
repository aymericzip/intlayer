import type { ProjectAPI } from '@intlayer/backend-contract/project';
import { FileCode, GitBranch } from 'lucide-react';
import type { FC } from 'react';
import { Link } from '#components/Link/Link';
import { MemberAvatars } from '../Members/MemberAvatars';
import { SettingsBanner } from '../SettingsSectionLayout';
import { ProjectLogo } from './ProjectLogo';
import { ProjectScreenshot } from './ProjectScreenshot';
import { getDisplayedUrl } from './projectUrl';
import { ProviderLogo } from './RepositoryLink/providers';

type ProjectBannerProps = {
  project: ProjectAPI;
  /** Whether the viewer may regenerate the screenshot. */
  canRegenerateScreenshot: boolean;
};

/** Identity of the project above its settings: site, members, repository. */
export const ProjectBanner: FC<ProjectBannerProps> = ({
  project,
  canRegenerateScreenshot,
}) => {
  const { name, imageUrl, repository, membersIds } = project;
  const applicationURL = project.configuration?.editor?.applicationURL;

  return (
    <SettingsBanner
      name={name}
      media={
        imageUrl ? (
          <div className="w-56">
            <ProjectScreenshot
              imageUrl={imageUrl}
              projectName={name}
              canRegenerate={canRegenerateScreenshot}
              applicationURL={applicationURL}
            />
          </div>
        ) : (
          <ProjectLogo project={project} size="xl" />
        )
      }
      description={
        applicationURL && (
          <Link
            to={applicationURL}
            label={getDisplayedUrl(applicationURL)}
            isExternalLink
            dir="ltr"
            color="neutral"
            className="max-w-full self-start truncate text-sm hover:text-text"
          >
            {getDisplayedUrl(applicationURL)}
          </Link>
        )
      }
      aside={<MemberAvatars membersIds={membersIds} />}
    >
      {repository && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-neutral">
          <a
            href={repository.url || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 items-center gap-2 font-medium text-text hover:underline"
          >
            <ProviderLogo
              provider={repository.provider}
              className="size-4 shrink-0"
            />
            <bdi dir="ltr" className="truncate">
              {repository.owner}/{repository.repository}
            </bdi>
          </a>
          <span className="flex min-w-0 items-center gap-2">
            <GitBranch className="size-4 shrink-0" aria-hidden />
            <bdi dir="ltr" className="truncate">
              {repository.branch}
            </bdi>
          </span>
          {repository.configFilePath && (
            <span className="flex min-w-0 items-center gap-2">
              <FileCode className="size-4 shrink-0" aria-hidden />
              <bdi dir="ltr" className="truncate">
                {repository.configFilePath}
              </bdi>
            </span>
          )}
        </div>
      )}
    </SettingsBanner>
  );
};
