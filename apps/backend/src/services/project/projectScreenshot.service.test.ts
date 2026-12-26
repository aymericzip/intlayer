import { beforeEach, describe, expect, it, vi } from 'bun:test';

const launchBrowser = vi.fn();
const guardPageRequests = vi.fn();
const updateProjectById = vi.fn();
const uploadScreenshot = vi.fn();
const deleteScreenshot = vi.fn(async () => {});
const claimApplicationCheck = vi.fn();
const isS3Configured = vi.fn(() => true);

vi.mock('@logger', () => ({ logger: { error: vi.fn(), warn: vi.fn() } }));
vi.mock('@utils/s3/s3Client', () => ({ isS3Configured }));
vi.mock('@utils/puppeteer/launchBrowser', () => ({ launchBrowser }));
vi.mock('@utils/puppeteer/guardPageRequests', () => ({ guardPageRequests }));
vi.mock('@services/project/screenshotStorage.service', () => ({
  deleteScreenshot,
  uploadScreenshot,
}));
vi.mock('@services/project.service', () => ({
  claimApplicationCheck,
  updateProjectById,
}));

const {
  refreshApplicationCapture,
  refreshVisitedApplication,
  regenerateProjectScreenshot,
} = await import('./projectScreenshot.service');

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
  deleteScreenshot.mockClear();
  claimApplicationCheck.mockReset().mockResolvedValue(true);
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
    expect(updateProjectById).toHaveBeenCalledExactlyOnceWith(projectId, {
      ...capture,
      applicationCheckedAt: expect.any(Date),
      isFrameworkDeclared: false,
    });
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

describe('refreshVisitedApplication', () => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const project = {
    id: 'project',
    configuration: { editor: { applicationURL: APPLICATION_URL } },
  } as unknown as Parameters<typeof refreshVisitedApplication>[0];
  const capturedProject = {
    ...project,
    imageUrl: `${IMAGE_URL}?v=1`,
    framework: 'react',
  };

  /** Age from which the last check is considered outdated. */
  const getClaimedAge = (): number =>
    Date.now() - claimApplicationCheck.mock.calls[0]![1].getTime();

  it('captures the application of a project without a screenshot', async () => {
    const capture = await refreshVisitedApplication(project);

    expect(capture.imageUrl).toStartWith(`${IMAGE_URL}?v=`);
    expect(capture.framework).toBe('nextjs');
    expect(updateProjectById).toHaveBeenCalledExactlyOnceWith(
      'project',
      capture,
      { timestamps: false }
    );
    expect(getClaimedAge()).toBeLessThan(DAY_MS);
  });

  it('replaces the stored screenshot and framework after two days', async () => {
    const capture = await refreshVisitedApplication(capturedProject);

    expect(getClaimedAge()).toBeGreaterThanOrEqual(2 * DAY_MS);
    expect(capture.imageUrl).not.toBe(capturedProject.imageUrl);
    expect(capture.framework).toBe('nextjs');
    // Same storage key: the upload overwrote the file
    expect(deleteScreenshot).not.toHaveBeenCalled();
  });

  it('deletes the stored screenshot kept under another key', async () => {
    const imageUrl = 'https://cdn.example.com/previous.jpg';
    await refreshVisitedApplication({ ...capturedProject, imageUrl });

    expect(deleteScreenshot).toHaveBeenCalledExactlyOnceWith(imageUrl);
  });

  it('keeps the framework declared by the CLI', async () => {
    await expect(
      refreshVisitedApplication({
        ...capturedProject,
        isFrameworkDeclared: true,
      })
    ).resolves.toMatchObject({ framework: 'react' });
  });

  it('opens nothing when the project was checked recently', async () => {
    claimApplicationCheck.mockResolvedValue(false);

    await expect(refreshVisitedApplication(capturedProject)).resolves.toEqual({
      imageUrl: capturedProject.imageUrl,
      framework: 'react',
    });
    expect(launchBrowser).not.toHaveBeenCalled();
  });

  it('opens nothing without a storage once the framework is known', async () => {
    isS3Configured.mockReturnValueOnce(false);

    await expect(
      refreshVisitedApplication({ ...project, framework: 'react' })
    ).resolves.toEqual({ framework: 'react' });
    expect(claimApplicationCheck).not.toHaveBeenCalled();
    expect(launchBrowser).not.toHaveBeenCalled();
  });

  it('keeps what is stored when the application answers an error', async () => {
    page.goto.mockResolvedValueOnce({ ok: () => false });

    await expect(refreshVisitedApplication(capturedProject)).resolves.toEqual({
      imageUrl: capturedProject.imageUrl,
      framework: 'react',
    });
    expect(uploadScreenshot).not.toHaveBeenCalled();
    expect(updateProjectById).not.toHaveBeenCalled();
  });
});
