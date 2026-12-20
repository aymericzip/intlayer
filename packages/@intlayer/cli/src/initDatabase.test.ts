import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  DATABASE_CMS_MESSAGE,
  DATABASE_NEXT_STEPS_MESSAGE,
  initDatabase,
} from './initDatabase';

const installDatabasePackagesMock = vi.hoisted(() =>
  vi.fn(async () => undefined)
);
const logInfoMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  installDatabasePackages: installDatabasePackagesMock,
}));

vi.mock('./loadPrompts', () => ({
  loadPrompts: async () => ({ log: { info: logInfoMock } }),
}));

vi.mock('./init', () => ({
  resolveProjectRoot: (projectRoot?: string) => projectRoot ?? 'cwd',
}));

describe('initDatabase', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('installs the database packages at the given version', async () => {
    await initDatabase('app', { intlayerVersion: '9.12.0' });

    expect(installDatabasePackagesMock).toHaveBeenCalledWith('app', '9.12.0');
  });

  it('prints the next steps and the CMS reminder', async () => {
    await initDatabase('app');

    expect(logInfoMock).toHaveBeenCalledWith(DATABASE_NEXT_STEPS_MESSAGE);
    expect(logInfoMock).toHaveBeenCalledWith(DATABASE_CMS_MESSAGE);
  });

  it('leaves the CMS reminder out when the CMS step runs in the same flow', async () => {
    await initDatabase('app', { hasStudioStep: true });

    expect(logInfoMock).toHaveBeenCalledWith(DATABASE_NEXT_STEPS_MESSAGE);
    expect(logInfoMock).not.toHaveBeenCalledWith(DATABASE_CMS_MESSAGE);
  });
});
