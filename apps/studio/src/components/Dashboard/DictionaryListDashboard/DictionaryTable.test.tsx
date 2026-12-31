import { expect, it, onTestFinished, vi } from 'bun:test';
// @vitest-environment jsdom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useDataTable } from '#utils/reactTable';
import { DictionaryTable } from './DictionaryTable';

vi.mock('#components/EmptyState/NoResults', () => ({
  NoResults: ({ title }: { title: string }) => <p>{title}</p>,
}));

type Row = { name: string };

type TestTableProps = {
  rows: Row[];
  isPending: boolean;
  viewMode?: 'list' | 'grid';
};

const TestTable = ({ rows, isPending, viewMode }: TestTableProps) => {
  const table = useDataTable<Row>({
    data: rows,
    columns: [
      { accessorKey: 'name', header: 'Name' },
      { id: 'actions', header: '' },
    ],
  });

  return (
    <DictionaryTable
      tableId="test"
      table={table}
      isPending={isPending}
      noDataFound="Nothing found"
      viewMode={viewMode}
      renderCard={(row) => row.original.name}
    />
  );
};

const renderTable = (props: TestTableProps) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  onTestFinished(() => root.unmount());
  flushSync(() => root.render(<TestTable {...props} />));

  return container;
};

it('keeps the real header over placeholder rows while pending', () => {
  const container = renderTable({ rows: [], isPending: true });

  expect(container.querySelector('th')?.textContent).toBe('Name');
  expect(container.querySelectorAll('tbody tr[aria-hidden]')).toHaveLength(10);
  expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  expect(container.textContent).not.toContain('Nothing found');
});

it('shows placeholder cards while pending in grid mode', () => {
  const container = renderTable({
    rows: [],
    isPending: true,
    viewMode: 'grid',
  });

  expect(container.querySelector('table')).toBeNull();
  expect(container.querySelector('.animate-pulse')).not.toBeNull();
});

it('keeps the actions column in view', () => {
  const container = renderTable({ rows: [{ name: 'app' }], isPending: false });
  const actionsHeader = container.querySelector('th:last-child');

  expect(actionsHeader?.getAttribute('data-scroll-fade-inset')).toBe('end');
  expect(actionsHeader?.className).toContain('sticky');
  expect(container.querySelector('td:last-child')?.className).toContain(
    'sticky'
  );
  expect(container.querySelector('td:first-child')?.className).not.toContain(
    'sticky'
  );
});

it('replaces the placeholders once loaded', () => {
  const loaded = renderTable({ rows: [{ name: 'app' }], isPending: false });
  const empty = renderTable({ rows: [], isPending: false });

  expect(loaded.querySelectorAll('tbody tr')).toHaveLength(1);
  expect(loaded.querySelector('.animate-pulse')).toBeNull();
  expect(empty.textContent).toContain('Nothing found');
});
