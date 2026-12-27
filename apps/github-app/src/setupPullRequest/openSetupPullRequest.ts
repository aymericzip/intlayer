import { type CIPipelineFile, getCIPipelines } from '@intlayer/engine/cli';
import type { Octokit } from '@octokit/rest';
import {
  isGitHubStatus,
  type RepositoryReference,
} from '../github/installationAccess';
import { resolveWorkflowContext } from './resolveWorkflowContext';

export const SETUP_BRANCH = 'intlayer/setup-ci';
const COMMIT_MESSAGE = 'ci: add Intlayer workflows';

export type SetupPullRequestResult =
  | { status: 'created'; url: string }
  | {
      status:
        | 'already-proposed'
        | 'already-configured'
        | 'no-intlayer-config'
        | 'fork-or-archived';
    };

const getPullRequestBody = (
  files: CIPipelineFile[],
  { owner, repository }: RepositoryReference
): string => `This repository uses [Intlayer](https://intlayer.org). This pull request adds:

${files.map(({ filePath }) => `- \`${filePath}\``).join('\n')}

- **Intlayer Fill** translates the content changed by a pull request and commits the result to its branch.
- **Intlayer Test** fails a pull request when a required locale is missing translations.

### Before merging

\`Intlayer Fill\` needs an AI key. Until you add one, the translation step is skipped and the workflow stays green. Add \`AI_API_KEY\` in the [Actions secrets](https://github.com/${owner}/${repository}/settings/secrets/actions), or use your Intlayer Studio access keys as described in the workflow file.

### Not interested?

Close this pull request: it will not be opened again.
`;

/** Paths of every file of the branch. Empty for a repository without commit. */
const listRepositoryPaths = async (
  client: Octokit,
  { owner, repository }: RepositoryReference,
  commitSha: string
): Promise<string[]> => {
  const { data } = await client.rest.git.getTree({
    owner,
    repo: repository,
    tree_sha: commitSha,
    recursive: 'true',
  });

  return data.tree
    .filter(({ type }) => type === 'blob')
    .map(({ path }) => path);
};

const getDefaultBranchHead = async (
  client: Octokit,
  { owner, repository }: RepositoryReference,
  defaultBranch: string
): Promise<string | null> => {
  try {
    const { data } = await client.rest.git.getRef({
      owner,
      repo: repository,
      ref: `heads/${defaultBranch}`,
    });

    return data.object.sha;
  } catch (error) {
    // 409: the repository has no commit yet
    if (isGitHubStatus(error, 404) || isGitHubStatus(error, 409)) return null;
    throw error;
  }
};

/** Points the setup branch to the commit, replacing a leftover one. */
const setSetupBranch = async (
  client: Octokit,
  { owner, repository }: RepositoryReference,
  commitSha: string
): Promise<void> => {
  try {
    await client.rest.git.createRef({
      owner,
      repo: repository,
      ref: `refs/heads/${SETUP_BRANCH}`,
      sha: commitSha,
    });
  } catch (error) {
    if (!isGitHubStatus(error, 422)) throw error;

    await client.rest.git.updateRef({
      owner,
      repo: repository,
      ref: `heads/${SETUP_BRANCH}`,
      sha: commitSha,
      force: true,
    });
  }
};

/**
 * Opens a pull request adding the `fill` and `test` workflows of
 * `intlayer init ci`. Proposed once per repository: a closed pull request is
 * a refusal. The files that already exist are left untouched.
 */
export const openSetupPullRequest = async (
  client: Octokit,
  reference: RepositoryReference
): Promise<SetupPullRequestResult> => {
  const { owner, repository } = reference;
  const repo = { owner, repo: repository };

  const { data: repositoryDetails } = await client.rest.repos.get(repo);

  // A fork carries the configuration of its parent, an archive is read-only
  if (repositoryDetails.fork || repositoryDetails.archived) {
    return { status: 'fork-or-archived' };
  }

  const defaultBranch = repositoryDetails.default_branch;
  const headSha = await getDefaultBranchHead(client, reference, defaultBranch);

  if (!headSha) return { status: 'no-intlayer-config' };

  const paths = await listRepositoryPaths(client, reference, headSha);

  const readFile = async (path: string): Promise<string | null> => {
    if (!paths.includes(path)) return null;

    const { data } = await client.rest.repos.getContent({
      ...repo,
      path,
      ref: headSha,
    });

    return !Array.isArray(data) && 'content' in data
      ? Buffer.from(data.content, 'base64').toString('utf-8')
      : null;
  };

  const context = await resolveWorkflowContext(paths, readFile);

  if (!context) return { status: 'no-intlayer-config' };

  const missingFiles = getCIPipelines(
    'github',
    context.packageManager,
    context.options
  ).filter(({ filePath }) => !paths.includes(filePath));

  if (missingFiles.length === 0) return { status: 'already-configured' };

  const { data: previousPullRequests } = await client.rest.pulls.list({
    ...repo,
    head: `${owner}:${SETUP_BRANCH}`,
    state: 'all',
    per_page: 1,
  });

  if (previousPullRequests.length > 0) return { status: 'already-proposed' };

  const { data: headCommit } = await client.rest.git.getCommit({
    ...repo,
    commit_sha: headSha,
  });
  const { data: tree } = await client.rest.git.createTree({
    ...repo,
    base_tree: headCommit.tree.sha,
    tree: missingFiles.map(({ filePath, content }) => ({
      path: filePath,
      mode: '100644',
      type: 'blob',
      content,
    })),
  });
  const { data: commit } = await client.rest.git.createCommit({
    ...repo,
    message: COMMIT_MESSAGE,
    tree: tree.sha,
    parents: [headSha],
  });

  await setSetupBranch(client, reference, commit.sha);

  const { data: pullRequest } = await client.rest.pulls.create({
    ...repo,
    head: SETUP_BRANCH,
    base: defaultBranch,
    title: COMMIT_MESSAGE,
    body: getPullRequestBody(missingFiles, reference),
  });

  return { status: 'created', url: pullRequest.html_url };
};
