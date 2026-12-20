import { describe, expect, it, vi } from 'bun:test';
import { render } from '@testing-library/react';
import { ShowingResultsNumberItems } from './ShowingResultsNumberItems';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    oneResult: '1 result',
    showingResults: ({ start, end, total }: Record<string, string>) =>
      `${start}–${end} of ${total}`,
  }),
}));

vi.mock('react-intlayer/format', () => ({ useNumber: () => String }));

describe('ShowingResultsNumberItems', () => {
  it.each([
    [1, 0, 0, ''],
    [1, 1, 0, '1 result'],
    [1, 2, 0, '1–2 of 2'],
    [1, 25, 2, '1–22 of 25'],
    [2, 25, 2, '23–25 of 25'],
  ] as const)(
    'shows page %i of %i items with %i extra local rows',
    (currentPage, totalItems, firstPageExtraItems, label) => {
      const { container } = render(
        <ShowingResultsNumberItems
          pageSize={20}
          currentPage={currentPage}
          totalItems={totalItems}
          firstPageExtraItems={firstPageExtraItems}
        />
      );
      expect(container.textContent).toBe(label);
    }
  );
});
