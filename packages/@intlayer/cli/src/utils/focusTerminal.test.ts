import { describe, expect, it } from 'bun:test';
import { getFocusTerminalCommands, runFocusCommand } from './focusTerminal';

const processIds = [30, 20];

describe('getFocusTerminalCommands', () => {
  it('opens the app hosting the terminal on macOS', () => {
    expect(
      getFocusTerminalCommands({
        environment: { __CFBundleIdentifier: 'dev.warp.Warp-Stable' },
        osPlatform: 'darwin',
        processIds,
      })
    ).toEqual([{ file: 'open', args: ['-b', 'dev.warp.Warp-Stable'] }]);
  });

  it('looks the window up from the running process on Windows', () => {
    const [command] = getFocusTerminalCommands({
      environment: {},
      osPlatform: 'win32',
      processIds,
    });

    expect(command?.file).toBe('powershell.exe');
    expect(command?.args.at(-1)).toContain('$current = 30\n');
  });

  it('tries the window, then the ancestors on Linux', () => {
    const commands = getFocusTerminalCommands({
      environment: { DISPLAY: ':0', WINDOWID: '42' },
      osPlatform: 'linux',
      processIds,
    });

    expect(commands.map(({ file, args }) => [file, ...args].join(' '))).toEqual(
      [
        'xdotool windowactivate 42',
        'wmctrl -i -a 42',
        'xdotool search --onlyvisible --pid 30 windowactivate',
        'xdotool search --onlyvisible --pid 20 windowactivate',
      ]
    );
  });

  it.each([
    ['an unknown macOS app', 'darwin', {}],
    ['Linux without an X server', 'linux', { WINDOWID: '42' }],
    ['SSH', 'win32', { SSH_CONNECTION: '10.0.0.1 1 10.0.0.2 22' }],
    ['tmux', 'darwin', { TMUX: '/tmp/tmux', __CFBundleIdentifier: 'app' }],
  ] as const)('does nothing for %s', (_name, osPlatform, environment) => {
    expect(
      getFocusTerminalCommands({ environment, osPlatform, processIds })
    ).toEqual([]);
  });
});

describe('runFocusCommand', () => {
  it('resolves to false when the command is missing', async () => {
    expect(
      await runFocusCommand({ file: 'intlayer-missing-command', args: [] })
    ).toBe(false);
  });

  it('resolves to false when the command fails', async () => {
    expect(
      await runFocusCommand({
        file: process.execPath,
        args: ['-e', 'process.exit(1)'],
      })
    ).toBe(false);
  });

  it('resolves to false when the command cannot be spawned', async () => {
    expect(await runFocusCommand({ file: 'invalid\0name', args: [] })).toBe(
      false
    );
  });
});
