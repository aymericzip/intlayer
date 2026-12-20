import { afterEach, describe, expect, it, vi } from 'bun:test';
import { ANALYTICS_CMS_MESSAGE, initAnalytics } from './initAnalytics';

const installAnalyticsPackageMock = vi.hoisted(() =>
  vi.fn(async () => undefined)
);
const logInfoMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  installAnalyticsPackage: installAnalyticsPackageMock,
}));

vi.mock('./loadPrompts', () => ({
  loadPrompts: async () => ({ log: { info: logInfoMock } }),
}));

vi.mock('./init', () => ({
  resolveProjectRoot: (projectRoot?: string) => projectRoot ?? 'cwd',
}));

describe('initAnalytics', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('installs the analytics package at the given version', async () => {
    await initAnalytics('app', { intlayerVersion: '9.12.0' });

    expect(installAnalyticsPackageMock).toHaveBeenCalledWith('app', '9.12.0');
  });

  it('reminds that analytics needs the CMS project', async () => {
    await initAnalytics('app');

    expect(logInfoMock).toHaveBeenCalledWith(ANALYTICS_CMS_MESSAGE);
  });

  it('leaves the reminder out when the CMS step runs in the same flow', async () => {
    await initAnalytics('app', { hasStudioStep: true });

    expect(logInfoMock).not.toHaveBeenCalled();
  });
});
