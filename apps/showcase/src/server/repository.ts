/** Most `package.json` files read in a repository (root and workspaces). */
const MAX_PACKAGE_JSON_FILES = 20;

/** How long one GitHub request may take. */
const GITHUB_TIMEOUT_MILLISECONDS = 10_000;

/** Intlayer packages: `intlayer`, `@intlayer/*` and `<framework>-intlayer`. */
const INTLAYER_PACKAGE_PATTERN =
  /^(?:intlayer|@intlayer\/[\w-]+|[\w-]+-intlayer)$/;

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
] as const;

/** Intlayer packages found in a repository. */
export type RepositoryScan = {
  /** Whether a `package.json` of the repository uses Intlayer */
  isValid: boolean;
  /** Intlayer packages and their version ranges */
  packageDetails: Record<string, string>;
};

/**
 * Owner and name of a github.com repository URL, `null` for any other URL.
 *
 * @example parseGithubRepository('https://github.com/aymericzip/intlayer.git')
 * // { owner: 'aymericzip', repository: 'intlayer' }
 */
export const parseGithubRepository = (
  repositoryUrl: string
): { owner: string; repository: string } | null => {
  try {
    const { hostname, pathname } = new URL(repositoryUrl);

    if (hostname !== 'github.com' && hostname !== 'www.github.com') {
      return null;
    }

    const [owner, repository] = pathname
      .replace(/\.git\/?$/, '')
      .split('/')
      .filter(Boolean);

    return owner && repository ? { owner, repository } : null;
  } catch {
    return null;
  }
};

/**
 * The Intlayer packages a `package.json` depends on. Workspace ranges
 * (`workspace:*`) read as `latest`.
 */
export const extractIntlayerPackages = (
  packageJson: Record<string, unknown>
): Record<string, string> => {
  const packages: Record<string, string> = {};

  for (const field of DEPENDENCY_FIELDS) {
    const dependencies = packageJson[field];

    if (!dependencies || typeof dependencies !== 'object') continue;

    for (const [name, version] of Object.entries(dependencies)) {
      if (!INTLAYER_PACKAGE_PATTERN.test(name)) continue;

      const range = String(version);
      packages[name] = range.startsWith('workspace:') ? 'latest' : range;
    }
  }

  return packages;
};

const fetchGithub = (url: string): Promise<Response> =>
  fetch(url, {
    headers: {
      accept: 'application/vnd.github+json',
      // Optional: raises the limit from 60 to 5000 requests an hour
      ...(process.env.GITHUB_TOKEN
        ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {}),
    },
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MILLISECONDS),
  });

/**
 * Looks for Intlayer in the `package.json` files of a public GitHub
 * repository: one GitHub API call lists the files, which are then read from
 * raw.githubusercontent.com (not rate limited).
 *
 * @returns `null` when the URL is not a github.com repository, or when the
 * repository is private, missing or unreachable.
 */
export const scanRepository = async (
  repositoryUrl: string
): Promise<RepositoryScan | null> => {
  const githubRepository = parseGithubRepository(repositoryUrl);

  if (!githubRepository) return null;

  const repositoryPath = `${encodeURIComponent(githubRepository.owner)}/${encodeURIComponent(githubRepository.repository)}`;

  try {
    const treeResponse = await fetchGithub(
      `https://api.github.com/repos/${repositoryPath}/git/trees/HEAD?recursive=1`
    );

    if (!treeResponse.ok) return null;

    const { tree } = (await treeResponse.json()) as {
      tree: { path: string; type: string }[];
    };
    const packageJsonPaths = tree
      .filter(
        ({ path, type }) =>
          type === 'blob' &&
          (path === 'package.json' || path.endsWith('/package.json')) &&
          !path.includes('node_modules/')
      )
      .map(({ path }) => path)
      .slice(0, MAX_PACKAGE_JSON_FILES);

    const packageJsons = await Promise.allSettled(
      packageJsonPaths.map(async (path) => {
        const response = await fetchGithub(
          `https://raw.githubusercontent.com/${repositoryPath}/HEAD/${path.split('/').map(encodeURIComponent).join('/')}`
        );

        return response.ok
          ? ((await response.json()) as Record<string, unknown>)
          : {};
      })
    );

    const packageDetails: Record<string, string> = {};

    for (const packageJson of packageJsons) {
      if (packageJson.status === 'fulfilled') {
        Object.assign(
          packageDetails,
          extractIntlayerPackages(packageJson.value)
        );
      }
    }

    return { isValid: Object.keys(packageDetails).length > 0, packageDetails };
  } catch {
    return null;
  }
};
