// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ListPagination } from './ListPagination';

vi.mock('@intlayer/design-system/pagination', () => ({
  ShowingResultsNumberItems: () => <p>results</p>,
  NumberItemsSelector: () => <p>size</p>,
  Pagination: () => <p>pages</p>,
}));

const renderFooter = (
  totalItems: number,
  options: { firstPageExtraItems?: number; hasPageSize?: boolean } = {}
) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  onTestFinished(() => root.unmount());

  flushSync(() =>
    root.render(
      <ListPagination
        page={1}
        pageSize={10}
        totalItems={totalItems}
        totalPages={1}
        onPageChange={() => {}}
        onPageSizeChange={options.hasPageSize ? () => {} : undefined}
        firstPageExtraItems={options.firstPageExtraItems}
      />
    )
  );

  return container.textContent;
};

it('renders nothing for an empty list', () => {
  expect(renderFooter(0)).toBe('');
});

it('counts the rows added to the first page', () => {
  expect(renderFooter(0, { firstPageExtraItems: 2 })).toContain('results');
});

it('offers the page size only when it can change', () => {
  expect(renderFooter(3)).not.toContain('size');
  expect(renderFooter(3, { hasPageSize: true })).toContain('size');
});
