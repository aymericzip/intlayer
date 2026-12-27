import { logger } from '@logger';
import { GitHubAppLinkModel } from '@schemas/githubAppLink.schema';
import type { Types } from 'mongoose';
import type { Project } from '@/types/project.types';
import { getGitHubTokenFromUser, hasPushAccess } from './github.service';

const REQUEST_TIMEOUT_MS = 10_000;

type InstallationAccess = { token: string; installationId: number };

type RepositoryName = { owner: string; repository: string };

const getFullName = ({ owner, repository }: RepositoryName): string =>
  `${owner}/${repository}`.toLowerCase();

const isGitHubAppConfigured = (): boolean =>
  Boolean(process.env.GITHUB_APP_URL && process.env.GITHUB_APP_SERVICE_SECRET);

/**
 * Asks the `apps/github-app` service for a token of the repository.
 *
 * @returns `null` when the app is not installed on it, or does not answer.
 */
const fetchInstallationAccess = async ({
  owner,
  repository,
}: RepositoryName): Promise<InstallationAccess | null> => {
  try {
    const response = await fetch(
      new URL('/installation-tokens', process.env.GITHUB_APP_URL),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GITHUB_APP_SERVICE_SECRET}`,
        },
        body: JSON.stringify({ owner, repository }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    );

    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`status ${response.status}`);

    return (await response.json()) as InstallationAccess;
  } catch (error) {
    logger.error(
      `GitHub App token request failed: ${(error as Error).message}`
    );
    return null;
  }
};

/**
 * Returns a GitHub App token for the repository of a project, `null` when the
 * project is not linked to it. See {@link linkGitHubApp}.
 */
export const getGitHubAppToken = async (
  projectId: string | Types.ObjectId,
  repository: RepositoryName
): Promise<string | null> => {
  if (!isGitHubAppConfigured()) return null;

  const link = await GitHubAppLinkModel.findOne({
    projectId,
    repositoryFullName: getFullName(repository),
  }).lean();

  if (!link) return null;

  const access = await fetchInstallationAccess(repository);

  // Another installation: the name may belong to someone else now
  return access?.installationId === link.installationId ? access.token : null;
};

export type LinkGitHubAppOptions = {
  projectId: string | Types.ObjectId;
  repository: Project['repository'] | null;
  /** User connecting the repository: their GitHub account gives the proof. */
  userId: string | Types.ObjectId;
};

/**
 * Lets a project use the GitHub App on its repository, once the user has
 * proven that they can push to it. The app can access the repositories of
 * every customer: without this check, naming one would be enough to write to
 * it.
 *
 * Only call it when the user acts on the repository connection themselves.
 * Linking from a side effect would let a project admin name a repository and
 * wait for a member who has access to it.
 */
export const linkGitHubApp = async ({
  projectId,
  repository,
  userId,
}: LinkGitHubAppOptions): Promise<void> => {
  if (!isGitHubAppConfigured() || repository?.provider !== 'github') return;

  try {
    const userToken = await getGitHubTokenFromUser(String(userId));

    if (
      !userToken ||
      !(await hasPushAccess(userToken, repository.owner, repository.repository))
    ) {
      return;
    }

    const access = await fetchInstallationAccess(repository);

    if (!access) return;

    await GitHubAppLinkModel.updateOne(
      { projectId },
      {
        $set: {
          repositoryFullName: getFullName(repository),
          installationId: access.installationId,
        },
      },
      { upsert: true }
    );
  } catch (error) {
    // The tokens of the members still work without the link
    logger.error(`GitHub App link failed: ${(error as Error).message}`);
  }
};
