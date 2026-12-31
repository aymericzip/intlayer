// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, waitFor, within } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { ExportButton } from './ExportButton';
import { ImportButton } from './ImportButton';

const { downloadTextFile } = vi.hoisted(() => ({
  downloadTextFile: vi.fn(),
}));

vi.mock('#utils/downloadTextFile', () => ({ downloadTextFile }));

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const renderPage = (content: ReactNode) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <QueryClientProvider client={new QueryClient()}>
          {content}
        </QueryClientProvider>
      </IntlayerProvider>
    )
  );

  return within(document.body);
};

const submit = () =>
  fireEvent.submit(document.querySelector('[role="dialog"] form')!);

beforeEach(() => downloadTextFile.mockClear());

describe('ExportButton', () => {
  const openExport = async (
    props: Partial<Parameters<typeof ExportButton<string>>[0]> = {}
  ) => {
    const getItems = vi.fn(() => ['first', 'second', 'third']);
    const page = renderPage(
      <ExportButton
        fileName="tags"
        hasFilters={false}
        getItems={getItems}
        {...props}
      />
    );

    fireEvent.click(page.getByRole('button', { name: 'Export JSON' }));
    await page.findByRole('dialog');

    return { page, getItems };
  };

  it('exports everything without a filter', async () => {
    const { page, getItems } = await openExport();

    expect(page.queryByText('Filters of the page')).toBeNull();
    submit();

    await waitFor(() => expect(downloadTextFile).toHaveBeenCalledTimes(1));
    expect(getItems.mock.calls[0]).toEqual([
      expect.objectContaining({ isFiltered: false, limit: undefined }),
    ] as never);
    const [fileName, content] = downloadTextFile.mock.calls[0]!;
    expect(fileName).toBe('tags.json');
    expect(JSON.parse(content)).toEqual(['first', 'second', 'third']);
  });

  it('applies the filters by default, and lets the user drop them', async () => {
    const { page, getItems } = await openExport({ hasFilters: true });

    submit();
    await waitFor(() => expect(getItems).toHaveBeenCalledTimes(1));
    expect(getItems.mock.calls[0]).toEqual([
      expect.objectContaining({ isFiltered: true }),
    ] as never);

    await waitFor(() => expect(downloadTextFile).toHaveBeenCalledTimes(1));
    fireEvent.click(page.getByRole('button', { name: 'Export JSON' }));
    fireEvent.click(await page.findByText('All data'));
    submit();
    await waitFor(() => expect(getItems).toHaveBeenCalledTimes(2));
    expect(getItems.mock.calls[1]).toEqual([
      expect.objectContaining({ isFiltered: false }),
    ] as never);
  });

  it('limits the number of items', async () => {
    const { page } = await openExport();

    fireEvent.click(page.getByRole('checkbox'));
    fireEvent.change(await page.findByRole('spinbutton'), {
      target: { value: '2' },
    });
    submit();

    await waitFor(() => expect(downloadTextFile).toHaveBeenCalledTimes(1));
    expect(JSON.parse(downloadTextFile.mock.calls[0]![1])).toEqual([
      'first',
      'second',
    ]);
  });

  it('exports the checked rows', async () => {
    const { getItems } = await openExport({ selectedItems: ['second'] });

    submit();

    await waitFor(() => expect(downloadTextFile).toHaveBeenCalledTimes(1));
    expect(getItems).not.toHaveBeenCalled();
    expect(JSON.parse(downloadTextFile.mock.calls[0]![1])).toEqual(['second']);
  });
});

describe('ImportButton', () => {
  const chooseFile = async (fileContent: string) => {
    const importItems = vi.fn(async (items: string[]) => ({
      savedCount: items.length - 1,
      failures: [{ name: 'about', message: 'Already exists' }],
    }));
    const page = renderPage(
      <ImportButton
        parseItem={({ key }) => (typeof key === 'string' ? key : undefined)}
        importItems={importItems}
        invalidateQueries={[['tags']]}
      />
    );

    fireEvent.click(page.getByRole('button', { name: 'Import JSON' }));
    await page.findByRole('dialog');
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [new File([fileContent], 'tags.json')] },
    });

    return { page, importItems };
  };

  it('counts the items, imports them, then reports the failures', async () => {
    const { page, importItems } = await chooseFile(
      '[{ "key": "home" }, { "key": "about" }, {}]'
    );

    await page.findByText('Items to import: 2');
    await page.findByText('Invalid entries, ignored: 1');
    expect(importItems).not.toHaveBeenCalled();
    submit();

    await page.findByText('Items imported: 1');
    await page.findByText('Already exists');
    expect(importItems.mock.calls[0]?.[0]).toEqual(['home', 'about']);
  });

  it('explains that a file cannot be read', async () => {
    const { page, importItems } = await chooseFile('not json');

    await page.findByText('This file has no item to import on this page.');
    submit();
    expect(importItems).not.toHaveBeenCalled();
  });
});
