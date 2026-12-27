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
  indentLines,
  PACKAGE_MANAGER_COMMANDS,
  renderScriptItems,
} from './ciScripts';
import type { PackageManager } from './packageManager';

/** Only file Bitbucket Pipelines reads: the project may already use it. */
export const BITBUCKET_PIPELINES_PATH = 'bitbucket-pipelines.yml';

const SOURCE_BRANCH = 'BITBUCKET_BRANCH';
const TARGET_BRANCH = 'BITBUCKET_PR_DESTINATION_BRANCH';

/**
 * Returns the Bitbucket pipeline running `intlayer fill` and `intlayer test`
 * on every pull request.
 *
 * @param packageManager - Package manager of the repository.
 * @param options - See {@link CIPipelineOptions}.
 */
export const getBitbucketPipelines = (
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

  const fillScript = [
    'if [ -n "$AI_API_KEY$INTLAYER_CLIENT_ID" ]; then',
    `  export AI_PROVIDER="\${AI_PROVIDER:-${DEFAULT_CI_AI_PROVIDER}}" AI_MODEL="\${AI_MODEL:-${DEFAULT_CI_AI_MODEL}}"`,
    `  ${getFillCommand(execCommand, TARGET_BRANCH)}`,
    indentLines(
      getCommitScript({
        userEmail: 'intlayer-bot@bitbucket.org',
        userName: 'intlayer-bot',
        pushCommand: `git push origin "HEAD:refs/heads/$${SOURCE_BRANCH}"`,
      }),
      2
    ),
    'else',
    '  echo "No AI access configured, skipping."',
    'fi',
  ].join('\n');

  const monorepoHint = isMonorepo
    ? `
#   Monorepo: INTLAYER_PROJECT_CREDENTIALS, a JSON map of project path to
#   access keys, e.g. {"apps/web":{"clientId":"...","clientSecret":"..."}}`
    : '';

  const content = `# Intlayer steps, run on every pull request.
#
# Add the AI access in: Repository settings → Repository variables, one of:
#   - AI_API_KEY: your own AI provider key (AI_PROVIDER and AI_MODEL to change
#     the default model)
#   - INTLAYER_CLIENT_ID and INTLAYER_CLIENT_SECRET: Intlayer Studio access keys${monorepoHint}
image: ${CI_NODE_IMAGE}

clone:
  depth: full # Full history so --git-diff can compare refs

pipelines:
  pull-requests:
    '**':
      - parallel:
          - step:
              name: Fill missing translations
              script:
${renderScriptItems(
  [
    getSourceBranchCheckoutScript(SOURCE_BRANCH, TARGET_BRANCH),
    ...setupCommands,
    fillScript,
  ],
  16
)}
          - step:
              name: Test for missing translations
              script:
${renderScriptItems([...setupCommands, `${execCommand} test --ci`], 16)}
`;

  return [
    {
      filePath: BITBUCKET_PIPELINES_PATH,
      content,
      whenExisting: { marker: 'intlayer fill', snippet: content },
    },
  ];
};
