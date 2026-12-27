import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { getGitRootDir, listProjects } from '../../listProjects';
import {
  CI_NODE_IMAGE,
  CI_NODE_VERSION,
  CI_PNPM_VERSION,
  type CIPipelineFile,
  type CIPipelineOptions,
  DEFAULT_CI_AI_MODEL,
  DEFAULT_CI_AI_PROVIDER,
  getCommitScript,
  getFillCommand,
  getInstallCommand,
  indentLines,
  PACKAGE_MANAGER_COMMANDS,
} from './ciScripts';
import {
  detectPackageManager,
  hasLockFile,
  hasPackageManagerVersion,
  type PackageManager,
} from './packageManager';

/**
 * Resolved placement and generation parameters for the CI workflows.
 * See {@link resolveCIPipelinesContext}.
 */
export type CIPipelinesContext = {
  /**
   * Directory the CI files must be written to. Git providers only read them
   * at the repository root, so this is the git root whenever the project lives
   * inside a git repository.
   */
  workflowsRootDir: string;
  /** Package manager whose commands are baked into the workflows. */
  packageManager: PackageManager;
  /** Generation options forwarded to the pipeline generators. */
  options: CIPipelineOptions;
};

/**
 * Returns true when the repository root hosts a workspace manifest
 * (a `package.json` `workspaces` field or a `pnpm-workspace.yaml`), meaning a
 * single install at the root covers every package of the monorepo.
 */
const hasWorkspaceManifest = (repositoryRootDir: string): boolean => {
  if (existsSync(join(repositoryRootDir, 'pnpm-workspace.yaml'))) {
    return true;
  }

  try {
    const packageJsonPath = join(repositoryRootDir, 'package.json');
    if (!existsSync(packageJsonPath)) return false;
    const { workspaces } = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
    return Boolean(workspaces);
  } catch {
    return false;
  }
};

/** Describes how the dependencies of a directory can be installed. */
const getInstallOptions = (
  installDir: string
): Pick<CIPipelineOptions, 'hasLockFile' | 'hasPackageManagerVersion'> => ({
  hasLockFile: hasLockFile(installDir),
  hasPackageManagerVersion: hasPackageManagerVersion(installDir),
});

/**
 * Resolves where the CI workflows must be written and how their commands must
 * be generated, based on the repository layout around `rootDir` (the Intlayer
 * project being initialized):
 *
 * - Project at the repository root: workflows are written in place. When the
 *   repository is a monorepo (workspace manifest, or several Intlayer projects
 *   discovered by `listProjects`), the per-project credentials hint is added.
 * - Project nested in a repository whose root has a `package.json`
 *   (workspace-managed monorepo): workflows are written at the git root —
 *   providers ignore CI files in subdirectories — dependencies are
 *   installed at the root with the root's package manager, and the per-project
 *   credentials hint is added.
 * - Project nested in a repository without a root `package.json`: workflows
 *   are written at the git root but run inside the project directory
 *   (`working-directory`), keeping the project's own package manager.
 */
export const resolveCIPipelinesContext = async (
  rootDir: string,
  projectPackageManager: PackageManager
): Promise<CIPipelinesContext> => {
  const projectRootDir = resolve(rootDir);

  let repositoryRootDir = projectRootDir;
  try {
    const gitRootDir = await getGitRootDir(projectRootDir);
    if (gitRootDir) repositoryRootDir = resolve(gitRootDir);
  } catch {
    // Not a git repository — keep the project root as the workflow root.
  }

  // Discover every Intlayer project of the repository. `listProjects` scans
  // for configuration files, so a fresh project whose config is created later
  // in the init flow may not be counted yet — the workspace manifest check
  // below still catches that monorepo case.
  let repositoryProjectCount = 0;
  try {
    const { projectsPath } = await listProjects({
      baseDir: repositoryRootDir,
    });
    repositoryProjectCount = projectsPath.length;
  } catch {
    repositoryProjectCount = 0;
  }

  const isNestedProject = repositoryRootDir !== projectRootDir;
  const isWorkspaceRepository = hasWorkspaceManifest(repositoryRootDir);
  const hasRootPackageJson = existsSync(
    join(repositoryRootDir, 'package.json')
  );

  if (!isNestedProject) {
    return {
      workflowsRootDir: projectRootDir,
      packageManager: projectPackageManager,
      options: {
        isMonorepo: isWorkspaceRepository || repositoryProjectCount > 1,
        ...getInstallOptions(projectRootDir),
      },
    };
  }

  if (hasRootPackageJson) {
    return {
      workflowsRootDir: repositoryRootDir,
      packageManager: detectPackageManager(repositoryRootDir),
      options: { isMonorepo: true, ...getInstallOptions(repositoryRootDir) },
    };
  }

  // Nested project without a root manifest: install and run everything inside
  // the project directory itself.
  return {
    workflowsRootDir: repositoryRootDir,
    packageManager: projectPackageManager,
    options: {
      workingDirectory: relative(repositoryRootDir, projectRootDir)
        .split(sep)
        .join('/'),
      ...getInstallOptions(projectRootDir),
    },
  };
};

/** Dependency lock file of each package manager, used for cache invalidation. */
const LOCK_FILE_BY_PACKAGE_MANAGER: Record<PackageManager, string> = {
  bun: 'bun.lock',
  pnpm: 'pnpm-lock.yaml',
  yarn: 'yarn.lock',
  npm: 'package-lock.json',
};

/**
 * Returns the YAML steps (already indented for the `steps:` list) installing
 * the package manager and Node.js on a GitHub runner, with dependency caching.
 *
 * `workingDirectory` holds the lock file when the project is nested: `actions/setup-node` looks for the lock
 * file at the repository root by default and fails the cache setup otherwise.
 */
const getGithubSetupSteps = (
  packageManager: PackageManager,
  {
    workingDirectory,
    hasLockFile = true,
    hasPackageManagerVersion = true,
  }: CIPipelineOptions
): string => {
  if (packageManager === 'bun') {
    return `      - name: 🥟 Setup Bun
        uses: oven-sh/setup-bun@v2`;
  }

  const cacheDependencyPath = workingDirectory
    ? `\n          cache-dependency-path: ${workingDirectory}/${LOCK_FILE_BY_PACKAGE_MANAGER[packageManager]}`
    : '';
  const cache = hasLockFile
    ? `\n          cache: ${packageManager}${cacheDependencyPath}`
    : '';
  const setupNodeStep = `      - name: 🟢 Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${CI_NODE_VERSION}${cache}`;
  const pnpmVersion = hasPackageManagerVersion
    ? ''
    : `
        with:
          version: ${CI_PNPM_VERSION}`;

  return packageManager === 'pnpm'
    ? `      - name: 📦 Setup pnpm
        uses: pnpm/action-setup@v4${pnpmVersion}
${setupNodeStep}`
    : setupNodeStep;
};

/** What differs between the forges running GitHub-compatible workflows. */
type WorkflowRunner = {
  /** Directory of the workflow files. */
  directory: string;
  /** `runs-on` value, and the container when the runner needs one. */
  runsOn: string;
  checkoutAction: string;
  /** Where to add the secrets. */
  secretsPath: string;
  botName: string;
  botEmail: string;
  getSetupSteps: (
    packageManager: PackageManager,
    options: CIPipelineOptions
  ) => string;
};

const GITHUB_RUNNER: WorkflowRunner = {
  directory: '.github/workflows',
  runsOn: 'ubuntu-latest',
  checkoutAction: 'actions/checkout@v4',
  secretsPath: 'Settings → Secrets and variables → Actions',
  botName: 'github-actions[bot]',
  botEmail: 'github-actions[bot]@users.noreply.github.com',
  getSetupSteps: getGithubSetupSteps,
};

/** Codeberg runs Forgejo Actions, in a container that already has Node.js. */
const CODEBERG_RUNNER: WorkflowRunner = {
  directory: '.forgejo/workflows',
  runsOn: `codeberg-tiny
    container:
      image: ${CI_NODE_IMAGE}`,
  checkoutAction: 'https://code.forgejo.org/actions/checkout@v4',
  secretsPath: 'Settings → Actions → Secrets',
  botName: 'intlayer-bot',
  botEmail: 'intlayer-bot@noreply.codeberg.org',
  getSetupSteps: (packageManager) => {
    const { containerSetupCommand } = PACKAGE_MANAGER_COMMANDS[packageManager];

    return containerSetupCommand
      ? `      - name: 📦 Setup ${packageManager}
        run: ${containerSetupCommand}`
      : '';
  },
};

/**
 * Renders the `defaults.run.working-directory` block for jobs that must run
 * inside a nested project directory. Empty when the commands run at the
 * repository root.
 */
const getWorkingDirectoryBlock = (workingDirectory?: string): string =>
  workingDirectory
    ? `
    defaults:
      run:
        working-directory: ${workingDirectory}`
    : '';

/**
 * Renders the env comment + optional wiring for per-project credentials in a
 * monorepo. With `--ci`, the CLI matches each entry of the
 * `INTLAYER_PROJECT_CREDENTIALS` JSON map to a discovered project path and
 * injects its access keys before running the command in that project.
 */
const getMonorepoCredentialsBlock = (isMonorepo?: boolean): string =>
  isMonorepo
    ? `
      #
      # Monorepo — per-project CMS credentials, as a JSON map of project path
      # (relative to the repository root) to access keys, e.g.
      # {"apps/web":{"clientId":"...","clientSecret":"..."}}:
      # INTLAYER_PROJECT_CREDENTIALS: \${{ secrets.INTLAYER_PROJECT_CREDENTIALS }}`
    : '';

/** Joins YAML blocks, skipping the empty ones. */
const joinBlocks = (...blocks: string[]): string =>
  blocks.filter(Boolean).join('\n');

/**
 * Builds the `intlayer fill` workflow. Runs on pull requests, regenerates the
 * missing translations for the changed dictionaries (`--git-diff`) using AI,
 * then commits the result back to the PR branch.
 *
 * Every intlayer command carries `--ci`: the CLI discovers the Intlayer
 * project(s) of the repository and runs the command inside each of them, so
 * the same workflow works for a single project and for a monorepo.
 *
 * AI access is required for `fill`. The workflow exposes both options:
 * - a provider API key (`AI_API_KEY` secret), forwarded via CLI flags, or
 * - Intlayer Studio access keys (`INTLAYER_CLIENT_ID` / `INTLAYER_CLIENT_SECRET`).
 */
const generateFillWorkflow = (
  runner: WorkflowRunner,
  packageManager: PackageManager,
  options: CIPipelineOptions
): string => {
  const { isMonorepo, workingDirectory } = options;
  const { execCommand } = PACKAGE_MANAGER_COMMANDS[packageManager];

  const setupSteps = joinBlocks(
    `      - name: ⬇️ Checkout repository
        uses: ${runner.checkoutAction}
        with:
          ref: \${{ github.head_ref }} # PR branch, not the merge commit
          persist-credentials: true # Keep credentials to push back to the PR
          fetch-depth: 0 # Full history so --git-diff can compare refs`,
    runner.getSetupSteps(packageManager, options),
    `      - name: 📦 Install dependencies
        run: ${getInstallCommand(packageManager, options)}`
  );

  return `name: Intlayer Fill
# Auto-fill missing translations on every pull request.
on:
  pull_request:

permissions:
  contents: write
  pull-requests: write

concurrency:
  group: intlayer-fill-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  fill:
    # Forks have no access to the secrets, nor to this repository.
    if: \${{ github.event.pull_request.head.repo.full_name == github.repository }}
    runs-on: ${runner.runsOn}${getWorkingDirectoryBlock(workingDirectory)}
    env:
      # AI access is required to generate translations.
      # Add the secret in: ${runner.secretsPath}.
      #
      # Option 1 — Use your own AI provider key:
      AI_PROVIDER: ${DEFAULT_CI_AI_PROVIDER}
      AI_MODEL: ${DEFAULT_CI_AI_MODEL}
      AI_API_KEY: \${{ secrets.AI_API_KEY }}
      #
      # Option 2 — Use Intlayer Studio access keys instead of your own AI key.
      # Wire them in your intlayer.config and uncomment the lines below:
      # INTLAYER_CLIENT_ID: \${{ secrets.INTLAYER_CLIENT_ID }}
      # INTLAYER_CLIENT_SECRET: \${{ secrets.INTLAYER_CLIENT_SECRET }}${getMonorepoCredentialsBlock(isMonorepo)}
    steps:
${setupSteps}
      - name: ⚙️ Build dictionaries
        run: ${execCommand} build --ci
      - name: 🤖 Fill missing translations
        # Skip when no AI credentials are configured, so the workflow stays green
        # until an \`AI_API_KEY\` (or Intlayer Studio access keys) secret is added.
        if: \${{ env.AI_API_KEY != '' || env.INTLAYER_CLIENT_ID != '' }}
        run: |
          ${getFillCommand(execCommand, 'GITHUB_BASE_REF')}
      - name: 📤 Commit and push changes
        run: |
${indentLines(
  getCommitScript({
    userEmail: runner.botEmail,
    userName: runner.botName,
    pushCommand: 'git push origin "HEAD:refs/heads/$GITHUB_HEAD_REF"',
  }),
  10
)}
`;
};

/**
 * Builds the `intlayer test` workflow. Runs on pull requests and fails the
 * check when required locales are missing translations. No AI access needed.
 */
const generateTestWorkflow = (
  runner: WorkflowRunner,
  packageManager: PackageManager,
  options: CIPipelineOptions
): string => {
  const { workingDirectory } = options;
  const { execCommand } = PACKAGE_MANAGER_COMMANDS[packageManager];

  const setupSteps = joinBlocks(
    `      - name: ⬇️ Checkout repository
        uses: ${runner.checkoutAction}`,
    runner.getSetupSteps(packageManager, options),
    `      - name: 📦 Install dependencies
        run: ${getInstallCommand(packageManager, options)}`
  );

  return `name: Intlayer Test
# Fail the pull request when required locales are missing translations.
on:
  pull_request:

concurrency:
  group: intlayer-test-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ${runner.runsOn}${getWorkingDirectoryBlock(workingDirectory)}
    steps:
${setupSteps}
      - name: ⚙️ Build dictionaries
        run: ${execCommand} build --ci
      - name: 🧪 Test for missing translations
        run: ${execCommand} test --ci
`;
};

/** Workflow file path constants, relative to the repository root. */
export const GITHUB_FILL_WORKFLOW_PATH = '.github/workflows/intlayer-fill.yml';
export const GITHUB_TEST_WORKFLOW_PATH = '.github/workflows/intlayer-test.yml';

const createWorkflowGenerator =
  (runner: WorkflowRunner) =>
  (
    packageManager: PackageManager,
    options: CIPipelineOptions = {}
  ): CIPipelineFile[] => [
    {
      filePath: `${runner.directory}/intlayer-fill.yml`,
      content: generateFillWorkflow(runner, packageManager, options),
    },
    {
      filePath: `${runner.directory}/intlayer-test.yml`,
      content: generateTestWorkflow(runner, packageManager, options),
    },
  ];

/**
 * Returns the two Intlayer GitHub Actions workflows (`fill` and `test`),
 * generated with commands matching the detected package manager and the
 * repository layout (see {@link CIPipelineOptions} for the monorepo and
 * nested-project variants).
 */
export const getGithubWorkflows = createWorkflowGenerator(GITHUB_RUNNER);

/** Same workflows as {@link getGithubWorkflows}, for Codeberg (Forgejo Actions). */
export const getCodebergWorkflows = createWorkflowGenerator(CODEBERG_RUNNER);
