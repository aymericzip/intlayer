// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import type { ProjectDeletionImpact } from '@intlayer/backend-contract/project';
import { screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';

const impact: ProjectDeletionImpact = {
  dictionaryCount: 12,
  sharedDictionaryCount: 1,
  tagCount: 3,
  assetCount: 0,
  databaseTableCount: 0,
  databaseRecordCount: 0,
  flagCount: 0,
  experimentCount: 0,
};
let impactQuery: object = {};

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { project: { name: 'My project' } } }),
  useDeleteProject: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useGetProjectDeletionImpact: () => impactQuery,
}));
vi.mock('@intlayer/design-system/confirm-modal', () => ({
  ConfirmModal: ({
    children,
    isConfirmDisabled,
    typedConfirmations,
  }: {
    children: ReactNode;
    isConfirmDisabled: boolean;
    typedConfirmations: { expected: string }[];
  }) => (
    <>
      {children}
      <button type="button" disabled={isConfirmDisabled}>
        {typedConfirmations[0]?.expected}
      </button>
    </>
  ),
}));
vi.mock('@intlayer/design-system/loader', () => ({ Loader: () => null }));
vi.mock('#components/PageStates/PageStates', () => ({
  PageError: () => <p>Error</p>,
}));
vi.mock('#hooks/useLocalizedNavigate.ts', () => ({
  useLocalizedNavigate: () => vi.fn(),
}));
vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    confirmButton: { text: { value: 'Delete' } },
    impactIntro: 'You will also delete:',
    impactLoading: 'Counting',
    impact: {
      dictionaryCount: (count: number) => `${count} dictionaries`,
      tagCount: (count: number) => `${count} tags`,
      assetCount: (count: number) => `${count} assets`,
    },
    sharedDictionaryCount: (count: number) => `${count} shared`,
  }),
}));

const { DeleteProjectModal } = await import('./DeleteProjectModal');

let root: Root;

const renderModal = () =>
  flushSync(() => root.render(<DeleteProjectModal isOpen onClose={vi.fn()} />));

beforeEach(() => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
});

afterEach(() => {
  flushSync(() => root.unmount());
  document.body.innerHTML = '';
});

it('lists the contents the project has, and asks for its name', () => {
  impactQuery = { data: { data: impact }, isFetching: false, isError: false };
  renderModal();

  expect(
    screen.getAllByRole('listitem').map(({ textContent }) => textContent)
  ).toEqual(['12 dictionaries', '3 tags']);
  expect(screen.getByText('1 shared')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'My project' })).toHaveProperty(
    'disabled',
    false
  );
});

it.each([
  ['are counted', { isFetching: true, isError: false }],
  ['could not be counted', { isFetching: false, isError: true }],
])('blocks the deletion while the contents %s', (_state, query) => {
  impactQuery = query;
  renderModal();

  expect(screen.getByRole('button', { name: 'My project' })).toHaveProperty(
    'disabled',
    true
  );
});
