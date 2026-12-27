import { Octokit } from '@octokit/rest';
import type { GitHubAppConfig } from '../config';
import { createAppToken } from './appToken';

const GITHUB_API_VERSION = '2026-03-10';

export type RepositoryReference = {
  owner: string;
  repository: string;
};

export type InstallationAccess = {
  /** Token limited to the repository, valid for one hour. */
  token: string;
  expiresAt: string;
  installationId: number;
};

type AppCredentials = Pick<GitHubAppConfig, 'appId' | 'privateKey'>;

/** Whether GitHub answered the request with the given status. */
export const isGitHubStatus = (error: unknown, status: number): boolean =>
  (error as { status?: number } | undefined)?.status === status;

/** Creates a client of the GitHub API. */
export const createGitHubClient = (token: string): Octokit =>
  new Octokit({
    auth: token,
    headers: { 'X-GitHub-Api-Version': GITHUB_API_VERSION },
  });

/**
 * Returns a token limited to one repository.
 *
 * @returns `null` when the app is not installed on the repository, or when its
 * installation is suspended.
 */
export const getInstallationAccess = async (
  { appId, privateKey }: AppCredentials,
  { owner, repository }: RepositoryReference
): Promise<InstallationAccess | null> => {
  const appClient = createGitHubClient(createAppToken(appId, privateKey));

  try {
    const { data: installation } =
      await appClient.rest.apps.getRepoInstallation({
        owner,
        repo: repository,
      });

    if (installation.suspended_at) return null;

    const { data: access } =
      await appClient.rest.apps.createInstallationAccessToken({
        installation_id: installation.id,
        repositories: [repository],
      });

    return {
      token: access.token,
      expiresAt: access.expires_at,
      installationId: installation.id,
    };
  } catch (error) {
    if (isGitHubStatus(error, 404)) return null;
    throw error;
  }
};
