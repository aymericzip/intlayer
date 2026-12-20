import { Button, buttonVariants } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import { ChevronDown, ChevronUp, GitBranch } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DEFAULT_REPOSITORY_PROVIDERS,
  OTHER_REPOSITORY_PROVIDERS,
  PROVIDER_NAMES,
  ProviderLogo,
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

  /**
   * Stacked logo + name tile. A native button styled with `buttonVariants`:
   * `Button` wraps its children in a single-line truncated span.
   */
  const renderProviderButton = (provider: RepositoryProvider) => {
    const name = PROVIDER_NAMES[provider];
    const isSelected = selectedProvider === provider;
    const isLoading = isCheckingProvider && isSelected;

    return (
      <button
        key={provider}
        type="button"
        onClick={() => onSelectProvider(provider)}
        disabled={isCheckingProvider || disabled}
        aria-pressed={isSelected}
        aria-busy={isLoading}
        className={buttonVariants({
          variant: isSelected ? 'default' : 'fade',
          color: 'text',
          size: 'custom',
          roundedSize: 'xl',
          className: 'w-28 flex-col gap-2.5 px-3 pt-5 pb-4',
        })}
      >
        <Loader className="size-8 flex-none" isLoading={isLoading}>
          <ProviderLogo
            provider={provider}
            className="size-8 [&_path]:fill-current!"
          />
        </Loader>
        <span className="text-sm">{name}</span>
      </button>
    );
  };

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
