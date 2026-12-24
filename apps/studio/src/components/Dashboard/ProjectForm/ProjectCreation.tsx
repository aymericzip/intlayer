import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { type FC, lazy, Suspense, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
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
  const { createProjectButton, orSeparator, startEmptyProject } =
    useIntlayer('project-form');
  const navigate = useLocalizedNavigate();
  const [provider, setProvider] = useState<RepositoryProvider | null>(null);
  const [isBackFromProvider, setIsBackFromProvider] = useState(false);
  /** Until then, the creation form shows a loader on the picked provider. */
  const [isImportReady, setIsImportReady] = useState(false);

  const resetProvider = () => {
    setProvider(null);
    setIsBackFromProvider(false);
    setIsImportReady(false);
  };

  const handleClose = () => {
    resetProvider();
    onClose?.();
  };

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
    setIsBackFromProvider(true);
  }, []);

  if (!inline && !isOpen && !provider) return null;

  const creationForm = (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <Suspense>
        <GitImportOptions
          hasTitle={inline}
          selectedProvider={isImportReady ? null : provider}
          onSelectProvider={setProvider}
        />
      </Suspense>
      <div className="flex w-full items-center gap-3 text-sm text-neutral">
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
        <span>{orSeparator}</span>
        <span className="h-px flex-1 bg-neutral/20" aria-hidden="true" />
      </div>
      <div className="flex w-full flex-col gap-3">
        <p className="text-sm font-medium">{startEmptyProject}</p>
        <ProjectCreationForm onProjectCreated={onClose} layout="inline" />
      </div>
    </div>
  );

  return (
    <>
      {inline ? (
        creationForm
      ) : (
        <Modal
          isOpen={Boolean(isOpen && !isImportReady)}
          onClose={handleClose}
          title={createProjectButton.text}
          className="max-w-2xl"
          padding="md"
        >
          {creationForm}
        </Modal>
      )}
      {provider && (
        <Suspense>
          <ConfigImportFlow
            isOpen
            initialProvider={provider}
            isBackFromProvider={isBackFromProvider}
            onProviderResolved={() => setIsImportReady(true)}
            onClose={resetProvider}
            onProjectCreated={() => {
              handleClose();
              // The project page suggests the next step: an access key
              navigate({ to: App_Dashboard_Projects_Path });
            }}
          />
        </Suspense>
      )}
    </>
  );
};
