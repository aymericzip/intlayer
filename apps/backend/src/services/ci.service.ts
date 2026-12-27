import { logger } from '@logger';
import type { Types } from 'mongoose';
import type { Project } from '@/types/project.types';
import * as bitbucketService from './bitbucket.service';
import {
  CODEBERG_WORKFLOW_FILENAME,
  codebergService,
} from './codeberg.service';
import type { ForgeService } from './forge.service';
import { GITEE_PIPELINE_FILENAME, giteeService } from './gitee.service';
import * as githubService from './github.service';
import { getGitHubAppToken } from './githubApp.service';
import * as gitlabService from './gitlab.service';
import { getProjectById } from './project.service';

export const GITHUB_WORKFLOW_FILENAME = '.github/workflows/intlayer-cms.yml';
export const GITLAB_PIPELINE_FILENAME = '.gitlab-ci.yml';
export const BITBUCKET_PIPELINE_FILENAME = 'bitbucket-pipelines.yml';

export const GITHUB_TEMPLATE = `name: Intlayer Studio Update
on:
  repository_dispatch:
    types: [intlayer_cms_update]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
`;

export const GITLAB_TEMPLATE = `stages:
  - build

intlayer_cms_update:
  stage: build
  only:
    - triggers
  script:
    - npm ci
    - npm run build
`;

export const BITBUCKET_TEMPLATE = `pipelines:
  custom:
    intlayer-cms-update:
      - step:
          name: Build
          script:
            - npm ci
            - npm run build
`;

export const CODEBERG_TEMPLATE = `name: Intlayer Studio Update
on:
  workflow_dispatch:
jobs:
  build:
    runs-on: codeberg-tiny
    container:
      image: node:lts
    steps:
      - uses: https://code.forgejo.org/actions/checkout@v4
      - run: npm ci
      - run: npm run build
`;

/** Gitee Go pipeline, run manually from the Gitee pipeline page. */
export const GITEE_TEMPLATE = `version: '1.0'
name: intlayer-cms-update
displayName: Intlayer Studio Update
triggers:
  trigger: manual
stages:
  - name: build
    displayName: Build
    strategy: naturally
    trigger: auto
    steps:
      - step: build@nodejs
        name: build_nodejs
        displayName: Build
        nodeVersion: 20.10.0
        commands:
          - npm ci
          - npm run build
`;

/** CI file installed in the repositories of each Gitea-compatible forge. */
const FORGE_CI_FILES = {
  codeberg: {
    service: codebergService,
    path: CODEBERG_WORKFLOW_FILENAME,
    content: CODEBERG_TEMPLATE,
  },
  gitee: {
    service: giteeService,
    path: GITEE_PIPELINE_FILENAME,
    content: GITEE_TEMPLATE,
  },
} as const satisfies Record<
  'codeberg' | 'gitee',
  { service: ForgeService; path: string; content: string }
>;

export type CIStatus = {
  exists: boolean;
  content: string;
  path: string;
  fileUrl?: string;
  allowAutoPush: boolean;
};

/**
 * Get the best available token for CI operations on a repository.
 * Prefers the GitHub App linked to the project, then the repo-scoped token
 * stored on the repository connection, and falls back to the social login token of `userId` from the account collection.
 */
export const getProviderToken = async (
  projectId: string | Types.ObjectId,
  repository: NonNullable<Project['repository']>,
  userId?: string | Types.ObjectId
): Promise<string | null> => {
  // 0. The GitHub App does not depend on the account of a member
  if (repository.provider === 'github') {
    const appToken = await getGitHubAppToken(projectId, repository);

    if (appToken) return appToken;
  }

  // 1. Prefer the repo-scoped token stored on the repository (has write access).
  // Read from the DB: API-mapped projects (session) never carry the token.
  const storedProject = await getProjectById(projectId);
  const repositoryToken = storedProject.repository?.token;

  if (repositoryToken) {
    return repositoryToken;
  }

  if (!userId) return null;

  // 2. Fall back to the social login token from Better Auth account collection
  const userIdStr = String(userId);
  switch (repository.provider) {
    case 'github':
      return githubService.getGitHubTokenFromUser(userIdStr);
    case 'gitlab':
      // `instanceUrl` is chosen by a project admin: never send it the
      // gitlab.com token of another member
      return gitlabService.isDefaultGitLabInstance(repository.instanceUrl)
        ? gitlabService.getGitLabTokenFromUser(userIdStr)
        : null;
    case 'bitbucket':
      return bitbucketService.getBitbucketTokenFromUser(userIdStr);
    case 'codeberg':
    case 'gitee':
      return FORGE_CI_FILES[repository.provider].service.getTokenFromUser(
        userIdStr
      );
    default:
      return null;
  }
};

/**
 * Get CI configuration status for a project
 */
export const getCIStatus = async (
  project: Project,
  userId: string | Types.ObjectId
): Promise<CIStatus> => {
  const { repository } = project;

  if (!repository) {
    throw new Error('Project is not connected to a repository.');
  }

  const accessToken = await getProviderToken(project.id, repository, userId);

  if (!accessToken) {
    throw new Error(
      `No valid ${repository.provider} OAuth token found for the current user. Please reconnect your ${repository.provider} account.`
    );
  }

  const branch = repository.branch || 'main';
  const { provider } = repository;

  try {
    switch (provider) {
      case 'github': {
        const { owner, repository: repoName } = repository;
        const filename = GITHUB_WORKFLOW_FILENAME;
        const exists = await githubService.checkWorkflowFileExists(
          accessToken,
          owner,
          repoName,
          filename,
          branch
        );

        const content = GITHUB_TEMPLATE;
        const fileUrl = `https://github.com/${owner}/${repoName}/blob/${branch}/${filename}`;

        return {
          exists,
          content,
          path: filename,
          fileUrl,
          allowAutoPush: true, // GitHub allows file creation via API
        };
      }

      case 'gitlab': {
        const { projectId, instanceUrl } = repository;
        if (!projectId) {
          throw new Error('GitLab project ID is required.');
        }

        const filename = GITLAB_PIPELINE_FILENAME;
        const exists = await gitlabService.checkPipelineFileExists(
          accessToken,
          projectId,
          filename,
          branch,
          instanceUrl
        );

        const content = GITLAB_TEMPLATE;
        const baseUrl = instanceUrl || 'https://gitlab.com';
        const fileUrl = `${baseUrl}/${repository.owner}/${repository.repository}/-/blob/${branch}/${filename}`;

        return {
          exists,
          content,
          path: filename,
          fileUrl,
          allowAutoPush: true, // GitLab allows file creation via API
        };
      }

      case 'bitbucket': {
        const { workspace, repository: repoSlug } = repository;
        const filename = BITBUCKET_PIPELINE_FILENAME;
        const exists = await bitbucketService.checkPipelineFileExists(
          accessToken,
          workspace,
          repoSlug,
          filename,
          branch
        );

        const content = BITBUCKET_TEMPLATE;
        const fileUrl = `https://bitbucket.org/${workspace}/${repoSlug}/src/${branch}/${filename}`;

        return {
          exists,
          content,
          path: filename,
          fileUrl,
          allowAutoPush: true, // Created through the source API
        };
      }

      case 'codeberg':
      case 'gitee': {
        const { owner, repository: repoName } = repository;
        const { service, path, content } = FORGE_CI_FILES[provider];
        const exists = await service.fileExists(
          accessToken,
          owner,
          repoName,
          path,
          branch
        );

        return {
          exists,
          content,
          path,
          fileUrl: service.getFileUrl(owner, repoName, branch, path),
          allowAutoPush: true, // Created through the contents API
        };
      }

      default:
        throw new Error(`Unsupported repository provider: ${provider}`);
    }
  } catch (error) {
    logger.error('Error getting CI status:', error);
    throw error;
  }
};

/**
 * Install CI configuration file in the repository
 */
export const installCI = async (
  project: Project,
  userId: string | Types.ObjectId
): Promise<void> => {
  const { repository } = project;

  if (!repository) {
    throw new Error('Project is not connected to a repository.');
  }

  const accessToken = await getProviderToken(project.id, repository, userId);

  if (!accessToken) {
    throw new Error(
      `No valid ${repository.provider} OAuth token found for the current user. Please reconnect your ${repository.provider} account.`
    );
  }

  const branch = repository.branch || 'main';
  const { provider: installProvider } = repository;

  try {
    switch (installProvider) {
      case 'github': {
        const { owner, repository: repoName } = repository;
        await githubService.createWorkflowFile(
          accessToken,
          owner,
          repoName,
          GITHUB_WORKFLOW_FILENAME,
          GITHUB_TEMPLATE,
          branch,
          'Add Intlayer Studio workflow'
        );
        break;
      }

      case 'gitlab': {
        const { projectId, instanceUrl } = repository;
        if (!projectId) {
          throw new Error('GitLab project ID is required.');
        }

        await gitlabService.createPipelineFile(
          accessToken,
          projectId,
          GITLAB_PIPELINE_FILENAME,
          GITLAB_TEMPLATE,
          branch,
          instanceUrl,
          'Add Intlayer Studio pipeline'
        );
        break;
      }

      case 'bitbucket': {
        const { workspace, repository: repoSlug } = repository;
        await bitbucketService.createPipelineFile(
          accessToken,
          workspace,
          repoSlug,
          BITBUCKET_PIPELINE_FILENAME,
          BITBUCKET_TEMPLATE,
          branch,
          'Add Intlayer Studio pipeline'
        );
        break;
      }

      case 'codeberg':
      case 'gitee': {
        const { owner, repository: repoName } = repository;
        const { service, path, content } = FORGE_CI_FILES[installProvider];

        await service.createOrUpdateFile(
          accessToken,
          owner,
          repoName,
          path,
          content,
          branch,
          'Add Intlayer Studio workflow'
        );
        break;
      }

      default:
        throw new Error(`Unsupported repository provider: ${installProvider}`);
    }

    logger.info(
      `Successfully installed CI configuration for project ${project.id}`
    );
  } catch (error) {
    logger.error('Error installing CI configuration:', error);
    throw error;
  }
};
