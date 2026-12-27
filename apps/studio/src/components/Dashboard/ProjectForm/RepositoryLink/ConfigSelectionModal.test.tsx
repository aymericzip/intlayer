// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ConfigSelectionModal } from './ConfigSelectionModal';
import { useProjectConfigActions } from './hooks/useProjectConfigActions';
import type { RepoData } from './types';

const addProject = vi.fn(async () => ({ data: { id: 'new' } }));
const updateProject = vi.fn();
const pushConfiguration = vi.fn();
const configuration = { internationalization: { locales: ['en', 'fr'] } };

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: { project: { id: 'existing', configuration: { editor: {} } } },
  }),
  useAddProject: () => ({ mutateAsync: addProject }),
  useUpdateProject: () => ({ mutateAsync: updateProject }),
  usePushProjectConfiguration: () => ({ mutateAsync: pushConfiguration }),
}));
vi.mock('@tanstack/react-query', () => ({
  useMutation: () => ({ mutateAsync: async () => configuration }),
}));
vi.mock('./parseConfigContent', () => ({ parseConfigContent: vi.fn() }));
vi.mock('./hooks/useRepositoryConfigFile', () => ({
  useRepositoryConfigFile: () => ({
    fetchConfigFile: async () => 'export default {}',
  }),
}));
vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ children }: { children: ReactNode }) => children,
  ModalActions: () => null,
}));
vi.mock('@intlayer/design-system/toaster', () => ({ useToast: () => ({}) }));
vi.mock('react-intlayer', () => ({ useIntlayer: () => ({}) }));
vi.mock('@intlayer/design-system/icons', () => ({
  FileJson: () => null,
  FolderOpen: () => null,
}));
vi.mock('./RepositoryItem', () => ({
  getRepoDisplayName: () => 'example/app',
}));

const repository: RepoData = {
  id: 1,
  name: 'app',
  fullName: 'example/app',
  url: 'https://github.com/example/app',
  defaultBranch: 'main',
  updatedAt: '2026-01-01',
  provider: 'github',
  owner: { login: 'example' },
};

type ImportCallbacks = Parameters<
  ReturnType<typeof useProjectConfigActions>['importConfig']
>[2];

const ConfigSelection = (callbacks: ImportCallbacks) => {
  const { importConfig } = useProjectConfigActions();

  return (
    <ConfigSelectionModal
      isOpen
      onClose={vi.fn()}
      onBack={vi.fn()}
      selectedRepo={repository}
      detectedConfigs={['web/intlayer.config.ts']}
      onSelectConfig={(repo, configPath) =>
        importConfig(repo, configPath, callbacks)
      }
    />
  );
};

it('creates a Git project without replacing the active project configuration', async () => {
  const onProjectCreated = vi.fn();
  const onConfigFetched = vi.fn();
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });

  flushSync(() =>
    root.render(
      <ConfigSelection
        onProjectCreated={onProjectCreated}
        onConfigFetched={onConfigFetched}
        onConfigSaved={vi.fn()}
      />
    )
  );
  fireEvent.click(screen.getByText('intlayer.config.ts'));

  await waitFor(() => expect(onProjectCreated).toHaveBeenCalledOnce());
  expect(addProject).toHaveBeenCalledExactlyOnceWith({
    name: 'app',
    configuration,
    repository: {
      provider: 'github',
      owner: 'example',
      repository: 'app',
      url: 'https://github.com/example/app',
      branch: 'main',
      configFilePath: 'web/intlayer.config.ts',
    },
  });
  expect(onConfigFetched).not.toHaveBeenCalled();
  expect(updateProject).not.toHaveBeenCalled();
  expect(pushConfiguration).not.toHaveBeenCalled();
});
