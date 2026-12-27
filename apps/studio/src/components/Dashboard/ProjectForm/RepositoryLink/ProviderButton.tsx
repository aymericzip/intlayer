import { Loader } from '@intlayer/design-system/loader';
import { ProviderTile } from '@intlayer/design-system/studio';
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

/** Tile of a repository provider, with a loader while it opens. */
export const ProviderButton: FC<ProviderButtonProps> = ({
  provider,
  onSelect,
  isSelected,
  isLoading,
  disabled,
  label,
}) => (
  <ProviderTile
    onClick={() => onSelect(provider)}
    disabled={disabled}
    isSelected={isSelected}
    aria-busy={isLoading}
    aria-label={label}
    logo={
      <Loader className="size-8 flex-none" isLoading={isLoading}>
        <ProviderLogo
          provider={provider}
          className="size-8 [&_path]:fill-current!"
        />
      </Loader>
    }
    name={PROVIDER_NAMES[provider]}
  />
);
