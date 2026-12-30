import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { platform } from 'node:os';

/** Long enough for a cold PowerShell start, short enough not to look stuck. */
const COMMAND_TIMEOUT_MS = 5000;

type FocusCommand = { file: string; args: string[] };

type FocusContext = {
  environment: NodeJS.ProcessEnv;
  osPlatform: NodeJS.Platform;
  /** Identifiers of the running process and its ancestors, closest first. */
  processIds: number[];
};

/**
 * PowerShell script activating the window hosting `processId`: the owner of
 * the console (Windows Terminal, conhost), or else the closest ancestor with a
 * window (VS Code, Warp...).
 *
 * Windows only lets the process that received the last input change the
 * foreground window, hence the simulated Alt key press.
 */
const getWindowsFocusScript = (processId: number): string => `
$ErrorActionPreference = 'Stop'
Add-Type -Namespace Intlayer -Name Window -MemberDefinition '
[DllImport("kernel32.dll")] public static extern IntPtr GetConsoleWindow();
[DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr window, uint flags);
[DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr window);
[DllImport("user32.dll")] public static extern bool IsIconic(IntPtr window);
[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr window, int command);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr window);
[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr info);
'
$window = [Intlayer.Window]::GetAncestor([Intlayer.Window]::GetConsoleWindow(), 3)
if (-not [Intlayer.Window]::IsWindowVisible($window)) {
  $window = [IntPtr]::Zero
  $current = ${processId}
  while ($current -and $window -eq [IntPtr]::Zero) {
    $process = Get-Process -Id $current -ErrorAction SilentlyContinue
    if (-not $process -or $process.ProcessName -eq 'explorer') { break }
    $window = $process.MainWindowHandle
    $current = (Get-CimInstance Win32_Process -Filter ('ProcessId=' + $current)).ParentProcessId
  }
}
if ($window -eq [IntPtr]::Zero) { exit 1 }
if ([Intlayer.Window]::IsIconic($window)) { [void][Intlayer.Window]::ShowWindow($window, 9) }
[Intlayer.Window]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
[Intlayer.Window]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
if (-not [Intlayer.Window]::SetForegroundWindow($window)) { exit 1 }
`;

/** Commands focusing the terminal, to try in order until one succeeds. */
export const getFocusTerminalCommands = ({
  environment,
  osPlatform,
  processIds,
}: FocusContext): FocusCommand[] => {
  // Over SSH the terminal is on another machine, and tmux keeps the
  // environment of the terminal that started its server
  if (environment.SSH_CONNECTION || environment.TMUX) return [];

  if (osPlatform === 'darwin') {
    const bundleIdentifier = environment.__CFBundleIdentifier;

    return bundleIdentifier
      ? [{ file: 'open', args: ['-b', bundleIdentifier] }]
      : [];
  }

  if (osPlatform === 'win32') {
    const [processId] = processIds;

    return processId
      ? [
          {
            file: 'powershell.exe',
            args: [
              '-NoProfile',
              '-NonInteractive',
              '-Command',
              getWindowsFocusScript(processId),
            ],
          },
        ]
      : [];
  }

  // Both tools talk to an X server: Wayland has no equivalent
  if (osPlatform !== 'linux' || !environment.DISPLAY) return [];

  const windowId = environment.WINDOWID;

  return [
    ...(windowId
      ? [
          { file: 'xdotool', args: ['windowactivate', windowId] },
          { file: 'wmctrl', args: ['-i', '-a', windowId] },
        ]
      : []),
    ...processIds.map((processId) => ({
      file: 'xdotool',
      args: [
        'search',
        '--onlyvisible',
        '--pid',
        String(processId),
        'windowactivate',
      ],
    })),
  ];
};

/** Reads the ancestors from `/proc`: only Linux needs more than the process. */
const getProcessIds = (osPlatform: NodeJS.Platform): number[] => {
  const processIds = [process.pid];

  if (osPlatform !== 'linux') return processIds;

  try {
    let parentId = process.ppid;

    while (parentId > 1) {
      processIds.push(parentId);
      const stat = readFileSync(`/proc/${parentId}/stat`, 'utf8');
      // `pid (name) state ppid ...`, where the name can hold parentheses
      parentId = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
    }
  } catch {
    // Keep the ancestors found so far
  }

  return processIds;
};

/** Runs a command, resolving to whether it succeeded. Never rejects. */
export const runFocusCommand = ({
  file,
  args,
}: FocusCommand): Promise<boolean> =>
  new Promise((resolve) => {
    try {
      execFile(file, args, { timeout: COMMAND_TIMEOUT_MS }, (error) =>
        resolve(!error)
      );
    } catch {
      resolve(false);
    }
  });

/**
 * Brings the window of the terminal back to the front. Best effort: does
 * nothing when the system does not allow it, and never rejects.
 *
 * To await before exiting: Windows looks the terminal up from this process.
 */
export const focusTerminal = async (): Promise<void> => {
  const osPlatform = platform();
  const commands = getFocusTerminalCommands({
    environment: process.env,
    osPlatform,
    processIds: getProcessIds(osPlatform),
  });

  for (const command of commands) {
    if (await runFocusCommand(command)) return;
  }
};
