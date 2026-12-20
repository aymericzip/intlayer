import { delimiter, join } from 'node:path';
import { spawnPosix } from './spawnPosix';
import { spawnWin32 } from './spawnWin32';

export type ParallelHandle = {
  /**
   * Terminate the child and its whole process group.
   * @param signal Signal to send (default `SIGTERM`). Pass `SIGKILL` to force-kill
   *   a child that ignores graceful termination.
   */
  kill: (signal?: NodeJS.Signals) => void;
  result: Promise<any>;
  commandText: string;
};

export type RunParallelOptions = {
  /** Variables added to the environment of the process. */
  env?: Record<string, string>;
};

/**
 * Start a cross-platform parallel process using npm-run-all approach.
 * Accepts either a single string (e.g., 'next start') or an array of tokens (e.g., ['next', 'start']).
 */
export const runParallel = (
  proc?: string | string[],
  options: RunParallelOptions = {}
): ParallelHandle => {
  if (!proc || (Array.isArray(proc) && proc.length === 0))
    throw new Error('Invalid command');

  const commandText = Array.isArray(proc) ? proc.join(' ') : proc;

  const isArray = Array.isArray(proc);
  const command = isArray ? ((proc as string[])[0] ?? '') : commandText;
  const args = isArray ? (proc as string[]).slice(1) : [];

  // Ensure local binaries (node_modules/.bin) are resolvable
  const cwdBin = join(process.cwd(), 'node_modules', '.bin');
  const PATH_KEY =
    Object.keys(process.env).find((key) => key.toLowerCase() === 'path') ??
    'PATH';

  const extendedPath = [cwdBin, process.env[PATH_KEY] ?? '']
    .filter(Boolean)
    .join(delimiter);

  const childEnv = {
    ...process.env,
    ...options.env,
    [PATH_KEY]: extendedPath,
  } as NodeJS.ProcessEnv;

  const isWin = process.platform === 'win32';
  const spawnFunc = isWin ? spawnWin32 : spawnPosix;

  // Spawn options
  const spawnOptions = {
    cwd: process.cwd(),
    stdio: 'inherit' as const,
    env: childEnv,
    shell: isWin,
  };

  // Spawn the child process
  const child = isArray
    ? // If provided as a single string element that includes spaces, treat it like a shell command
      args.length === 0 && /\s/.test(command)
      ? isWin
        ? spawnFunc(
            process.env.ComSpec ?? 'cmd.exe',
            ['/d', '/s', '/c', command],
            spawnOptions
          )
        : spawnFunc(
            process.env.SHELL ?? '/bin/sh',
            ['-c', command],
            spawnOptions
          )
      : spawnFunc(command, args, spawnOptions)
    : isWin
      ? spawnFunc(
          process.env.ComSpec ?? 'cmd.exe',
          ['/d', '/s', '/c', commandText],
          spawnOptions
        )
      : spawnFunc(
          process.env.SHELL ?? '/bin/sh',
          ['-c', commandText],
          spawnOptions
        );

  const result = new Promise<void>((resolve, reject) => {
    child.on('error', (err) => {
      try {
        console.error(
          `[runParallel] Failed to start: ${err?.message ?? String(err)}`
        );
      } catch {}
      reject(err);
    });

    child.on('exit', (code, signal) => {
      // Treat common termination signals as graceful exits, not failures
      const gracefulSignals = ['SIGINT', 'SIGTERM', 'SIGQUIT', 'SIGHUP'];
      // Also treat shell-convention exit codes (128 + signal number) as graceful:
      // 129 = SIGHUP, 130 = SIGINT, 131 = SIGQUIT, 143 = SIGTERM
      const gracefulSignalCodes = new Set([129, 130, 131, 143]);
      if (
        code === 0 ||
        gracefulSignalCodes.has(code ?? -1) ||
        (signal && gracefulSignals.includes(signal))
      ) {
        resolve();
      } else {
        reject(
          Object.assign(new Error('Parallel process failed'), { code, signal })
        );
      }
    });
  });

  const kill = (signal: NodeJS.Signals = 'SIGTERM') => {
    try {
      child.kill(signal);
    } catch {
      // Best effort
    }
  };

  const handleExit = () => kill();

  const handleSigInt = () => {
    kill();
    process.off('SIGINT', handleSigInt);
    process.kill(process.pid, 'SIGINT'); // Propagate to allow natural shutdown
  };

  const handleSigTerm = () => {
    kill();
    process.off('SIGTERM', handleSigTerm);
    process.kill(process.pid, 'SIGTERM'); // Propagate to allow natural shutdown
  };

  process.on('exit', handleExit);
  process.on('SIGINT', handleSigInt);
  process.on('SIGTERM', handleSigTerm);

  child.on('exit', () => {
    process.off('exit', handleExit);
    process.off('SIGINT', handleSigInt);
    process.off('SIGTERM', handleSigTerm);
  });

  return { kill, result, commandText };
};
