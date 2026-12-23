import { Modal } from '@intlayer/design-system/modal';
import {
  type FC,
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useState,
} from 'react';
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
  const { createProjectButton, orSeparator, startEmptyProject } =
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

  const creationForm = (title?: ReactNode) => (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <Suspense>
        <GitImportOptions
          mode="create"
          layout="tabs"
          title={title}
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

  const inlineForm = creationForm();
  const modalForm = creationForm(createProjectButton.text);

  return (
    <>
      {inline ? (
        inlineForm
      ) : (
        <Modal
          aria-label={createProjectButton.text.value}
          isOpen={Boolean(isOpen && !provider)}
          onClose={onClose}
          size="unset"
          className="relative max-w-2xl [&>div:first-child]:absolute [&>div:first-child]:inset-e-0 [&>div:first-child]:top-0 [&>div:first-child]:z-10"
          padding="md"
          isScrollable="y"
          hasCloseButton
          border
          borderColor="neutral"
          roundedSize="2xl"
        >
          {modalForm}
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
