import { afterEach, beforeAll, describe, expect, test, vi } from 'bun:test';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SmartTable } from './SmartTable';

// The real packages load the config and dictionaries (and esbuild) at import
vi.mock('intlayer', () => ({
  defaultLocale: 'en',
  locales: ['en'],
  getLocaleName: (locale: string) => locale,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    close: { value: 'Close' },
    modal: { title: 'Expand', description: 'Open the table in a modal' },
    expandCollapseContent: { expand: 'Expand', collapse: 'Collapse' },
  }),
}));

const HIGHLIGHT_CLASS_NAME = 'bg-neutral/20';

const renderTable = () =>
  render(
    <SmartTable displayModal>
      <thead>
        <tr>
          <th>Name</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>First</td>
        </tr>
        <tr>
          <td>Second</td>
        </tr>
        <tr>
          <td>Third</td>
        </tr>
      </tbody>
    </SmartTable>
  );

describe('SmartTable', () => {
  beforeAll(() => {
    // jsdom does not implement scrolling
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(cleanup);

  test('highlights the clicked row in the modal', async () => {
    renderTable();

    await userEvent.click(screen.getByText('Second'));

    // The backdrop stays `visibility: hidden` until the next animation frame
    const modalTable = within(await screen.findByRole('dialog')).getByRole(
      'table'
    );
    const [, firstRow, secondRow, thirdRow] =
      within(modalTable).getAllByRole('row');

    expect(secondRow?.classList.contains(HIGHLIGHT_CLASS_NAME)).toBe(true);
    expect(secondRow?.scrollIntoView).toHaveBeenCalled();
    expect(firstRow?.classList.contains(HIGHLIGHT_CLASS_NAME)).toBe(false);
    expect(thirdRow?.classList.contains(HIGHLIGHT_CLASS_NAME)).toBe(false);
  });

  test('does not open the modal when a header row is clicked', async () => {
    renderTable();

    await userEvent.click(screen.getByText('Name'));

    // Only the inline table: the modal one mounts on open. `hidden` also
    // counts a modal table whose backdrop has not faded in yet
    expect(screen.queryAllByRole('table', { hidden: true })).toHaveLength(1);
  });
});
