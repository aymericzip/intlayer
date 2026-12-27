import { Button } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp } from '@intlayer/design-system/icons';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProviderButton } from './ProviderButton';
import {
  DEFAULT_REPOSITORY_PROVIDERS,
  OTHER_REPOSITORY_PROVIDERS,
  PROVIDER_NAMES,
  REPOSITORY_PROVIDERS,
} from './providers';
import type { RepositoryProvider } from './types';

type ProviderTabsProps = {
  /** Provider being opened: its tile shows a loader. */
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
  const hasOtherProviders = OTHER_REPOSITORY_PROVIDERS.length > 0;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-neutral/20 bg-card/30 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl">
        <div className="grid grid-cols-3 gap-2 p-4">
          {providers.map((provider) => (
            <ProviderButton
              key={provider}
              provider={provider}
              onSelect={onSelectProvider}
              isSelected={selectedProvider === provider}
              isLoading={selectedProvider === provider}
              disabled={selectedProvider !== null}
              label={
                content.importFromProvider({
                  provider: PROVIDER_NAMES[provider],
                }).value
              }
            />
          ))}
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
