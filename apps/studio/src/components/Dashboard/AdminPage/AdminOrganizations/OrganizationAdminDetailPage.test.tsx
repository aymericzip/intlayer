// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { OrganizationAdminDetailPage } from './OrganizationAdminDetailPage';

const { selectOrganization, navigate } = vi.hoisted(() => ({
  selectOrganization: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () =>
    new Proxy(
      {},
      {
        get: (_target, key: string) => Object.assign([key], { value: key }),
      }
    ),
}));
vi.mock('react-intlayer/format', () => ({ useDate: () => String }));
vi.mock('@intlayer/design-system/api', () => ({
  useGetOrganizations: () => ({
    data: {
      data: [
        {
          id: 'organization-id',
          name: 'Acme',
          membersIds: [],
          adminsIds: [],
          domain: 'acme.org',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      ],
    },
    isPending: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useSelectOrganization: () => ({
    mutate: selectOrganization,
    isPending: false,
  }),
}));
vi.mock('#hooks/useLocalizedNavigate.ts', () => ({
  useLocalizedNavigate: () => navigate,
}));
vi.mock('#components/PageStates/PageStates', () => ({ PageError: () => null }));
vi.mock('@intlayer/design-system/copy-to-clipboard', () => ({
  CopyToClipboard: () => null,
}));
vi.mock('../AdminMemberList', () => ({ AdminMemberList: () => null }));
vi.mock('./OrganizationActivity', () => ({ OrganizationActivity: () => null }));
vi.mock('./OrganizationProjectList', () => ({
  OrganizationProjectList: () => 'project-list',
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  flushSync(() =>
    root.render(
      <OrganizationAdminDetailPage organizationId="organization-id" />
    )
  );
});

afterEach(() => {
  root.unmount();
  container.remove();
});

it('shows the organization without switching to it', async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(container.textContent).toContain('Acme');
  expect(selectOrganization).not.toHaveBeenCalled();
});

it('switches to the organization with the dedicated button', () => {
  selectOrganization.mockImplementation(
    (_organizationId: string, options: { onSuccess: () => void }) =>
      options.onSuccess()
  );

  container
    .querySelector<HTMLButtonElement>('button[aria-label="openOrganization"]')
    ?.click();

  expect(selectOrganization.mock.calls[0]?.[0]).toBe('organization-id');
  expect(navigate).toHaveBeenCalledWith({ to: '/projects' });
});

it('shows one section at a time', () => {
  expect(container.textContent).toContain('acme.org');
  expect(container.textContent).not.toContain('project-list');

  const projectsTab = Array.from(
    container.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  ).find((tab) => tab.textContent === 'projects');
  flushSync(() => projectsTab?.click());

  expect(container.textContent).toContain('project-list');
  expect(container.textContent).not.toContain('acme.org');
});
