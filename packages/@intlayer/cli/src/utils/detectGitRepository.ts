import { spawnSync } from 'node:child_process';
import { relative, sep } from 'node:path';
import { searchConfigurationFile } from '@intlayer/config/node';
import {
  type GitRemoteRepository,
  parseGitRemoteUrl,
} from '@intlayer/engine/cli';

/** Local repository of the project, as sent to the CMS login page. */
export type DetectedGitRepository = GitRemoteRepository & {
  /** Checked-out branch */
  branch?: string;
  /** Intlayer configuration file, relative to the repository root (posix) */
  configFilePath?: string;
};

/** Output of a git command, `undefined` when it fails. */
const runGit = (cwd: string, args: string[]): string | undefined => {
  const result = spawnSync('git', args, { cwd, encoding: 'utf-8' });

  if (result.status !== 0) return undefined;

  return result.stdout.trim() || undefined;
};

/**
 * Detects the hosted repository of the project from its `origin` remote,
 * with the checked-out branch and the config file path in the repository.
 * Returns `null` outside a git repository or for an unsupported host.
 */
export const detectGitRepository = (
  projectRoot: string
): DetectedGitRepository | null => {
  const remoteUrl = runGit(projectRoot, ['remote', 'get-url', 'origin']);
  const remote = remoteUrl ? parseGitRemoteUrl(remoteUrl) : null;

  if (!remote) return null;

  const branch = runGit(projectRoot, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const gitRoot = runGit(projectRoot, ['rev-parse', '--show-toplevel']);
  const { configurationFilePath } = searchConfigurationFile(projectRoot);

  return {
    ...remote,
    // A detached HEAD has no branch to connect
    branch: branch && branch !== 'HEAD' ? branch : undefined,
    configFilePath:
      gitRoot && configurationFilePath
        ? relative(gitRoot, configurationFilePath).split(sep).join('/')
        : undefined,
  };
};
