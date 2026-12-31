// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/dom';
import { type ReactNode, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ProjectCreation } from '../ProjectForm/ProjectCreation';
import { ApplicationDropdown } from './ApplicationDropdown';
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
let projects = options;
let environments = options;
let pendingProject: { isPending: boolean; variables?: string };
const selectProject = vi.fn();
const pendingSelection = { isPending: true, variables: 'second' };

vi.mock('@intlayer/design-system/icons', () => ({
  Check: () => null,
  ChevronsUpDown: () => null,
  Globe: () => null,
  Plus: () => null,
  Search: () => null,
}));

let applicationURLs: string[] = [];
const selectApplicationURL = vi.fn();

vi.mock('#hooks/useApplicationURL', () => ({
  useApplicationURL: () => ({
    applicationURL: applicationURLs[0],
    applicationURLs,
    selectApplicationURL,
  }),
}));

vi.mock('@intlayer/design-system/hooks', () => ({ useIsMounted: () => true }));

vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => navigate,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    projectTrigger: { label: { value: 'Projects' } },
    applicationTrigger: { label: { value: 'Applications' } },
    searchApplication: { value: 'Search' },
    environmentTrigger: { label: { value: 'Environments' } },

    createNewProject: { label: { value: 'New project' }, text: 'New project' },
    createProjectButton: { text: 'Create project' },
    orSeparator: 'or',
    organizationTrigger: { label: { value: 'Organizations' } },

    createNewOrganization: { label: { value: 'Create' }, text: 'Create' },
    searchPlaceholder: { value: 'Search' },
    searchEnvironment: { value: 'Search' },
    noEnvironmentFound: 'No environment found',
    noProjectFound: 'No project found',
    noOrganizationFound: 'No organization found',
  }),
}));

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: {
      user: { id: 'user' },
      organization: { id: 'existing', name: 'Existing' },
      project: { id: 'project', name: 'Project', environments },
      environment: { id: 'active', name: 'Production' },
    },
  }),
  useGetOrganizations: () => ({ data: { data: options } }),
  useGetProjects: () => ({ data: { data: projects } }),
  useSelectOrganization: () => ({
    mutate: selectOrganization,
    ...pendingSelection,
  }),
  useSelectProject: () => ({ mutate: selectProject, ...pendingProject }),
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
    hasTitle = true,
  }: {
    onSelectProvider: (provider: string) => void;
    hasTitle?: boolean;
  }) => (
    <>
      {hasTitle && <h2>First project</h2>}
      <button type="button" onClick={() => onSelectProvider('github')}>
        GitHub
      </button>
    </>
  ),
}));

vi.mock('../ProjectForm/Config/ConfigImportFlow', () => ({
  ConfigImportFlow: ({
    isBackFromProvider,
    onProviderResolved,
    onProjectCreated,
  }: {
    isBackFromProvider: boolean;
    onProviderResolved: () => void;
    onProjectCreated: () => void;
  }) => {
    useEffect(onProviderResolved, []);

    return (
      <button type="button" onClick={onProjectCreated}>
        {isBackFromProvider ? 'Resume import' : 'Import'}
      </button>
    );
  },
}));

beforeEach(() => {
  projects = options;
  environments = options;
  pendingProject = pendingSelection;
});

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

it('hides the environment when the project has only one', () => {
  environments = [{ id: 'active', name: 'Production' }];
  renderComponent(<EnvironmentDropdown />);
  expect(screen.queryByText('Production')).toBeNull();
});

it('marks the current project and searches the others by name', () => {
  projects = Array.from({ length: 12 }, (_, index) => ({
    id: `project-${index}`,
    name: `App ${index}`,
  }));
  pendingProject = { isPending: false };
  renderComponent(<ProjectDropdown />);

  const currentProject = screen.getByRole('button', { name: 'Project' });
  expect(currentProject.getAttribute('aria-current')).toBe('true');
  fireEvent.click(currentProject);
  expect(selectProject).not.toHaveBeenCalled();

  flushSync(() =>
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'app 11' },
    })
  );
  expect(screen.queryByRole('button', { name: 'App 1' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'App 11' }));
  expect(selectProject).toHaveBeenCalledExactlyOnceWith('project-11');

  flushSync(() =>
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'unknown' },
    })
  );
  screen.getByText('No project found');
});

it.each([
  ['organization', 'Organizations', OrganizationDropdown],
  ['project', 'Projects', ProjectDropdown],
  ['environment', 'Environments', EnvironmentDropdown],
] as const)('focuses the search on %s click', (_, label, Dropdown) => {
  const initialOptions = [...options];
  onTestFinished(() => {
    options.splice(0, options.length, ...initialOptions);
  });
  options.push(...['third', 'fourth', 'fifth'].map((id) => ({ id, name: id })));
  renderComponent(<Dropdown />);

  fireEvent.click(screen.getByRole('button', { name: label }));
  expect(document.activeElement).toBe(screen.getByLabelText('Search'));
});

it('forgets the previous search when the menu opens again', () => {
  projects = Array.from({ length: 12 }, (_, index) => ({
    id: `project-${index}`,
    name: `App ${index}`,
  }));
  renderComponent(<ProjectDropdown />);
  const trigger = screen.getByRole('button', { name: 'Projects' });
  const searchInput = screen.getByLabelText<HTMLInputElement>('Search');

  flushSync(() => fireEvent.click(trigger));
  flushSync(() =>
    fireEvent.change(searchInput, { target: { value: 'app 11' } })
  );
  // Moving inside the menu keeps the search
  flushSync(() => screen.getByRole('button', { name: 'App 11' }).focus());
  flushSync(() => searchInput.focus());
  expect(searchInput.value).toBe('app 11');

  flushSync(() => fireEvent.click(trigger));
  expect(searchInput.value).toBe('');
  screen.getByRole('button', { name: 'App 1' });
});

it('moves through the rows with the arrow keys and selects with Enter', () => {
  projects = Array.from({ length: 12 }, (_, index) => ({
    id: `project-${index}`,
    name: `App ${index}`,
  }));
  pendingProject = { isPending: false };
  renderComponent(<ProjectDropdown />);
  const searchInput = screen.getByLabelText('Search');
  const pressKey = (key: string) =>
    fireEvent.keyDown(document.activeElement ?? document.body, { key });

  searchInput.focus();
  pressKey('Enter');
  expect(selectProject).not.toHaveBeenCalled();

  pressKey('ArrowDown');
  pressKey('ArrowDown');
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'App 0' })
  );
  pressKey('a');
  expect(document.activeElement).toBe(searchInput);
  pressKey('ArrowUp');
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'New project' })
  );
  pressKey('ArrowDown');
  expect(document.activeElement).toBe(searchInput);

  flushSync(() =>
    fireEvent.change(searchInput, { target: { value: 'app 1' } })
  );
  pressKey('ArrowDown');
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'App 10' })
  );
  searchInput.focus();
  flushSync(() =>
    fireEvent.change(searchInput, { target: { value: 'app 11' } })
  );
  pressKey('Enter');
  expect(selectProject).toHaveBeenCalledExactlyOnceWith('project-11');
});

it('focuses the first row on click when there is no search', () => {
  projects = ['a', 'b', 'c'].map((id) => ({ id, name: id }));
  renderComponent(<ProjectDropdown />);
  fireEvent.click(screen.getByRole('button', { name: 'Projects' }));
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'Project' })
  );
});

it('hides the search below five items', () => {
  projects = ['a', 'b', 'c'].map((id) => ({ id, name: id }));
  renderComponent(<ProjectDropdown />);
  expect(screen.queryByLabelText('Search')).toBeNull();
});

it('offers Git import before manual creation without a dialog for the first project', async () => {
  renderComponent(<ProjectCreation inline />);
  const name = screen.getByLabelText('Project name');
  const github = await screen.findByText('GitHub');
  expect(github.compareDocumentPosition(name)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING
  );
  screen.getByText('First project');
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('opens project creation from the navbar and closes it after importing', async () => {
  renderComponent(<ProjectDropdown />);
  fireEvent.click(screen.getByText('New project'));
  await screen.findByLabelText('Project name');
  const github = await screen.findByText('GitHub');
  expect(screen.queryByText('First project')).toBeNull();
  fireEvent.click(github);
  const importButton = await screen.findByText('Import');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  flushSync(() => fireEvent.click(importButton));
  expect(screen.queryByText('Import')).toBeNull();
  expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/projects' });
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

  await screen.findByText('Resume import');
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

it('switches between the URLs of an application served on several', () => {
  applicationURLs = ['https://example.com'];
  renderComponent(<ApplicationDropdown />);
  expect(screen.queryByRole('button', { name: 'Applications' })).toBeNull();

  applicationURLs = ['https://example.com', 'https://example.cn'];
  renderComponent(<ApplicationDropdown />);
  fireEvent.click(
    screen.getByRole('button', { name: 'example.cn', hidden: true })
  );

  expect(selectApplicationURL).toHaveBeenCalledWith('https://example.cn');
});
