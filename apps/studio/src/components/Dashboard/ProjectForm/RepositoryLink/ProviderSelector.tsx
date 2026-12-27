import { Button } from '@intlayer/design-system/button';
import {
  ChevronDown,
  ChevronUp,
  GitBranch,
} from '@intlayer/design-system/icons';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProviderButton } from './ProviderButton';
import {
  DEFAULT_REPOSITORY_PROVIDERS,
  OTHER_REPOSITORY_PROVIDERS,
} from './providers';
import type { RepositoryProvider } from './types';

type ProviderSelectorProps = {
  selectedProvider: RepositoryProvider | null;
  onSelectProvider: (provider: RepositoryProvider) => void;
  isCheckingProvider: boolean;
  disabled?: boolean;
  /**
   * Provider of the project repository (ex: detected from the git remote by
   * the CLI). Only this one is offered until the user asks for more options.
   */
  preferredProvider?: RepositoryProvider;
};

export const ProviderSelector: FC<ProviderSelectorProps> = ({
  selectedProvider,
  onSelectProvider,
  isCheckingProvider,
  disabled,
  preferredProvider,
}) => {
  const content = useIntlayer('repository-link');
  const [isShowingAllProviders, setIsShowingAllProviders] = useState(
    Boolean(
      selectedProvider &&
      !DEFAULT_REPOSITORY_PROVIDERS.includes(
        selectedProvider as (typeof DEFAULT_REPOSITORY_PROVIDERS)[number]
      )
    )
  );

  const primaryProviders: readonly RepositoryProvider[] =
    preferredProvider && !isShowingAllProviders
      ? [preferredProvider]
      : DEFAULT_REPOSITORY_PROVIDERS;

  const renderProviderButton = (provider: RepositoryProvider) => (
    <div key={provider} className="w-28">
      <ProviderButton
        provider={provider}
        onSelect={onSelectProvider}
        isSelected={selectedProvider === provider}
        isLoading={isCheckingProvider && selectedProvider === provider}
        disabled={isCheckingProvider || disabled}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-2 text-sm text-neutral">
        <GitBranch className="size-4" aria-hidden="true" />
        <span>{content.selectProvider}</span>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap justify-center gap-3">
          {primaryProviders.map(renderProviderButton)}
        </div>

        {isShowingAllProviders && (
          <div className="flex flex-wrap justify-center gap-3">
            {OTHER_REPOSITORY_PROVIDERS.map(renderProviderButton)}
          </div>
        )}
      </div>

      <Button
        variant="link"
        color="neutral"
        size="sm"
        Icon={isShowingAllProviders ? ChevronUp : ChevronDown}
        className="mx-auto"
        label={content.seeMoreOptions(isShowingAllProviders).value}
        onClick={() => setIsShowingAllProviders((prev) => !prev)}
      >
        {content.seeMoreOptions(isShowingAllProviders)}
      </Button>
    </div>
  );
};
