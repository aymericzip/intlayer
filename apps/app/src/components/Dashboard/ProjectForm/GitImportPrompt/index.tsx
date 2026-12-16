import { type FC, useLayoutEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfigImportFlow } from '../Config/ConfigImportFlow';
import { REPOSITORY_PROVIDERS } from '../RepositoryLink/providers';
import { ProviderSelector } from '../RepositoryLink/ProviderSelector';
import type { RepositoryProvider } from '../RepositoryLink/types';

type GitImportOptionsProps = {
  mode: 'create' | 'connect';
  selectedProvider?: RepositoryProvider | null;
  onSelectProvider: (provider: RepositoryProvider) => void;
};

/** Provider choices shared by project creation and repository settings. */
export const GitImportOptions: FC<GitImportOptionsProps> = ({
  mode,
  selectedProvider = null,
  onSelectProvider,
}) => {
  const content = useIntlayer('git-import-prompt');

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-center">
        <strong className="text-base font-semibold">
          {content[mode].title}
        </strong>
        <p className="text-sm text-balance text-neutral">
          {content[mode].description}
        </p>
      </div>

      <ProviderSelector
        selectedProvider={selectedProvider}
        onSelectProvider={onSelectProvider}
        isCheckingProvider={false}
      />
    </div>
  );
};

/** Connect a repository to the active project. */
export const GitImportPrompt: FC = () => {
  const [importProvider, setImportProvider] =
    useState<RepositoryProvider | null>(null);

  // Back from the provider OAuth consent (`?github_linked=true`): reopen the
  // import. Layout effect so it reads the flag before the flow strips it.
  useLayoutEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const linkedProvider = REPOSITORY_PROVIDERS.find((provider) =>
      searchParams.has(`${provider}_linked`)
    );

    // oxlint-disable-next-line react/set-state-in-effect -- reads the URL once on mount (client only)
    if (linkedProvider) setImportProvider(linkedProvider);
  }, []);

  return (
    <>
      <GitImportOptions
        mode="connect"
        selectedProvider={importProvider}
        onSelectProvider={setImportProvider}
      />
      <ConfigImportFlow
        isOpen={importProvider !== null}
        initialProvider={importProvider}
        onClose={() => setImportProvider(null)}
      />
    </>
  );
};
