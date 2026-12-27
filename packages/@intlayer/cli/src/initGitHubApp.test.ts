import { afterEach, describe, expect, it, vi } from 'bun:test';
import { GITHUB_APP_INSTALL_URL, initGitHubApp } from './initGitHubApp';
import { SKIP_VALUE } from './utils/skipStep';

const openBrowserMock = vi.fn();
const selectMock = vi.fn();
const logInfoMock = vi.fn();
const logWarnMock = vi.fn();
const isInteractiveTerminalMock = vi.fn(() => true);
const detectGitRepositoryMock = vi.fn();

vi.mock('./utils/isInteractiveTerminal', () => ({
  isInteractiveTerminal: () => isInteractiveTerminalMock(),
}));
vi.mock('./utils/openBrowser', () => ({
  openBrowser: (url: string) => openBrowserMock(url),
}));
vi.mock('./utils/detectGitRepository', () => ({
  detectGitRepository: () => detectGitRepositoryMock(),
}));
vi.mock('./loadPrompts', () => ({
  loadPrompts: async () => ({
    select: selectMock,
    log: { info: logInfoMock, warn: logWarnMock },
  }),
}));

const repository = {
  provider: 'github',
  owner: 'acme',
  repository: 'website',
  url: 'https://github.com/acme/website',
};

describe('initGitHubApp', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('opens the installation page and names the repository to select', async () => {
    detectGitRepositoryMock.mockReturnValueOnce(repository);
    selectMock.mockResolvedValueOnce('open');

    await initGitHubApp('/project');

    expect(openBrowserMock).toHaveBeenCalledExactlyOnceWith(
      GITHUB_APP_INSTALL_URL
    );
    expect(logInfoMock).toHaveBeenCalledWith(
      expect.stringContaining('acme/website')
    );
  });

  it('opens nothing when skipped', async () => {
    detectGitRepositoryMock.mockReturnValueOnce(repository);
    selectMock.mockResolvedValueOnce(SKIP_VALUE);

    await initGitHubApp('/project');

    expect(openBrowserMock).not.toHaveBeenCalled();
  });

  it('skips a repository hosted elsewhere', async () => {
    detectGitRepositoryMock.mockReturnValueOnce({
      ...repository,
      provider: 'gitlab',
    });

    await initGitHubApp('/project');

    expect(selectMock).not.toHaveBeenCalled();
    expect(openBrowserMock).not.toHaveBeenCalled();
    expect(logWarnMock).toHaveBeenCalledWith(
      expect.stringContaining('intlayer init ci')
    );
  });

  it('only prints the link without a terminal', async () => {
    detectGitRepositoryMock.mockReturnValueOnce(null);
    isInteractiveTerminalMock.mockReturnValueOnce(false);

    await initGitHubApp('/project');

    expect(openBrowserMock).not.toHaveBeenCalled();
    expect(logInfoMock).toHaveBeenCalledWith(
      expect.stringContaining(GITHUB_APP_INSTALL_URL)
    );
  });
});
