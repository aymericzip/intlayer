// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { fireEvent, within } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { AssetLocalesModal } from './AssetLocalesModal';
import { AssetPreviewModal } from './AssetPreviewModal';

const uploadFile = { mutate: vi.fn(), isPending: false };
const deleteFile = { mutate: vi.fn(), isPending: false };
const session = {
  allowedLocales: null as string[] | null,
  project: {
    configuration: {
      internationalization: {
        locales: ['en', 'fr', 'de'],
        defaultLocale: 'en',
      },
    },
  },
};

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
  useUploadAssetLocalizedFile: () => uploadFile,
  useDeleteAssetLocalizedFile: () => deleteFile,
}));

vi.mock('@intlayer/design-system/dictionary-field-editor', () => ({
  useDictionaryAccess: () => ({
    write: session.allowedLocales ? 'translations' : 'full',
    canDelete: true,
    lockedLocales:
      session.project.configuration.internationalization.locales.filter(
        (locale) => session.allowedLocales?.includes(locale) === false
      ),
  }),
}));

beforeEach(() => {
  uploadFile.mutate.mockClear();
  session.allowedLocales = null;
});

const file = {
  mimeType: 'image/png',
  size: 2048,
  uploadedBy: 'user',
};

const asset: AssetAPI = {
  ...file,
  id: 'asset',
  projectId: 'project',
  originalName: 'logo.png',
  s3Key: 'assets/project/logo.png',
  publicUrl: 'https://api.example.com/s3/assets/project/logo.png',
  createdAt: '',
  updatedAt: '',
  localizedFiles: [
    {
      ...file,
      locale: 'fr',
      originalName: 'logo-fr.png',
      s3Key: 'assets/project/fr.png',
      publicUrl: 'https://api.example.com/s3/assets/project/fr.png',
      uploadedAt: '',
    },
  ],
};

const renderModal = async (
  modalElement = (
    <AssetLocalesModal
      asset={asset}
      onClose={vi.fn()}
      onAssetChange={vi.fn()}
    />
  )
) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(<IntlayerProvider locale="en">{modalElement}</IntlayerProvider>)
  );
  // The modal is rendered in a portal
  const modal = within(document.body);
  await modal.findByRole('dialog');

  return modal;
};

it('lists the locales of the project but the default one', async () => {
  const modal = await renderModal();

  expect(modal.getByText(/logo-fr\.png/)).toBeTruthy();
  expect(modal.getByText('German')).toBeTruthy();
  expect(modal.queryByText('English')).toBeNull();
  expect(modal.getAllByText('Shows the default image')).toHaveLength(1);
});

it('uploads the image of the chosen locale', async () => {
  const modal = await renderModal();
  const image = new File(['image'], 'logo-de.png', { type: 'image/png' });

  fireEvent.click(modal.getByRole('button', { name: 'Add image (German)' }));
  fireEvent.change(
    modal.getByLabelText('Add image (German)', { selector: 'input' }),
    { target: { files: [image] } }
  );

  expect(uploadFile.mutate.mock.calls[0]?.[0]).toEqual({
    assetId: 'asset',
    locale: 'de',
    file: image,
  });
});

it('locks the locales outside of the access of the member', async () => {
  session.allowedLocales = ['fr'];
  const modal = await renderModal();

  const isDisabled = (name: string) =>
    (modal.getByRole('button', { name }) as HTMLButtonElement).disabled;

  expect(isDisabled('Add image (German)')).toBe(true);
  expect(isDisabled('Replace image (French)')).toBe(false);
});

it('previews the default image, then its translations', async () => {
  const onDelete = vi.fn();
  const modal = await renderModal(
    <AssetPreviewModal
      asset={asset}
      onClose={vi.fn()}
      onAssetChange={vi.fn()}
      onDelete={onDelete}
    />
  );
  const sources = [...document.querySelectorAll('figure img')].map((image) =>
    image.getAttribute('src')
  );

  expect(sources).toEqual([
    `${asset.publicUrl}?locale=default`,
    'https://api.example.com/s3/assets/project/fr.png',
  ]);
  expect(modal.getByText('Default image')).toBeTruthy();
  expect(modal.getByText('French')).toBeTruthy();
  expect(
    modal.getByLabelText('Replace image (French)', { selector: 'button' })
  ).toBeTruthy();
  expect(
    modal.getByLabelText('Remove image (French)', { selector: 'button' })
  ).toBeTruthy();

  fireEvent.click(modal.getByRole('button', { name: 'Delete' }));
  expect(onDelete).toHaveBeenCalledWith('asset');
});
