import { afterEach, describe, expect, it, vi } from 'bun:test';
import { INFRA_MODES, initInfra, parseInfraMode } from './initInfra';
import { SKIP_VALUE } from './utils/skipStep';

const spawnMock = vi.hoisted(() => vi.fn());

vi.mock('node:child_process', () => ({ spawn: spawnMock }));

const selectMock = vi.hoisted(() => vi.fn());
vi.mock('./loadPrompts', async (importOriginal) => {
  const { loadPrompts } =
    await importOriginal<typeof import('./loadPrompts')>();

  return {
    loadPrompts: async () => ({ ...(await loadPrompts()), select: selectMock }),
  };
});

const isInteractiveTerminalMock = vi.hoisted(() => vi.fn(() => true));
vi.mock('./utils/isInteractiveTerminal', () => ({
  isInteractiveTerminal: isInteractiveTerminalMock,
}));

describe('parseInfraMode', () => {
  it('accepts every known mode', () => {
    for (const mode of INFRA_MODES) {
      expect(parseInfraMode(mode)).toBe(mode);
    }
  });

  it('rejects an unknown mode with the list of valid ones', () => {
    expect(() => parseInfraMode('kubernetes')).toThrow(
      'Unknown infra mode "kubernetes". Expected one of: desktop, docker, compose'
    );
  });
});

/** Answers every request with `response`, until the mocks are restored. */
const mockFetch = (response: Response) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);

describe('initInfra', () => {
  const originalExitCode = process.exitCode ?? 0;

  afterEach(() => {
    process.exitCode = originalExitCode;
    vi.restoreAllMocks();
    spawnMock.mockClear();
  });

  it('fails without running anything when the installer cannot be downloaded', async () => {
    mockFetch(new Response('nope', { status: 503, statusText: 'Unavailable' }));
    await initInfra({ mode: 'docker', scriptUrl: 'https://example.test/x.sh' });

    expect(process.exitCode).toBe(1);
    expect(spawnMock).not.toHaveBeenCalled();
  });

  it('downloads nothing when the mode picker is skipped', async () => {
    const fetchMock = mockFetch(new Response());
    selectMock.mockResolvedValueOnce(SKIP_VALUE);

    await initInfra();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(spawnMock).not.toHaveBeenCalled();
  });

  it('passes the picked mode to the installer', async () => {
    mockFetch(new Response('echo ok', { status: 200 }));
    selectMock.mockResolvedValueOnce('compose');
    spawnMock.mockImplementationOnce(() => ({
      on: (event: string, listener: (code: number) => void) => {
        if (event === 'close') listener(0);
      },
    }));

    await initInfra({ scriptUrl: 'https://example.test/install.sh' });

    expect(spawnMock.mock.calls[0]?.[1]).toEqual(
      expect.arrayContaining(['compose'])
    );
  });

  it('requires a mode when there is no terminal to show the menu', async () => {
    const fetchMock = mockFetch(new Response());
    isInteractiveTerminalMock.mockReturnValueOnce(false);

    await initInfra();

    expect(process.exitCode).toBe(1);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(spawnMock).not.toHaveBeenCalled();
  });
});
