import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { External_GithubApp_Install } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { ProviderLogo } from './providers';

type GitHubAppCardProps = {
  /**
   * Lets the connected project use the app, when it was installed after the
   * connection. Undefined while no repository is connected.
   */
  onUseForProject?: () => void;
  isSaving?: boolean;
  disabled?: boolean;
};

/** Offers to install the Intlayer GitHub App. */
export const GitHubAppCard: FC<GitHubAppCardProps> = ({
  onUseForProject,
  isSaving,
  disabled,
}) => {
  const content = useIntlayer('github-app-card');

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      background="none"
      className="flex flex-col gap-4 px-6 py-4"
    >
      <div className="flex items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-text/5">
          <ProviderLogo provider="github" className="size-6" />
        </div>
        <div className="flex-1 space-y-1">
          <h5 className="font-semibold">{content.title}</h5>
          <p className="text-sm text-neutral">{content.description}</p>
          {onUseForProject && (
            <p className="text-xs text-neutral">{content.useHint}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        {onUseForProject && (
          <Button
            variant="outline"
            color="text"
            size="sm"
            label={content.use.value}
            onClick={onUseForProject}
            isLoading={isSaving}
            disabled={disabled || isSaving}
          >
            {content.use}
          </Button>
        )}
        <Link
          to={External_GithubApp_Install}
          isExternalLink
          variant="button"
          color="text"
          size="sm"
          label={content.install.value}
        >
          {content.install}
        </Link>
      </div>
    </Container>
  );
};
