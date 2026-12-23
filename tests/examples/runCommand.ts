import { closeSync, openSync } from 'node:fs';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LOG_TAIL_LENGTH = 6_000;
const IS_WINDOWS = process.platform === 'win32';

/**
 * Environment of the spawned commands: the one of a CI runner, without the
 * `NODE_ENV=test` that `bun test` sets and that would change what a build emits.
 */
const getCommandEnvironment = (
  variables: Record<string, string> = {}
): Record<string, string | undefined> => ({
  ...process.env,
  NODE_ENV: undefined,
  CI: 'true',
  NO_COLOR: '1',
  NEXT_TELEMETRY_DISABLED: '1',
  ...variables,
});

/** A spawned command whose output goes to a file. */
export type RunningCommand = {
  /** Resolves with the exit code. */
  exited: Promise<number>;
  /** Exit code, `null` while the command runs. */
  getExitCode: () => number | null;
  /** Last characters of the output, stderr included. */
  readLogTail: () => Promise<string>;
  /** Kills the command and every process it started. */
  stop: () => Promise<void>;
};

type SpawnOptions = {
  command: string[];
  cwd: string;
  environment?: Record<string, string>;
};

/** Kills a process and every process it started. */
const killProcessTree = async (processId: number): Promise<void> => {
  if (IS_WINDOWS) {
    // Fails when the process has already exited
    await Bun.spawn(['taskkill', '/pid', String(processId), '/T', '/F'], {
      stdout: 'ignore',
      stderr: 'ignore',
    }).exited;
    return;
  }

  try {
    process.kill(-processId, 'SIGKILL');
  } catch {
    // The whole group has already exited
  }
};

/** Starts a command, in its own process group where the system has them. */
export const spawnCommand = async ({
  command,
  cwd,
  environment,
}: SpawnOptions): Promise<RunningCommand> => {
  const logDirectory = await mkdtemp(join(tmpdir(), 'intlayer-example-'));
  const logPath = join(logDirectory, 'output.log');
  // Appending, so that both outputs share the file without overwriting
  const logFile = openSync(logPath, 'a');

  const subprocess = Bun.spawn(command, {
    cwd,
    env: getCommandEnvironment(environment),
    stdin: 'ignore',
    stdout: logFile,
    stderr: logFile,
    // Leads a process group, so `stop` also reaches the grandchildren
    detached: !IS_WINDOWS,
  });
  closeSync(logFile);

  return {
    exited: subprocess.exited,
    getExitCode: () => subprocess.exitCode,
    readLogTail: async () =>
      (await readFile(logPath, 'utf8')).slice(-LOG_TAIL_LENGTH),
    stop: async () => {
      await killProcessTree(subprocess.pid);
      await subprocess.exited;
    },
  };
};

/** Runs a command to its end, and throws with its output when it fails. */
export const runCommand = async (
  options: SpawnOptions & { timeoutMilliseconds: number }
): Promise<void> => {
  const runningCommand = await spawnCommand(options);
  const label = `\`${options.command.join(' ')}\``;

  const exitCode = await Promise.race([
    runningCommand.exited,
    Bun.sleep(options.timeoutMilliseconds).then(() => 'timeout' as const),
  ]);
  // Also ends the watchers and workers a build may leave behind
  await runningCommand.stop();

  if (exitCode === 0) return;

  const reason =
    exitCode === 'timeout'
      ? `did not finish within ${options.timeoutMilliseconds} ms`
      : `exited with code ${exitCode}`;
  throw new Error(
    `${label} ${reason}\n\n${await runningCommand.readLogTail()}`
  );
};
