import { Button, buttonVariants } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DEFAULT_REPOSITORY_PROVIDERS,
  OTHER_REPOSITORY_PROVIDERS,
  PROVIDER_NAMES,
  ProviderLogo,
  REPOSITORY_PROVIDERS,
} from './providers';
import type { RepositoryProvider } from './types';

type ProviderTabsProps = {
  selectedProvider: RepositoryProvider | null;
  onSelectProvider: (provider: RepositoryProvider) => void;
  /** Rendered below the provider buttons, inside the card. */
  footer?: ReactNode;
};

/**
 * Horizontal provider picker used for the first-project creation view.
 * Keeps the provider logos and the expandable list of extra providers.
 */
export const ProviderTabs: FC<ProviderTabsProps> = ({
  selectedProvider,
  onSelectProvider,
  footer,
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

  const providers = isShowingAllProviders
    ? REPOSITORY_PROVIDERS
    : DEFAULT_REPOSITORY_PROVIDERS;
  const activeProvider = selectedProvider ?? DEFAULT_REPOSITORY_PROVIDERS[0];
  const hasOtherProviders = OTHER_REPOSITORY_PROVIDERS.length > 0;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-neutral/20 bg-card/30">
        <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3">
          {providers.map((provider) => {
            const isSelected = selectedProvider === provider;
            const isPrimary = activeProvider === provider;

            return (
              <button
                key={provider}
                type="button"
                onClick={() => onSelectProvider(provider)}
                aria-pressed={isSelected}
                aria-label={
                  content.importFromProvider({
                    provider: PROVIDER_NAMES[provider],
                  }).value
                }
                className={buttonVariants({
                  variant: isPrimary ? 'default' : 'fade',
                  color: 'text',
                  size: 'custom',
                  roundedSize: 'sm',
                  textAlign: 'left',
                  className: 'min-h-10 w-full gap-2 px-3 text-sm',
                })}
              >
                <ProviderLogo
                  provider={provider}
                  className="size-4 flex-none [&_path]:fill-current!"
                />
                <span className="truncate">{PROVIDER_NAMES[provider]}</span>
              </button>
            );
          })}
        </div>

        {footer && (
          <div className="border-t border-neutral/20 px-4 py-3">{footer}</div>
        )}
      </div>

      {hasOtherProviders && (
        <Button
          variant="link"
          color="neutral"
          size="sm"
          IconRight={isShowingAllProviders ? ChevronUp : ChevronDown}
          aria-expanded={isShowingAllProviders}
          className="self-start"
          label={content.seeMoreOptions(isShowingAllProviders).value}
          onClick={() => setIsShowingAllProviders((prev) => !prev)}
        >
          {content.seeMoreOptions(isShowingAllProviders)}
        </Button>
      )}
    </div>
  );
};
