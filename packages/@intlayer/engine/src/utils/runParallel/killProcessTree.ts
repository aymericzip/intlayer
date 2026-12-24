import { type ChildProcess, spawnSync } from 'node:child_process';

/**
 * Kills a process and its descendants.
 *
 * Synchronous, so it can run while the current process is exiting. On POSIX,
 * the process must be spawned `detached`, to lead its own process group.
 * Windows has no signals: the tree is always killed forcibly.
 */
export const killProcessTree = (
  child: ChildProcess,
  signal: NodeJS.Signals
): void => {
  if (child.pid === undefined) return;

  if (process.platform === 'win32') {
    const { error } = spawnSync(
      'taskkill',
      ['/F', '/T', '/PID', String(child.pid)],
      { stdio: 'ignore', windowsHide: true }
    );

    if (error) child.kill(signal);
    return;
  }

  try {
    // A negative pid targets the whole process group
    process.kill(-child.pid, signal);
  } catch {
    // The group is already gone
    child.kill(signal);
  }
};
