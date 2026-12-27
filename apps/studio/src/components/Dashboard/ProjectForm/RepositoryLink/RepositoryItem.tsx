import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  GitBranch,
  GitCommitHorizontal as GitCommit,
  Globe,
  Lock,
} from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProviderLogo } from './providers';
import type { RepoData } from './types';

type RepositoryItemProps = {
  repo: RepoData;
  isProcessing: boolean;
  disabled?: boolean;
  onImport: () => void;
};

export const getRepoDisplayName = (repo: RepoData | null): string => {
  if (!repo) return '';

  switch (repo.provider) {
    case 'github':
      return `${repo.owner?.login}/${repo.name}`;
    case 'gitlab':
      return repo.fullName;
    case 'bitbucket':
      return `${repo.workspace?.slug}/${repo.name}`;
    case 'codeberg':
    case 'gitee':
      return repo.fullName;
    default:
      return repo.name;
  }
};

export const RepositoryItem: FC<RepositoryItemProps> = ({
  repo,
  isProcessing,
  disabled = false,
  onImport,
}) => {
  const content = useIntlayer('repository-link');

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(repo.updatedAt));

  const displayName = getRepoDisplayName(repo);

  return (
    <Container
      roundedSize="3xl"
      border
      background="none"
      borderColor="neutral"
      className="flex flex-row items-center justify-between border-neutral/20 p-4 transition-colors hover:border-neutral/50"
    >
      <div className="flex items-center gap-4">
        <div className="flex size-12 items-center justify-center rounded-full text-text">
          <ProviderLogo
            provider={repo.provider}
            className="size-6 [&_path]:fill-text/60!"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h5 className="text-base leading-none font-semibold">
              {displayName}
            </h5>
            {repo.isPrivate !== undefined && (
              <Badge
                variant="outline"
                color="neutral"
                size="sm"
                className="gap-1 rounded-full px-2 py-0"
              >
                {repo.isPrivate ? (
                  <>
                    <Lock className="size-3" />
                    {'Private'}
                  </>
                ) : (
                  <>
                    <Globe className="size-3" />
                    {'Public'}
                  </>
                )}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-neutral">
            <span className="flex items-center gap-1">
              <GitBranch className="size-3" />
              {repo.defaultBranch}
            </span>
            <span className="flex items-center gap-1">
              <GitCommit className="size-3" />
              {formattedDate}
            </span>
          </div>
        </div>
      </div>

      <Button
        size="sm"
        variant="outline"
        color="text"
        className="ms-auto"
        onClick={onImport}
        isLoading={isProcessing}
        disabled={isProcessing || disabled}
        label={content.actions?.import?.value}
      >
        {content.actions?.import}
      </Button>
    </Container>
  );
};
