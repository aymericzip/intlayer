import { simpleGit } from 'simple-git';

/** Git providers Intlayer Studio can connect a repository from. */
export type GitRepositoryProvider =
  | 'github'
  | 'gitlab'
  | 'bitbucket'
  | 'codeberg'
  | 'gitee';

/** Repository a git remote points to. */
export type GitRemoteRepository = {
  provider: GitRepositoryProvider;
  /** Owner, group path (GitLab sub-groups included) or workspace */
  owner: string;
  repository: string;
  /** Web URL of the repository */
  url: string;
  /** Self-managed GitLab instance (ex: https://gitlab.company.com) */
  instanceUrl?: string;
};

const HOST_PROVIDERS: Record<string, GitRepositoryProvider> = {
  'github.com': 'github',
  'gitlab.com': 'gitlab',
  'bitbucket.org': 'bitbucket',
  'codeberg.org': 'codeberg',
  'gitee.com': 'gitee',
};

/** Provider of a host; any host naming GitLab is taken as self-managed. */
const getHostProvider = (host: string): GitRepositoryProvider | undefined =>
  HOST_PROVIDERS[host] ?? (host.includes('gitlab') ? 'gitlab' : undefined);

/**
 * Parses an HTTPS, SSH (`ssh://`) or scp-like (`git@host:owner/repo.git`)
 * remote URL. Returns `null` for an unknown host or a malformed URL.
 */
export const parseGitRemoteUrl = (
  remoteUrl: string
): GitRemoteRepository | null => {
  const trimmedUrl = remoteUrl.trim();
  const scpLikeMatch = /^(?:[^@/\s]+@)?([^:/\s]+):(?!\/)(.+)$/.exec(trimmedUrl);

  let host: string;
  let path: string;

  if (scpLikeMatch && !trimmedUrl.includes('://')) {
    [, host, path] = scpLikeMatch as unknown as [string, string, string];
  } else {
    try {
      const url = new URL(trimmedUrl);
      host = url.hostname;
      path = url.pathname;
    } catch {
      return null;
    }
  }

  const provider = getHostProvider(host.toLowerCase());
  const segments = path
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.git$/, '')
    .split('/')
    .filter(Boolean);

  if (!provider || segments.length < 2) return null;

  // Only GitLab nests groups: elsewhere the path is exactly `owner/repo`
  if (provider !== 'gitlab' && segments.length !== 2) return null;

  const repository = segments[segments.length - 1] as string;
  const owner = segments.slice(0, -1).join('/');
  const isSelfManagedGitLab = provider === 'gitlab' && host !== 'gitlab.com';

  return {
    provider,
    owner,
    repository,
    url: `https://${host}/${owner}/${repository}`,
    ...(isSelfManagedGitLab && { instanceUrl: `https://${host}` }),
  };
};

/**
 * Detects the git provider hosting the project from its `origin` remote.
 *
 * @param projectRoot - A directory of the repository.
 * @returns The provider, or `undefined` without a remote or for an unknown host.
 */
export const detectGitProvider = async (
  projectRoot: string
): Promise<GitRepositoryProvider | undefined> => {
  try {
    const remoteUrl = await simpleGit(projectRoot).remote([
      'get-url',
      'origin',
    ]);

    return remoteUrl ? parseGitRemoteUrl(remoteUrl)?.provider : undefined;
  } catch {
    // Not a git repository, or no `origin` remote
    return undefined;
  }
};
