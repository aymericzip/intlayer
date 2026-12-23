import { posix } from 'node:path';
import type { ComponentContext } from '@intlayer/ai';
import { createComponentContext } from '@intlayer/engine/utils';
import { logger } from '@logger';
import { getProviderToken } from '@services/ci.service';
import {
  type GitRepositoryClient,
  getGitRepositoryClient,
} from '@services/sourceSync/gitRepository';
import {
  getRepositoryBaseDir,
  resolveRepositoryPath,
} from '@services/sourceSync/repositoryPath';
import type { Dictionary } from '@/types/dictionary.types';
import type { Project } from '@/types/project.types';

/**
 * Files read as components. `componentFilePath` is set by whoever pushes the
 * dictionary, so other repository files (env, configs…) are never sent.
 */
const COMPONENT_EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.vue',
  '.svelte',
  '.astro',
]);

/** Reads the component of a dictionary, `undefined` when there is none. */
export type ComponentContextLoader = (
  dictionary: Pick<Dictionary, 'componentFilePath'>
) => Promise<ComponentContext | undefined>;

/**
 * Creates the loader reading, from the connected repository (any provider),
 * the component a compiler-extracted dictionary comes from. It gives the
 * translations of Studio the same context as `intlayer fill`.
 *
 * The context is optional: a missing repository, token or file never fails the
 * translation. Each file is fetched once per loader, so create one per job.
 *
 * @param project - The project of the dictionaries.
 * @param userId - User whose git provider login is used when the repository
 * has no token.
 */
export const createComponentContextLoader = (
  project: Pick<Project, 'id' | 'repository' | 'webhooks'>,
  userId?: string
): ComponentContextLoader => {
  const { repository } = project;

  if (!repository || project.webhooks?.includeComponentContext === false) {
    return async () => undefined;
  }

  let clientPromise: Promise<GitRepositoryClient | undefined> | undefined;
  const contextByPath = new Map<
    string,
    Promise<ComponentContext | undefined>
  >();

  const loadClient = async (): Promise<GitRepositoryClient | undefined> => {
    const accessToken = await getProviderToken(project.id, repository, userId);

    if (!accessToken) {
      logger.warn(
        `No ${repository.provider} token for project ${project.id}: translating without component context`
      );
      return undefined;
    }

    return getGitRepositoryClient(repository, accessToken);
  };

  const loadContext = async (
    componentFilePath: string
  ): Promise<ComponentContext | undefined> => {
    const repositoryPath = resolveRepositoryPath(
      getRepositoryBaseDir(repository),
      componentFilePath
    );

    if (
      !repositoryPath ||
      !COMPONENT_EXTENSIONS.has(posix.extname(repositoryPath).toLowerCase())
    ) {
      return undefined;
    }

    try {
      clientPromise ??= loadClient();
      const client = await clientPromise;
      const sourceCode = await client?.readFile(
        repositoryPath,
        repository.branch
      );

      if (!sourceCode) return undefined;

      return createComponentContext(componentFilePath, sourceCode)
        ?.componentContext;
    } catch (error) {
      logger.warn(
        `Could not read "${repositoryPath}" from ${repository.provider}: translating without component context`,
        error
      );
      return undefined;
    }
  };

  return async ({ componentFilePath }) => {
    if (!componentFilePath) return undefined;

    const context =
      contextByPath.get(componentFilePath) ?? loadContext(componentFilePath);
    contextByPath.set(componentFilePath, context);

    return context;
  };
};
