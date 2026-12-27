import type { PackageManager } from './packageManager';

/** A CI file to be written to the repository. */
export type CIPipelineFile = {
  /** Path relative to the repository root, with posix separators. */
  filePath: string;
  /** Full YAML content of the file. */
  content: string;
  /**
   * For files the repository may already use for its own jobs. When the file
   * exists without `marker`, `snippet` is printed for the user to add.
   */
  whenExisting?: { marker: string; snippet: string };
};

/** Options controlling how the CI pipelines are generated. */
export type CIPipelineOptions = {
  /**
   * The repository hosts several Intlayer projects. Every scaffolded command
   * always carries `--ci` (the CLI discovers each Intlayer project of the
   * repository and runs the command inside it), so this only adds the
   * `INTLAYER_PROJECT_CREDENTIALS` hint: a JSON map of project path to CMS
   * access keys injected per project by the CLI.
   */
  isMonorepo?: boolean;
  /**
   * Repository-relative directory (posix separators) the commands run in. Set
   * when the Intlayer project lives in a subdirectory of the repository and
   * the repository root has no workspace manifest to install dependencies
   * from. Undefined = repository root.
   */
  workingDirectory?: string;
  /**
   * Whether a lock file is committed where the dependencies are installed.
   * Without one, frozen installs and the dependency cache fail. Defaults to
   * `true`.
   */
  hasLockFile?: boolean;
  /**
   * Whether the `packageManager` field of `package.json` gives a version.
   * `pnpm/action-setup` needs an explicit one otherwise. Defaults to `true`.
   */
  hasPackageManagerVersion?: boolean;
};

/** Node.js version of the generated pipelines. */
export const CI_NODE_VERSION = 22;

/** pnpm version of the projects that do not declare one. */
export const CI_PNPM_VERSION = 10;

/** Docker image of the pipelines running in a container. Ships git and yarn. */
export const CI_NODE_IMAGE = `node:${CI_NODE_VERSION}`;

export const DEFAULT_CI_AI_PROVIDER = 'openai';
export const DEFAULT_CI_AI_MODEL = 'gpt-5.6-terra';

export const CI_COMMIT_MESSAGE =
  'chore(intlayer): fill missing translations [skip ci]';

type PackageManagerCommands = {
  /** Installs the package manager in {@link CI_NODE_IMAGE}. */
  containerSetupCommand?: string;
  /** Installs the project dependencies. */
  installCommand: string;
  /** Same without a lock file. Writes none: the fill job commits every change. */
  lockFreeInstallCommand: string;
  /** Prefix used to run the locally installed `intlayer` binary. */
  execCommand: string;
};

export const PACKAGE_MANAGER_COMMANDS: Record<
  PackageManager,
  PackageManagerCommands
> = {
  bun: {
    containerSetupCommand: 'npm install -g bun',
    installCommand: 'bun install --frozen-lockfile',
    lockFreeInstallCommand: 'bun install --no-save',
    execCommand: 'bunx intlayer',
  },
  pnpm: {
    containerSetupCommand: 'corepack enable',
    installCommand: 'pnpm install --frozen-lockfile',
    lockFreeInstallCommand: 'pnpm install --no-lockfile',
    execCommand: 'pnpm exec intlayer',
  },
  yarn: {
    installCommand: 'yarn install --frozen-lockfile',
    lockFreeInstallCommand: 'yarn install --no-lockfile',
    execCommand: 'yarn intlayer',
  },
  npm: {
    installCommand: 'npm ci',
    lockFreeInstallCommand: 'npm install --no-package-lock',
    execCommand: 'npx intlayer',
  },
};

/** Returns the command installing the dependencies of the repository. */
export const getInstallCommand = (
  packageManager: PackageManager,
  { hasLockFile = true }: CIPipelineOptions
): string => {
  const { installCommand, lockFreeInstallCommand } =
    PACKAGE_MANAGER_COMMANDS[packageManager];

  return hasLockFile ? installCommand : lockFreeInstallCommand;
};

/**
 * Returns the `intlayer fill` command of a pull request pipeline. It translates
 * the dictionaries changed since the target branch, with the source of their
 * component as context (read from the checkout). The AI flags are only passed
 * with an `AI_API_KEY`: otherwise the Studio access keys give the AI access.
 *
 * @param execCommand - Prefix running the `intlayer` binary.
 * @param targetBranchVariable - Shell variable holding the target branch.
 */
export const getFillCommand = (
  execCommand: string,
  targetBranchVariable: string
): string =>
  `${execCommand} fill --ci --git-diff --git-diff-base "origin/$${targetBranchVariable}" --mode complete \${AI_API_KEY:+--provider "$AI_PROVIDER" --model "$AI_MODEL" --api-key "$AI_API_KEY"}`;

/**
 * Returns the script committing the filled translations to the source branch.
 *
 * @param options.userEmail - Email of the commit author.
 * @param options.userName - Name of the commit author.
 * @param options.pushCommand - Command pushing the commit.
 */
export const getCommitScript = ({
  userEmail,
  userName,
  pushCommand,
}: {
  userEmail: string;
  userName: string;
  pushCommand: string;
}): string =>
  [
    'if [ -n "$(git status --porcelain)" ]; then',
    `  git config --local user.email "${userEmail}"`,
    `  git config --local user.name "${userName}"`,
    '  git add .',
    `  git commit -m "${CI_COMMIT_MESSAGE}"`,
    `  ${pushCommand}`,
    'else',
    '  echo "No missing translations to fill."',
    'fi',
  ].join('\n');

/**
 * Checks out the head of the source branch. Providers may run the pipeline on
 * the merge result, whose merge commit must not be pushed back.
 *
 * @param sourceBranchVariable - Shell variable holding the source branch.
 * @param targetBranchVariable - Shell variable holding the target branch.
 */
export const getSourceBranchCheckoutScript = (
  sourceBranchVariable: string,
  targetBranchVariable: string
): string =>
  [
    `git fetch origin "+refs/heads/$${sourceBranchVariable}:refs/remotes/origin/$${sourceBranchVariable}" "+refs/heads/$${targetBranchVariable}:refs/remotes/origin/$${targetBranchVariable}"`,
    `git checkout --force -B "$${sourceBranchVariable}" "origin/$${sourceBranchVariable}"`,
  ].join('\n');

/**
 * Indents every non-empty line of a text.
 *
 * @param text - The text to indent.
 * @param size - Number of spaces.
 */
export const indentLines = (text: string, size: number): string =>
  text.replace(/^(?=.)/gm, ' '.repeat(size));

/**
 * Renders shell commands as the items of a YAML `script` list. Block scalars
 * keep quotes and `:` out of YAML parsing.
 *
 * @param commands - Shell commands, possibly multi-line; empty ones are skipped.
 * @param indentation - Indentation of the list items.
 */
export const renderScriptItems = (
  commands: (string | undefined)[],
  indentation: number
): string =>
  commands
    .filter((command): command is string => Boolean(command))
    .map((command) =>
      /^[\w ./@-]+$/.test(command)
        ? indentLines(`- ${command}`, indentation)
        : `${indentLines('- |', indentation)}\n${indentLines(command, indentation + 2)}`
    )
    .join('\n');
