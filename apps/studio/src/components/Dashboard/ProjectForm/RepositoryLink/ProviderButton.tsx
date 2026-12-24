import { buttonVariants } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import type { FC } from 'react';
import { PROVIDER_NAMES, ProviderLogo } from './providers';
import type { RepositoryProvider } from './types';

type ProviderButtonProps = {
  provider: RepositoryProvider;
  onSelect: (provider: RepositoryProvider) => void;
  isSelected: boolean;
  isLoading: boolean;
  disabled?: boolean;
  /** Accessible name, the provider name by default. */
  label?: string;
};

/**
 * Stacked logo + name tile. A native button styled with `buttonVariants`:
 * `Button` wraps its children in a single-line truncated span.
 */
export const ProviderButton: FC<ProviderButtonProps> = ({
  provider,
  onSelect,
  isSelected,
  isLoading,
  disabled,
  label,
}) => (
  <button
    type="button"
    onClick={() => onSelect(provider)}
    disabled={disabled}
    aria-pressed={isSelected}
    aria-busy={isLoading}
    aria-label={label}
    className={buttonVariants({
      variant: isSelected ? 'default' : 'fade',
      color: 'text',
      size: 'custom',
      roundedSize: 'xl',
      className: 'w-full min-w-0 flex-col gap-2.5 px-3 pt-5 pb-4',
    })}
  >
    <Loader className="size-8 flex-none" isLoading={isLoading}>
      <ProviderLogo
        provider={provider}
        className="size-8 [&_path]:fill-current!"
      />
    </Loader>
    <span className="text-sm">{PROVIDER_NAMES[provider]}</span>
  </button>
);
