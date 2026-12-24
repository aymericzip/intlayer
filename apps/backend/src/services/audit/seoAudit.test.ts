import { describe, expect, it, vi } from 'bun:test';

const closeBrowser = vi.fn(async () => {});
const launchBrowser = vi.fn();

vi.mock('@utils/puppeteer/launchBrowser', () => ({ launchBrowser }));
vi.mock('@utils/puppeteer/guardPageRequests', () => ({
  guardPageRequests: async () => {},
}));

const { runSingleAudit } = await import('./seoAudit.service');

/** Browser whose navigation only settles when the browser is closed. */
const createPendingBrowser = (onNavigate: () => void) => {
  let rejectNavigation: (error: Error) => void = () => {};
  const goto = vi.fn(
    () =>
      new Promise((_resolve, reject) => {
        rejectNavigation = reject;
        onNavigate();
      })
  );
  closeBrowser.mockImplementation(async () => {
    rejectNavigation(new Error('Target closed'));
  });

  const page = {
    setUserAgent: async () => {},
    setExtraHTTPHeaders: async () => {},
    setViewport: async () => {},
    on: () => {},
    goto,
  };
  return { goto, browser: { newPage: async () => page, close: closeBrowser } };
};

describe('runSingleAudit', () => {
  it('closes the browser without retrying once aborted', async () => {
    const controller = new AbortController();
    const { goto, browser } = createPendingBrowser(() =>
      queueMicrotask(() => controller.abort())
    );
    launchBrowser.mockResolvedValue(browser);
    const onEvent = vi.fn();

    await expect(
      runSingleAudit('https://example.com', onEvent, {
        signal: controller.signal,
      })
    ).rejects.toHaveProperty('name', 'AbortError');

    expect(goto).toHaveBeenCalledTimes(1);
    expect(closeBrowser).toHaveBeenCalledTimes(1);
    expect(onEvent).not.toHaveBeenCalledWith(
      expect.objectContaining({ globalError: expect.anything() })
    );
  });

  it('launches no browser when already aborted', async () => {
    launchBrowser.mockClear();

    await expect(
      runSingleAudit('https://example.com', () => {}, {
        signal: AbortSignal.abort(),
      })
    ).rejects.toThrow();

    expect(launchBrowser).not.toHaveBeenCalled();
  });
});
