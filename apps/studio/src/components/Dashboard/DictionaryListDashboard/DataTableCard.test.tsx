import { expect, it, onTestFinished } from 'bun:test';
// @vitest-environment jsdom
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useDataTable } from '#utils/reactTable';
import { DataTableCard } from './DataTableCard';
import { DictionaryTable } from './DictionaryTable';
import { EmptyCell } from './EmptyCell';

type Row = { name: string; title?: string };

type TestTableProps = { row: Row; viewMode: 'list' | 'grid' };

const TestTable = ({ row, viewMode }: TestTableProps) => {
  const table = useDataTable<Row>({
    data: [row],
    columns: [
      { accessorKey: 'name', header: 'Name', cell: () => row.name },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: () => row.title ?? <EmptyCell />,
      },
    ],
  });

  return (
    <DictionaryTable
      tableId="test"
      table={table}
      isPending={false}
      viewMode={viewMode}
      renderCard={(cardRow) => (
        <DataTableCard
          row={cardRow}
          titleColumnId="name"
          bodyColumnIds={['title']}
        />
      )}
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

it('shows a dash for a missing value in the list', () => {
  const container = renderTable({ row: { name: 'app' }, viewMode: 'list' });

  expect(container.querySelector('tbody')?.textContent).toBe('app-');
});

it('leaves a missing value out of the card', () => {
  const container = renderTable({ row: { name: 'app' }, viewMode: 'grid' });

  expect(container.textContent).toBe('app');
});

it('keeps the filled values in the card', () => {
  const container = renderTable({
    row: { name: 'app', title: 'Home' },
    viewMode: 'grid',
  });

  expect(container.textContent).toBe('appHome');
});
