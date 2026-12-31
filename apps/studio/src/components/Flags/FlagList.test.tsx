// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { fireEvent, within } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';

const idleMutation = { mutate: vi.fn(), isPending: false };

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: { permissions: ['flag:read', 'flag:write', 'flag:admin'] },
  }),
  useGetExperiments: () => ({ data: { data: [] } }),
  useGetUsers: () => ({ data: { data: [] } }),
  useUpdateFlagValue: () => idleMutation,
  useUpdateFlagRules: () => idleMutation,
  useDeleteFlag: () => idleMutation,
}));

const { FlagList } = await import('./FlagList');

const createFlag = (
  fields: Pick<FlagAPI, 'key' | 'kind'> & Partial<FlagAPI>
): FlagAPI => ({
  id: fields.key,
  organizationId: 'organization',
  projectId: 'project',
  environmentId: null,
  type: 'boolean',
  value: false,
  defaultValue: false,
  isDeclared: true,
  creatorId: 'user',
  createdAt: '2026-12-31T00:00:00.000Z',
  updatedAt: '2026-12-31T00:00:00.000Z',
  ...fields,
});

const renderList = (flags: FlagAPI[]) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <FlagList flags={flags} />
      </IntlayerProvider>
    )
  );
  return { container, page: within(document.body) };
};

it('shows the content flags unfolded, and deletes them', async () => {
  const { container, page } = renderList([
    createFlag({ key: 'content.hero', kind: 'content' }),
  ]);

  expect(container.querySelector('details')).toBeNull();
  expect(page.getByText('content.hero')).toBeTruthy();

  fireEvent.click(page.getByRole('button', { name: 'Delete the flag' }));
  expect(await page.findByText('Delete this feature flag?')).toBeTruthy();
});

it('greys the deletion of a declared flag, and explains why', () => {
  const { page } = renderList([createFlag({ key: 'checkout', kind: 'code' })]);

  expect(page.getByRole('button', { name: 'Delete the flag' })).toHaveProperty(
    'disabled',
    true
  );
  expect(
    page.getByRole('button', { name: /npx intlayer config push/ })
  ).toHaveProperty('disabled', false);
});

it('separates the flags by what they drive, without empty tabs', () => {
  const { page } = renderList([
    createFlag({ key: 'checkout', kind: 'code' }),
    createFlag({
      key: 'content.hero',
      kind: 'content',
      content: { dictionaries: ['hero'], tables: [] },
    }),
  ]);
  const getTabs = () =>
    page
      // The switches of the values and views are tabs too, without a count
      .getAllByRole('tab', { name: /\(\d+\)$/ })
      .map(({ textContent }) => textContent);

  expect(getTabs()).toEqual(['Dictionaries (1)', 'Other (1)']);
  expect(page.getByText('content.hero')).toBeTruthy();
  expect(page.queryByText('checkout')).toBeNull();

  flushSync(() =>
    fireEvent.click(page.getByRole('tab', { name: 'Other (1)' }))
  );

  expect(page.getByText('checkout')).toBeTruthy();
  expect(page.queryByText('content.hero')).toBeNull();

  // The search opens the tab that has results
  flushSync(() =>
    fireEvent.change(page.getByRole('searchbox'), { target: { value: 'hero' } })
  );

  expect(getTabs()).toEqual(['Dictionaries (1)']);
  expect(page.getByText('content.hero')).toBeTruthy();
});

it('hides a column, but never the key', () => {
  const { container, page } = renderList([
    createFlag({ key: 'checkout', kind: 'code' }),
  ]);
  const getHeaders = () =>
    Array.from(container.querySelectorAll('th'), (header) =>
      header.textContent?.trim()
    );

  expect(getHeaders().filter((header) => header === 'Type')).toHaveLength(1);

  flushSync(() =>
    fireEvent.click(page.getByRole('checkbox', { name: 'Type', hidden: true }))
  );

  expect(getHeaders()).not.toContain('Type');
  expect(
    page.getByRole('checkbox', { name: 'Key', hidden: true })
  ).toHaveProperty('disabled', true);
});
