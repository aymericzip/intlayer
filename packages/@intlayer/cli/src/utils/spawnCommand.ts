import {
  type ChildProcess,
  type SpawnOptions,
  type SpawnSyncOptions,
  spawn,
  spawnSync,
} from 'node:child_process';

/** Exit code cmd.exe returns when the command is not recognized. */
const WINDOWS_COMMAND_NOT_FOUND_EXIT_CODE = 9009;

/** Characters that never need quoting for cmd.exe. */
const SAFE_WINDOWS_ARGUMENT_PATTERN = /^[\w@+=:,./\\-]+$/;

const isWindows = (): boolean => process.platform === 'win32';

/**
 * Quotes an argument for a cmd.exe command line; plain tokens are kept as is.
 *
 * @example quoteWindowsArgument('my project') // '"my project"'
 */
export const quoteWindowsArgument = (argument: string): string =>
  SAFE_WINDOWS_ARGUMENT_PATTERN.test(argument)
    ? argument
    : `"${argument.replaceAll('"', '""')}"`;

/** Builds the cmd.exe command line running `command` with `args`. */
export const toWindowsCommandLine = (command: string, args: string[]): string =>
  [command, ...args].map(quoteWindowsArgument).join(' ');

/**
 * `spawn` that also runs Windows `.cmd` shims (`npx`, `pnpm`, `yarn`), which
 * Node only starts through a shell.
 *
 * On Windows a missing command does not emit `error`: the shell exits with a
 * code that `isCommandNotFoundExitCode` recognizes.
 */
export const spawnCommand = (
  command: string,
  args: string[],
  options: SpawnOptions = {}
): ChildProcess =>
  isWindows()
    ? spawn(toWindowsCommandLine(command, args), { ...options, shell: true })
    : spawn(command, args, options);

/** Synchronous counterpart of `spawnCommand`. */
export const spawnCommandSync = (
  command: string,
  args: string[],
  options: SpawnSyncOptions = {}
): ReturnType<typeof spawnSync> =>
  isWindows()
    ? spawnSync(toWindowsCommandLine(command, args), {
        ...options,
        shell: true,
      })
    : spawnSync(command, args, options);

/** Whether a `spawnCommand` exit code means the command was not found. */
export const isCommandNotFoundExitCode = (exitCode: number | null): boolean =>
  isWindows() && exitCode === WINDOWS_COMMAND_NOT_FOUND_EXIT_CODE;
