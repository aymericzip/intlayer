import { configurationFilesCandidates } from '@intlayer/config/node';
import { logger } from '@logger';
import type { RestEndpointMethodTypes } from '@octokit/rest';
import { Octokit } from '@octokit/rest';
import { AccountModel } from '@schemas/account.schema';

export type GitHubRepository =
  RestEndpointMethodTypes['repos']['listForAuthenticatedUser']['response']['data'][0];

export const getAuthorizationUrl = (
  redirectUri: string,
  login?: string
): string => {
  const clientId = process.env.GITHUB_CLIENT_ID;

  if (!clientId) {
    throw new Error('GitHub Client ID is not configured');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    scope: 'repo',
    state: 'github_oauth',
    redirect_uri: redirectUri,
  });

  if (login) {
    params.append('login', login);
  }

  return `https://github.com/login/oauth/authorize?${params.toString()}`;
};

export const exchangeCodeForToken = async (code: string): Promise<string> => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('GitHub OAuth credentials are not configured');
  }

  try {
    const response = await fetch(
      'https://github.com/login/oauth/access_token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub token exchange failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`GitHub token error: ${data.error_description}`);
    }

    return data.access_token;
  } catch (error) {
    logger.error('Error exchanging GitHub code for token:', error);
    throw error;
  }
};

export const getUserRepos = async (
  accessToken: string
): Promise<GitHubRepository[]> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
      visibility: 'all',
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    return data;
  } catch (error) {
    logger.error('Error fetching GitHub repositories:', error);
    throw error;
  }
};

/**
 * Check if valid intlayer configuration files exist in a repository (Recursively).
 * Returns an array of file paths found (e.g. ['intlayer.config.ts', 'apps/web/intlayer.config.js']).
 */
export const checkIntlayerConfig = async (
  accessToken: string,
  owner: string,
  repo: string,
  branch: string = 'main'
): Promise<string[]> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
    });

    // Use Git Tree API to get all files recursively
    // This allows finding configs in monorepos/subfolders
    const { data } = await octokit.rest.git.getTree({
      owner,
      repo,
      tree_sha: branch,
      recursive: 'true',
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    if (!data.tree || !Array.isArray(data.tree)) {
      return [];
    }

    // Filter files that match the configuration candidates
    // We check if the path ends with one of the candidate filenames
    const foundFiles = data.tree
      .filter((item) => {
        if (item.type !== 'blob' || !item.path) return false;
        return (configurationFilesCandidates as readonly string[]).some(
          (candidate) => item.path?.endsWith(candidate)
        );
      })
      .map((item) => item.path as string); // Return the full path (e.g., 'packages/app/intlayer.config.ts')

    return foundFiles;
  } catch (error: any) {
    // If branch doesn't exist or repo is empty
    if (error.status === 404 || error.status === 409) return [];

    logger.error('Error checking intlayer configuration:', error);
    return [];
  }
};

/**
 * Get repository file contents and decode it
 */
export const getRepositoryFileContents = async (
  accessToken: string,
  owner: string,
  repo: string,
  path: string,
  branch: string = 'main'
): Promise<string | null> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path,
      ref: branch,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    // Octokit types are union types (file | dir | submodule), we need to check if it's a file
    if (Array.isArray(data) || !('content' in data)) {
      throw new Error('Path points to a directory, not a file');
    }

    // GitHub returns content in base64, we must decode it to read the actual code
    const decodedContent = Buffer.from(data.content, 'base64').toString(
      'utf-8'
    );

    return decodedContent;
  } catch (error: any) {
    if (error.status === 404) return null;

    logger.error('Error fetching repository file contents:', error);
    throw error;
  }
};

export const getGitHubTokenFromUser = async (
  userId: string
): Promise<string | null> => {
  try {
    const account = await AccountModel.findOne({
      userId,
      providerId: 'github',
    });

    if (!account) {
      return null;
    }

    const accessToken = account.accessToken || account.access_token;

    return accessToken || null;
  } catch (error) {
    logger.error('Error retrieving GitHub token from DB:', error);
    return null;
  }
};

/**
 * Whether the owner of the token can push to the repository. A renamed
 * repository is refused: GitHub redirects its former name.
 */
export const hasPushAccess = async (
  accessToken: string,
  owner: string,
  repo: string
): Promise<boolean> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: { 'X-GitHub-Api-Version': '2026-03-10' },
    });
    const { data } = await octokit.rest.repos.get({ owner, repo });

    return (
      data.full_name.toLowerCase() === `${owner}/${repo}`.toLowerCase() &&
      data.permissions?.push === true
    );
  } catch (error) {
    logger.warn(`GitHub push access check failed: ${(error as Error).message}`);
    return false;
  }
};

/** Time left to GitHub to answer, in ms: an instance may be offline. */
const STAR_CHECK_TIMEOUT_MS = 3000;

/**
 * Whether the owner of the token starred the repository.
 *
 * @returns `null` when GitHub cannot tell (offline, revoked token…).
 */
export const isRepositoryStarred = async (
  accessToken: string,
  owner: string,
  repo: string
): Promise<boolean | null> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: { 'X-GitHub-Api-Version': '2026-03-10' },
    });

    // Answers 404 without a star
    await octokit.rest.activity.checkRepoIsStarredByAuthenticatedUser({
      owner,
      repo,
      request: { signal: AbortSignal.timeout(STAR_CHECK_TIMEOUT_MS) },
    });

    return true;
  } catch (error) {
    if ((error as { status?: number }).status === 404) return false;

    logger.warn(`GitHub star check failed: ${(error as Error).message}`);

    return null;
  }
};

/**
 * Check if a GitHub workflow file exists
 */
export const checkWorkflowFileExists = async (
  accessToken: string,
  owner: string,
  repo: string,
  filename: string,
  branch: string = 'main'
): Promise<boolean> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });
    await octokit.rest.repos.getContent({
      owner,
      repo,
      path: filename,
      ref: branch,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });
    return true;
  } catch (error: any) {
    if (error.status === 404) return false;
    logger.error('Error checking workflow file existence:', error);
    throw error;
  }
};

/**
 * Create or update a GitHub workflow file
 */
export const createWorkflowFile = async (
  accessToken: string,
  owner: string,
  repo: string,
  filename: string,
  content: string,
  branch: string = 'main',
  message: string = 'Add Intlayer CI workflow'
): Promise<void> => {
  try {
    const octokit = new Octokit({
      auth: accessToken,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
    });

    // Check if file exists to get SHA for update
    let sha: string | undefined;
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: filename,
        ref: branch,
        headers: {
          'X-GitHub-Api-Version': '2026-03-10',
        },
      });

      if (Array.isArray(data) || !('sha' in data)) {
        throw new Error('Path points to a directory, not a file');
      }

      sha = data.sha;
    } catch (error: any) {
      if (error.status !== 404) {
        throw error;
      }
      // File doesn't exist, will create new one
    }

    // Encode content to base64
    const encodedContent = Buffer.from(content, 'utf-8').toString('base64');

    await octokit.rest.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: filename,
      message,
      content: encodedContent,
      branch,
      headers: {
        'X-GitHub-Api-Version': '2026-03-10',
      },
      ...(sha && { sha }), // Include SHA if updating existing file
    });

    logger.info(
      `Successfully ${sha ? 'updated' : 'created'} workflow file ${filename} for ${owner}/${repo}`
    );
  } catch (error) {
    logger.error('Error creating/updating workflow file:', error);
    throw error;
  }
};
