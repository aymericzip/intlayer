import { afterEach, describe, expect, it, vi } from 'bun:test';
import { setupVisualEditor } from './editorSetup';

const installMissingPackagesMock = vi.hoisted(() => vi.fn(async () => []));
const enableEditorInConfigMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('./utils/installMissingPackages', () => ({
  installMissingPackages: installMissingPackagesMock,
}));

vi.mock('./studio', () => ({ enableEditorInConfig: enableEditorInConfigMock }));

describe('setupVisualEditor', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('installs intlayer-editor as a dev dependency and enables the editor', async () => {
    await setupVisualEditor('app', '9.12.0');

    expect(installMissingPackagesMock).toHaveBeenCalledWith(
      'app',
      ['intlayer-editor'],
      { version: '9.12.0', isDev: true }
    );
    expect(enableEditorInConfigMock).toHaveBeenCalledWith('app');
  });
});
