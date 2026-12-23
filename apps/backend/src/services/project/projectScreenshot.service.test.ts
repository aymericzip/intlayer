import { beforeEach, describe, expect, it, vi } from 'bun:test';

const launchBrowser = vi.fn();
const guardPageRequests = vi.fn();

vi.mock('@logger', () => ({ logger: { error: vi.fn(), warn: vi.fn() } }));
vi.mock('@utils/puppeteer/launchBrowser', () => ({ launchBrowser }));
vi.mock('@utils/puppeteer/guardPageRequests', () => ({ guardPageRequests }));
vi.mock('@services/project/screenshotStorage.service', () => ({
  deleteScreenshot: vi.fn(),
  uploadScreenshot: async () => 'https://cdn.example.com/project.jpg',
}));

const { regenerateProjectScreenshot } =
  await import('./projectScreenshot.service');

const page = {
  setViewport: vi.fn(),
  goto: vi.fn(),
  waitForSelector: vi.fn(),
  waitForNetworkIdle: async () => {},
  screenshot: async () => Buffer.from(''),
  close: vi.fn(),
};

describe('regenerateProjectScreenshot', () => {
  beforeEach(() => {
    guardPageRequests.mockReset();
    launchBrowser.mockReset().mockResolvedValue({
      newPage: async () => page,
      close: vi.fn(),
    });
  });

  it.each([
    'http://169.254.169.254/latest/meta-data',
    'http://0.0.0.0/',
    'http://[::ffff:127.0.0.1]/',
    'http://100.64.0.1/',
  ])('never opens the internal address %s', async (url) => {
    await expect(regenerateProjectScreenshot(url, 'project')).resolves.toBe(
      null
    );
    expect(launchBrowser).not.toHaveBeenCalled();
  });

  it('checks every request of the page', async () => {
    await regenerateProjectScreenshot('http://8.8.8.8/', 'project');

    expect(guardPageRequests).toHaveBeenCalledExactlyOnceWith(page);
  });
});
