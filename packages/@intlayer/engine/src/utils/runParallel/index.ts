import { spawn } from 'node:child_process';
import { delimiter, join } from 'node:path';
import { getSpawnCommand } from './getSpawnCommand';
import { killProcessTree } from './killProcessTree';

export type ParallelHandle = {
  /**
   * Terminate the child and its whole process tree.
   * @param signal Signal to send (default `SIGTERM`). Pass `SIGKILL` to force-kill
   *   a child that ignores graceful termination. Windows always force-kills.
   */
  kill: (signal?: NodeJS.Signals) => void;
  /** Resolves on a graceful stop, rejects with the `code` and `signal` otherwise. */
  result: Promise<void>;
  commandText: string;
};

export type RunParallelOptions = {
  /** Variables added to the environment of the process. */
  env?: Record<string, string>;
};

/** Signals asking a process to stop: ending on one of them is not a failure. */
const GRACEFUL_SIGNALS: NodeJS.Signals[] = [
  'SIGHUP',
  'SIGINT',
  'SIGQUIT',
  'SIGTERM',
];

const GRACEFUL_EXIT_CODES = [
  0,
  // Shell convention for the signals above: 128 + signal number
  129, 130, 131, 143,
  // Windows process stopped by Ctrl+C (STATUS_CONTROL_C_EXIT)
  0xc000013a,
];

const FORWARDED_SIGNALS = ['SIGINT', 'SIGTERM'] as const;

/** Environment where the binaries of the project (`node_modules/.bin`) resolve. */
const getChildEnvironment = (
  env: RunParallelOptions['env']
): NodeJS.ProcessEnv => {
  // Named `Path` on Windows
  const pathKey =
    Object.keys(process.env).find((key) => key.toLowerCase() === 'path') ??
    'PATH';
  const localBinaries = join(process.cwd(), 'node_modules', '.bin');

  return {
    ...process.env,
    ...env,
    [pathKey]: [localBinaries, process.env[pathKey]]
      .filter(Boolean)
      .join(delimiter),
  };
};

/**
 * Start a command next to the current process, and stop it along with it.
 *
 * Accepts either a command line (e.g. `'next start'`), run by the shell, or its
 * tokens (e.g. `['next', 'start']`).
 */
export const runParallel = (
  command?: string | string[],
  options: RunParallelOptions = {}
): ParallelHandle => {
  const commandText = Array.isArray(command) ? command.join(' ') : command;

  if (!command || !commandText?.trim()) throw new Error('Invalid command');

  const { file, args, shell } = getSpawnCommand(command);

  const child = spawn(file, args, {
    stdio: 'inherit',
    env: getChildEnvironment(options.env),
    shell,
    // Leads its own process group, so that the whole tree can be killed
    detached: process.platform !== 'win32',
  });

  const kill = (signal: NodeJS.Signals = 'SIGTERM') =>
    killProcessTree(child, signal);

  const handleExit = () => kill();

  const handleSignal = (signal: NodeJS.Signals) => {
    kill();
    process.off(signal, handleSignal);

    // Listening to a signal disables its default behavior: restore it, unless
    // another listener is in charge of the shutdown
    if (process.listenerCount(signal) === 0) process.kill(process.pid, signal);
  };

  const removeListeners = () => {
    process.off('exit', handleExit);
    for (const signal of FORWARDED_SIGNALS) process.off(signal, handleSignal);
  };

  process.on('exit', handleExit);
  for (const signal of FORWARDED_SIGNALS) process.on(signal, handleSignal);

  const result = new Promise<void>((resolve, reject) => {
    child.on('error', (error) => {
      // Also emitted when a signal cannot be sent to a running child
      if (child.pid === undefined) removeListeners();

      console.error(`[runParallel] Failed to start: ${error.message}`);
      reject(error);
    });

    child.on('exit', (code, signal) => {
      removeListeners();

      const isGraceful =
        (code !== null && GRACEFUL_EXIT_CODES.includes(code)) ||
        (signal !== null && GRACEFUL_SIGNALS.includes(signal));

      if (isGraceful) {
        resolve();
        return;
      }

      reject(
        Object.assign(new Error('Parallel process failed'), { code, signal })
      );
    });
  });

  return { kill, result, commandText };
};
