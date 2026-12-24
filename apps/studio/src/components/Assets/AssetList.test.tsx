// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { fireEvent, within } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import type { ViewMode } from '#hooks/useViewMode';
import { AssetList } from './AssetList';

const asset: AssetAPI = {
  id: 'asset',
  projectId: 'project',
  originalName: 'logo.svg',
  mimeType: 'image/svg+xml',
  size: 2048,
  s3Key: 'assets/project/logo.svg',
  publicUrl: 'https://api.example.com/s3/assets/project/logo.svg',
  uploadedBy: 'user',
  createdAt: '2026-12-23T10:00:00.000Z',
  updatedAt: '2026-12-23T10:00:00.000Z',
};

const renderList = (viewMode: ViewMode, assets = [asset]) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  const handlers = {
    onDelete: vi.fn(),
    onRename: vi.fn(),
    onLocalize: vi.fn(),
    onPreview: vi.fn(),
  };
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <AssetList
          assets={assets}
          isPending={false}
          viewMode={viewMode}
          emptyState={<p>Nothing here</p>}
          {...handlers}
        />
      </IntlayerProvider>
    )
  );

  return { list: within(container), handlers };
};

it('shows the assets as a table', async () => {
  const { list, handlers } = renderList('list');

  expect(await list.findByRole('table')).toBeTruthy();
  expect(list.getByText('logo.svg')).toBeTruthy();
  expect(list.getByText('SVG')).toBeTruthy();

  fireEvent.click(list.getByRole('button', { name: 'See larger (logo.svg)' }));
  expect(handlers.onPreview).toHaveBeenCalledWith(asset);
});

it('shows the assets as cards', async () => {
  const { list, handlers } = renderList('grid');

  expect(await list.findByText('logo.svg')).toBeTruthy();
  expect(list.queryByRole('table')).toBeNull();

  fireEvent.click(list.getByRole('button', { name: 'Delete' }));
  expect(handlers.onDelete).toHaveBeenCalledWith('asset');
});

it('shows the empty state without assets', async () => {
  const { list } = renderList('list', []);

  expect(await list.findByText('Nothing here')).toBeTruthy();
});
