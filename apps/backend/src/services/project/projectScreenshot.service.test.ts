import { beforeEach, describe, expect, it, vi } from 'bun:test';

const launchBrowser = vi.fn();
const guardPageRequests = vi.fn();
const updateProjectById = vi.fn();
const uploadScreenshot = vi.fn();

vi.mock('@logger', () => ({ logger: { error: vi.fn(), warn: vi.fn() } }));
vi.mock('@utils/puppeteer/launchBrowser', () => ({ launchBrowser }));
vi.mock('@utils/puppeteer/guardPageRequests', () => ({ guardPageRequests }));
vi.mock('@services/project/screenshotStorage.service', () => ({
  deleteScreenshot: vi.fn(),
  uploadScreenshot,
}));
vi.mock('@services/project.service', () => ({ updateProjectById }));

const { refreshApplicationCapture, regenerateProjectScreenshot } =
  await import('./projectScreenshot.service');

const APPLICATION_URL = 'http://8.8.8.8/';
const IMAGE_URL = 'https://cdn.example.com/project.jpg';
const NEXT_HTML = '<script id="__NEXT_DATA__"></script>';

const page = {
  setViewport: vi.fn(),
  on: vi.fn((_event: string, _onResponse: (response: object) => void) => {}),
  url: () => APPLICATION_URL,
  goto: vi.fn(async () => ({ ok: () => true })),
  content: vi.fn(async () => NEXT_HTML),
  evaluate: async () => ({ globals: [], globalVersions: {} }),
  cookies: async () => [],
  waitForSelector: vi.fn(),
  waitForNetworkIdle: async () => {},
  screenshot: async () => Buffer.from(''),
  close: vi.fn(),
};

beforeEach(() => {
  updateProjectById.mockReset();
  uploadScreenshot.mockReset().mockResolvedValue(IMAGE_URL);
  guardPageRequests.mockReset();
  launchBrowser.mockReset().mockResolvedValue({
    newPage: async () => page,
    close: vi.fn(async () => {}),
  });
});

describe('regenerateProjectScreenshot', () => {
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

describe('refreshApplicationCapture', () => {
  const projectId = 'project';
  const applicationUrl = APPLICATION_URL;
  const storedProject = {
    configuration: { editor: { applicationURL: APPLICATION_URL } },
    imageUrl: IMAGE_URL,
    framework: 'react',
  } as const;

  it('saves the screenshot and the framework of a new application URL', async () => {
    const capture = { imageUrl: IMAGE_URL, framework: 'nextjs' };

    await expect(
      refreshApplicationCapture({ projectId, applicationUrl })
    ).resolves.toEqual(capture);
    expect(updateProjectById).toHaveBeenCalledExactlyOnceWith(
      projectId,
      capture
    );
  });

  it('keeps the framework declared by the CLI', async () => {
    await expect(
      refreshApplicationCapture({
        projectId,
        applicationUrl,
        declaredFramework: 'vue',
      })
    ).resolves.toEqual({ imageUrl: IMAGE_URL });
  });

  it('only fills the missing framework when the URL did not change', async () => {
    await expect(
      refreshApplicationCapture({
        projectId,
        applicationUrl,
        previousProject: { ...storedProject, framework: undefined },
      })
    ).resolves.toEqual({ framework: 'nextjs' });
  });

  it('replaces the stored framework when the URL changed', async () => {
    await expect(
      refreshApplicationCapture({
        projectId,
        applicationUrl,
        previousProject: {
          ...storedProject,
          configuration: { editor: { applicationURL: 'http://1.1.1.1/' } },
        },
      })
    ).resolves.toMatchObject({ framework: 'nextjs' });
  });

  it('opens nothing when the capture is up to date', async () => {
    await refreshApplicationCapture({
      projectId,
      applicationUrl,
      previousProject: storedProject,
    });

    expect(launchBrowser).not.toHaveBeenCalled();
  });

  it('saves the framework when the storage is unavailable', async () => {
    uploadScreenshot.mockRejectedValue(new Error('no storage'));

    await expect(
      refreshApplicationCapture({ projectId, applicationUrl })
    ).resolves.toEqual({ framework: 'nextjs' });
  });

  it('never fails the update that started it', async () => {
    launchBrowser.mockRejectedValue(new Error('no browser'));

    await expect(
      refreshApplicationCapture({ projectId, applicationUrl })
    ).resolves.toEqual({});
  });

  it.each([
    ['react', '<script>self.$_TSR={}</script>'],
    ['solid', '<script>self.$_TSR={};self._$HY={}</script>'],
  ])('shows %s for a TanStack Start app', async (framework, html) => {
    page.content.mockResolvedValueOnce(html);

    await expect(
      refreshApplicationCapture({ projectId, applicationUrl })
    ).resolves.toMatchObject({ framework });
  });

  it('shows React for a client app using TanStack Router', async () => {
    page.content.mockResolvedValueOnce('<script src="/app.js"></script>');
    page.on.mockImplementationOnce((_event, onResponse) =>
      onResponse({
        url: () => `${APPLICATION_URL}app.js`,
        status: () => 200,
        headers: () => ({ 'content-type': 'text/javascript' }),
        buffer: async () => Buffer.from('"tsr-scroll-restoration"'),
      })
    );

    await expect(
      refreshApplicationCapture({ projectId, applicationUrl })
    ).resolves.toMatchObject({ framework: 'react' });
  });
});
