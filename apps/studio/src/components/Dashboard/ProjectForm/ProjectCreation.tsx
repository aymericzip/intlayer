import { H3 } from '@intlayer/design-system/headers';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, lazy, Suspense, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProjectCreationForm } from './ProjectCreationForm';
import { REPOSITORY_PROVIDERS } from './RepositoryLink/providers';
import type { RepositoryProvider } from './RepositoryLink/types';

const GitImportOptions = lazy(() =>
  import('./GitImportPrompt').then(({ GitImportOptions }) => ({
    default: GitImportOptions,
  }))
);
const ConfigImportFlow = lazy(() =>
  import('./Config/ConfigImportFlow').then(({ ConfigImportFlow }) => ({
    default: ConfigImportFlow,
  }))
);

type ProjectCreationProps =
  | { inline: true; isOpen?: never; onClose?: never }
  | { inline?: false; isOpen: boolean; onClose: () => void };

/** The first project is created inline. Later projects use the same form in a dialog. */
export const ProjectCreation: FC<ProjectCreationProps> = ({
  inline,
  isOpen,
  onClose,
}) => {
  const { createProjectButton, createProjectDescription, orSeparator } =
    useIntlayer('project-form');
  const [provider, setProvider] = useState<RepositoryProvider | null>(null);

  // Resume a new project after OAuth, even if another project is active.
  useEffect(() => {
    const url = new URL(window.location.href);
    const linkedProvider = REPOSITORY_PROVIDERS.find(
      (candidate) => candidate === url.searchParams.get('createProjectFrom')
    );
    if (!linkedProvider) return;

    url.searchParams.delete('createProjectFrom');
    window.history.replaceState(window.history.state, '', url);
    // oxlint-disable-next-line react/set-state-in-effect -- OAuth returns to a new page and the provider is read once after hydration.
    setProvider(linkedProvider);
  }, []);

  if (!inline && !isOpen && !provider) return null;

  const form = (
    <div className="mx-auto flex w-full max-w-120 flex-col items-center gap-5">
      <div className="flex flex-col gap-1 text-center">
        <H3 className="mb-0">{createProjectButton.text}</H3>
        {inline && (
          <p className="text-sm text-balance text-neutral">
            {createProjectDescription}
          </p>
        )}
      </div>
      <ProjectCreationForm onProjectCreated={onClose} />
      <div className="flex w-full items-center gap-3 text-sm text-neutral">
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
        <span>{orSeparator}</span>
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
      </div>
      <Suspense>
        <GitImportOptions mode="create" onSelectProvider={setProvider} />
      </Suspense>
    </div>
  );

  return (
    <>
      {inline ? (
        form
      ) : (
        <Modal
          aria-label={createProjectButton.text.value}
          isOpen={Boolean(isOpen && !provider)}
          onClose={onClose}
          size="unset"
          className="max-w-xl"
          padding="md"
          isScrollable="y"
          hasCloseButton
          border
          borderColor="neutral"
          roundedSize="2xl"
        >
          {form}
        </Modal>
      )}
      {provider && (
        <Suspense>
          <ConfigImportFlow
            isOpen
            initialProvider={provider}
            onClose={() => setProvider(null)}
            onProjectCreated={() => {
              setProvider(null);
              onClose?.();
            }}
          />
        </Suspense>
      )}
    </>
  );
};
