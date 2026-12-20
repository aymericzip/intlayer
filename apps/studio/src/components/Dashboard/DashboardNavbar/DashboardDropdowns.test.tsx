// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ProjectCreation } from '../ProjectForm/ProjectCreation';
import { EnvironmentDropdown } from './EnvironmentDropdown';
import { OrganizationDropdown } from './OrganizationDropdown';
import { ProjectDropdown } from './ProjectDropdown';

const navigate = vi.fn();
const selectOrganization = vi.fn();
const unselectProject = vi.fn();
const options = [
  { id: 'first', name: 'First' },
  { id: 'second', name: 'Second' },
];
const pendingSelection = { isPending: true, variables: 'second' };

vi.mock('lucide-react', () => ({ ChevronsUpDown: () => null }));

vi.mock('@intlayer/design-system/hooks', () => ({ useIsMounted: () => true }));

vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => navigate,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    projectTrigger: { label: { value: 'Projects' } },
    environmentTrigger: { label: { value: 'Environments' } },
    projectLogout: { label: { value: 'Leave' }, text: 'Leave' },
    createNewProject: { label: { value: 'New project' }, text: 'New project' },
    createProjectButton: { text: 'Create project' },
    orSeparator: 'or',
    organizationTrigger: { label: { value: 'Organizations' } },
    organizationLogout: { label: { value: 'Leave' }, text: 'Leave' },
    createNewOrganization: { label: { value: 'Create' }, text: 'Create' },
  }),
}));

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: {
      user: { id: 'user' },
      organization: { id: 'existing', name: 'Existing' },
      project: { id: 'project', name: 'Project', environments: options },
      environment: { id: 'active', name: 'Production' },
    },
  }),
  useGetOrganizations: () => ({ data: { data: options } }),
  useGetProjects: () => ({ data: { data: options } }),
  useSelectOrganization: () => ({
    mutate: selectOrganization,
    ...pendingSelection,
  }),
  useSelectProject: () => ({ mutate: vi.fn(), ...pendingSelection }),
  useSelectEnvironment: () => ({ mutate: vi.fn(), ...pendingSelection }),
  useUnselectOrganization: () => ({ mutate: vi.fn() }),
  useUnselectProject: () => ({ mutate: unselectProject }),
}));

vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? <dialog open>{children}</dialog> : null,
}));

vi.mock('../OrganizationForm/OrganizationCreationForm', () => ({
  OrganizationCreationForm: ({
    onOrganizationCreated,
  }: {
    onOrganizationCreated: (organization: { id: string }) => void;
  }) => (
    <button type="button" onClick={() => onOrganizationCreated({ id: 'new' })}>
      Confirm
    </button>
  ),
}));

vi.mock('../ProjectForm/RepositoryLink/providers', () => ({
  REPOSITORY_PROVIDERS: ['github'],
}));

vi.mock('../ProjectForm/ProjectCreationForm', () => ({
  ProjectCreationForm: () => <input aria-label="Project name" />,
}));

vi.mock('../ProjectForm/GitImportPrompt', () => ({
  GitImportOptions: ({
    onSelectProvider,
  }: {
    onSelectProvider: (provider: string) => void;
  }) => (
    <button type="button" onClick={() => onSelectProvider('github')}>
      GitHub
    </button>
  ),
}));

vi.mock('../ProjectForm/Config/ConfigImportFlow', () => ({
  ConfigImportFlow: ({
    onProjectCreated,
  }: {
    onProjectCreated: () => void;
  }) => (
    <button type="button" onClick={onProjectCreated}>
      Import
    </button>
  ),
}));

const renderComponent = (component: ReactNode) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
    vi.clearAllMocks();
  });
  flushSync(() => root.render(component));
};

it.each([
  ['organization', OrganizationDropdown],
  ['project', ProjectDropdown],
  ['environment', EnvironmentDropdown],
] as const)('shows a loader only for the selected %s', (_, Dropdown) => {
  renderComponent(<Dropdown />);
  expect(screen.getByRole('button', { busy: true })).toBe(
    screen.getByRole('button', { name: 'Second' })
  );
});

it('offers manual creation before Git import without a dialog for the first project', async () => {
  renderComponent(<ProjectCreation inline />);
  const name = screen.getByLabelText('Project name');
  const github = await screen.findByText('GitHub');
  expect(name.compareDocumentPosition(github)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING
  );
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('opens project creation from the navbar and closes it after importing', async () => {
  renderComponent(<ProjectDropdown />);
  fireEvent.click(screen.getByText('New project'));
  await screen.findByLabelText('Project name');
  fireEvent.click(await screen.findByText('GitHub'));
  const importButton = await screen.findByText('Import');
  expect(screen.queryByRole('dialog')).toBeNull();
  flushSync(() => fireEvent.click(importButton));
  expect(screen.queryByText('Import')).toBeNull();
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('resumes creation after GitHub consent and preserves other URL parameters', async () => {
  const originalUrl = window.location.href;
  onTestFinished(() => window.history.replaceState(null, '', originalUrl));
  window.history.replaceState(
    null,
    '',
    '/fr/projects?tab=general&createProjectFrom=github'
  );

  renderComponent(<ProjectDropdown />);

  await screen.findByText('Import');
  expect(window.location.search).toBe('?tab=general');
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('opens projects after creation without changing the session again', () => {
  renderComponent(<OrganizationDropdown />);
  flushSync(() => fireEvent.click(screen.getByText('Create')));
  expect(navigate).not.toHaveBeenCalled();

  flushSync(() => fireEvent.click(screen.getByText('Confirm')));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(unselectProject).not.toHaveBeenCalled();
  expect(selectOrganization).not.toHaveBeenCalled();
  expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/projects' });
});
