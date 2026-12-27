import {
  CI_NODE_IMAGE,
  type CIPipelineFile,
  type CIPipelineOptions,
  DEFAULT_CI_AI_MODEL,
  DEFAULT_CI_AI_PROVIDER,
  getCommitScript,
  getFillCommand,
  getInstallCommand,
  getSourceBranchCheckoutScript,
  PACKAGE_MANAGER_COMMANDS,
  renderScriptItems,
} from './ciScripts';
import type { PackageManager } from './packageManager';

/** Main GitLab CI file, which the project may already use. */
export const GITLAB_CI_PATH = '.gitlab-ci.yml';
/** Intlayer jobs, included from {@link GITLAB_CI_PATH}. */
export const GITLAB_INTLAYER_CI_PATH = '.gitlab/intlayer.gitlab-ci.yml';

const SOURCE_BRANCH = 'CI_MERGE_REQUEST_SOURCE_BRANCH_NAME';
const TARGET_BRANCH = 'CI_MERGE_REQUEST_TARGET_BRANCH_NAME';

const INCLUDE_SNIPPET = `include:
  - local: ${GITLAB_INTLAYER_CI_PATH}
`;

/**
 * Returns the GitLab CI files running `intlayer fill` and `intlayer test` on
 * every merge request.
 *
 * @param packageManager - Package manager of the repository.
 * @param options - See {@link CIPipelineOptions}.
 */
export const getGitlabPipelines = (
  packageManager: PackageManager,
  options: CIPipelineOptions = {}
): CIPipelineFile[] => {
  const { isMonorepo, workingDirectory } = options;
  const { containerSetupCommand, execCommand } =
    PACKAGE_MANAGER_COMMANDS[packageManager];

  const setupCommands = [
    containerSetupCommand,
    workingDirectory && `cd "${workingDirectory}"`,
    getInstallCommand(packageManager, options),
    `${execCommand} build --ci`,
  ];

  const monorepoHint = isMonorepo
    ? `
#   Monorepo: INTLAYER_PROJECT_CREDENTIALS, a JSON map of project path to
#   access keys, e.g. {"apps/web":{"clientId":"...","clientSecret":"..."}}`
    : '';

  const content = `# Intlayer jobs, run on every merge request.
#
# Add these variables in: Settings → CI/CD → Variables. Leave "Protect
# variable" unchecked, merge requests run on unprotected branches.
#   AI access, one of:
#   - AI_API_KEY: your own AI provider key
#   - INTLAYER_CLIENT_ID and INTLAYER_CLIENT_SECRET: Intlayer Studio access keys
#   Push access, one of:
#   - INTLAYER_GIT_TOKEN: a project access token with the write_repository scope
#   - or allow Git push requests with the job token in:
#     Settings → CI/CD → Job token permissions${monorepoHint}
.intlayer:
  image: ${CI_NODE_IMAGE}
  interruptible: true
  variables:
    GIT_DEPTH: "0" # Full history so --git-diff can compare refs

# Auto-fill the missing translations of the changed content.
intlayer_fill:
  extends: .intlayer
  variables:
    AI_PROVIDER: ${DEFAULT_CI_AI_PROVIDER}
    AI_MODEL: ${DEFAULT_CI_AI_MODEL}
  rules:
    # Skipped on forks, and until an AI access is configured.
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_SOURCE_PROJECT_ID == $CI_PROJECT_ID && ($AI_API_KEY || $INTLAYER_CLIENT_ID)
  script:
${renderScriptItems(
  [
    getSourceBranchCheckoutScript(SOURCE_BRANCH, TARGET_BRANCH),
    ...setupCommands,
    getFillCommand(execCommand, TARGET_BRANCH),
    getCommitScript({
      userEmail: 'intlayer-bot@$CI_SERVER_HOST',
      userName: 'intlayer-bot',
      pushCommand: `git push "$CI_SERVER_PROTOCOL://gitlab-ci-token:\${INTLAYER_GIT_TOKEN:-$CI_JOB_TOKEN}@$CI_SERVER_HOST:$CI_SERVER_PORT/$CI_PROJECT_PATH.git" "HEAD:refs/heads/$${SOURCE_BRANCH}"`,
    }),
  ],
  4
)}

# Fail when required locales are missing translations.
intlayer_test:
  extends: .intlayer
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
${renderScriptItems([...setupCommands, `${execCommand} test --ci`], 4)}
`;

  return [
    { filePath: GITLAB_INTLAYER_CI_PATH, content },
    {
      filePath: GITLAB_CI_PATH,
      content: INCLUDE_SNIPPET,
      whenExisting: {
        marker: GITLAB_INTLAYER_CI_PATH,
        snippet: INCLUDE_SNIPPET,
      },
    },
  ];
};
