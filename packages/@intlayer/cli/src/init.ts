import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  CATALOG_MESSAGE_FORMATS,
  CI_PROVIDERS,
  type CIProvider,
  type CatalogMessageFormat,
  CONTENT_FORMATS_BY_LAYOUT,
  type ContentFormat,
  type ContentLayout,
  detectCompatI18nLibraries,
  hasLintTooling,
  hasPrettier,
  hasUrlRoutingFramework,
  type InitOptions,
  initIntlayer,
  logInitSuccessMessage,
  PRETTIER_CONFIG_FILES,
  type RoutingMode,
  setupStudioCredentials,
} from '@intlayer/engine/cli';
import { login } from './auth/login';
import { setupRepository } from './auth/setupRepository';
import { initAI } from './initAI';
import { initAnalytics } from './initAnalytics';
import { initChromeExtension } from './initChromeExtension';
import { initDatabase } from './initDatabase';
import { initEditor } from './initEditor';
import { initGitHubApp } from './initGitHubApp';
import { initInfra } from './initInfra';
import { initMCP } from './initMCP';
import { initSkills } from './initSkills';
import { loadPrompts } from './loadPrompts';
import { detectGitRepository } from './utils/detectGitRepository';
import { isInteractiveTerminal } from './utils/isInteractiveTerminal';
import { parseChoice } from './utils/parseChoice';
import {
  getSkipOption,
  getSkippedMessage,
  isSkipAnswer,
  type SkipValue,
} from './utils/skipStep';

export const findProjectRoot = (startDir: string) => {
  let currentDir = startDir;

  while (currentDir !== resolve(currentDir, '..')) {
    if (existsSync(join(currentDir, 'package.json'))) {
      return currentDir;
    }
    currentDir = resolve(currentDir, '..');
  }

  // If no package.json is found, return the start directory.
  // The initIntlayer function will handle the missing package.json error.
  return startDir;
};

/** Resolves the project root from `--project-root`, else the working directory. */
export const resolveProjectRoot = (projectRoot?: string): string =>
  findProjectRoot(projectRoot ? resolve(projectRoot) : process.cwd());

/** Individually selectable setup steps exposed by the interactive init flow. */
export type InitStep =
  | 'packages'
  | 'ai'
  | 'githubActions'
  | 'githubApp'
  | 'projectSetup'
  | 'vscodeExtension'
  | 'lsp'
  | 'eslint'
  | 'prettier'
  | 'skills'
  | 'mcp'
  | 'infra'
  | 'studio'
  | 'visualEditor'
  | 'analytics'
  | 'database'
  | 'repository'
  | 'chromeExtension';

/** A checkbox entry of the interactive init flow. */
export type InitStepOption = {
  value: InitStep;
  label: string;
  hint: string;
};

/**
 * Steps shown but not pre-selected. The infrastructure installer touches the
 * machine (downloads an app, pulls Docker images), browser extensions open
 * external URLs rather than modifying the project, analytics tracks the app
 * visitors, the database adds a runtime client most apps don't need, the local
 * visual editor is redundant with Studio, and the GitHub App gets write access
 * to repositories, so they must be an explicit choice.
 */
export const OPT_IN_INIT_STEPS: InitStep[] = [
  'infra',
  'githubApp',
  'chromeExtension',
  'visualEditor',
  'analytics',
  'database',
];

/**
 * Steps run by `intlayer init` without `--interactive`: install the packages,
 * set up the framework, and plug Intlayer into the linter / formatter the
 * project already uses (both steps are no-ops without ESLint / oxlint /
 * Prettier). Every other step has its own command ({@link INIT_STEP_COMMANDS}).
 */
export const DEFAULT_INIT_STEPS: InitStep[] = [
  'packages',
  'projectSetup',
  'eslint',
  'prettier',
];

/**
 * Command running each interactive step on its own, without prompts when every
 * value is passed as a flag. Printed when `--interactive` has no terminal.
 */
export const INIT_STEP_COMMANDS: Record<InitStep, string> = {
  packages: 'intlayer init packages',
  ai: 'intlayer init ai --provider <provider> [--model <model>] [--api-key <key>]',
  projectSetup:
    'intlayer init project [--routing <routing>] [--content <layout>] [--content-format <format>] [--message-format <format>]',
  githubActions: 'intlayer init ci [--provider <provider>]',
  githubApp: 'intlayer init github-app',
  vscodeExtension: 'intlayer init vscode-extension',
  eslint: 'intlayer init eslint',
  prettier: 'intlayer init prettier',
  chromeExtension: 'intlayer init extension [--browser <chrome|firefox>]',
  skills: 'intlayer init skills [--platform <platform>] [--skills <skills...>]',
  mcp: 'intlayer init mcp [--platform <platform>] [--transport <stdio|sse>]',
  lsp: 'intlayer init lsp',
  studio: 'intlayer init studio',
  visualEditor: 'intlayer init editor',
  analytics: 'intlayer init analytics',
  database: 'intlayer init database',
  repository: 'intlayer init repository',
  infra: 'intlayer init infra --mode <desktop|docker|compose>',
};

/**
 * Maps setup steps to the {@link initIntlayer} options: every step handled by
 * `initIntlayer` that is not listed is skipped. Explicit `--no-*` flags in
 * `baseOptions` still win over a listed step.
 */
export const getInitOptionsForSteps = (
  steps: InitStep[],
  baseOptions?: InitOptions
): InitOptions => ({
  ...baseOptions,
  noInstallPackages:
    baseOptions?.noInstallPackages || !steps.includes('packages'),
  // The `.gitignore` entry is tied to project setup.
  noGitignore: baseOptions?.noGitignore || !steps.includes('projectSetup'),
  noGithubActions:
    baseOptions?.noGithubActions || !steps.includes('githubActions'),
  noFrameworkSetup:
    baseOptions?.noFrameworkSetup || !steps.includes('projectSetup'),
  noVscodeExtension:
    baseOptions?.noVscodeExtension || !steps.includes('vscodeExtension'),
  noLsp: baseOptions?.noLsp || !steps.includes('lsp'),
  noEslint: baseOptions?.noEslint || !steps.includes('eslint'),
  noPrettier: baseOptions?.noPrettier || !steps.includes('prettier'),
  // The documentation link only matters once the project itself is set up.
  skipFinalMessage:
    baseOptions?.skipFinalMessage || !steps.includes('projectSetup'),
});

/**
 * Runs the given {@link initIntlayer} steps only (packages, project setup, CI,
 * VS Code extension, LSP, lint rules). Backs `intlayer init` and its
 * single-step subcommands.
 */
export const initSteps = async (
  projectRoot: string | undefined,
  steps: InitStep[],
  options?: InitOptions
): Promise<void> => {
  await initIntlayer(
    resolveProjectRoot(projectRoot),
    getInitOptionsForSteps(steps, options)
  );
};

/**
 * Asks before a browser step, which waits for the page to call back and
 * cannot be left once started. Without a terminal it always proceeds.
 *
 * @returns Whether to open the browser.
 */
const confirmBrowserStep = async (
  stepLabel: string,
  actionLabel: string,
  command: string
): Promise<boolean> => {
  if (!isInteractiveTerminal()) return true;

  const p = await loadPrompts();
  const answer = await p.select<'open' | SkipValue>({
    message: `${stepLabel}: open your browser?`,
    options: [{ value: 'open', label: actionLabel }, getSkipOption(command)],
  });

  if (isSkipAnswer(answer)) {
    p.log.info(getSkippedMessage(stepLabel, command));
    return false;
  }

  return true;
};

/**
 * Logs in to Intlayer Studio through the browser, then stores the access-key
 * credentials in `.env` and enables the editor in the config file.
 */
export const initStudio = async (projectRoot?: string): Promise<void> => {
  const root = resolveProjectRoot(projectRoot);
  const p = await loadPrompts();

  const shouldOpenBrowser = await confirmBrowserStep(
    'Studio',
    'Log in to Intlayer Studio',
    INIT_STEP_COMMANDS.studio
  );

  if (!shouldOpenBrowser) return;

  p.log.info('Opening your browser to log in to Intlayer Studio...');
  // `exitAfter: false` keeps the process alive so the flow can finish; the
  // credentials are persisted to `.env` and the editor enabled in the config.
  await login({
    exitAfter: false,
    onCredentials: (credentials) => setupStudioCredentials(root, credentials),
  });
};

/**
 * Connects the git repository of the project to its Studio project (and sets
 * its build settings) in the browser, pre-filled with the `origin` remote.
 */
export const initRepository = async (projectRoot?: string): Promise<void> => {
  const root = resolveProjectRoot(projectRoot);
  const p = await loadPrompts();

  const shouldOpenBrowser = await confirmBrowserStep(
    'Repository',
    'Connect the git repository to the Studio project',
    INIT_STEP_COMMANDS.repository
  );

  if (!shouldOpenBrowser) return;

  const detectedRepository = detectGitRepository(root);

  p.log.info(
    detectedRepository
      ? `Detected repository: ${detectedRepository.provider} ${detectedRepository.owner}/${detectedRepository.repository}`
      : 'No supported git remote detected: pick the repository in the browser.'
  );
  p.log.info('Opening your browser to connect the repository...');

  await setupRepository({ detectedRepository });
};

/** Explains why `--interactive` cannot run, and what to run instead. */
const getNoTerminalMessage = (): string =>
  [
    '`intlayer init --interactive` needs a terminal to answer its prompts (none is attached, e.g. when run by an AI agent or in CI).',
    'Run the steps directly instead:',
    '  intlayer init    (installs the packages, sets up the framework and the lint / Prettier plugins)',
    ...Object.values(INIT_STEP_COMMANDS).map((command) => `  ${command}`),
  ].join('\n');

/** Grouped checkbox entries of the interactive init flow, in display order. */
export const INIT_STEP_GROUPS: Record<string, InitStepOption[]> = {
  Codebase: [
    {
      value: 'packages',
      label: 'Install & upgrade packages',
      hint: 'install missing Intlayer dependencies and upgrade outdated ones',
    },
    {
      value: 'projectSetup',
      label: 'Project setup',
      hint: 'intlayer config, tsconfig, bundler plugin, middleware/proxy and providers in layout/page',
    },
    {
      value: 'ai',
      label: 'AI translation',
      hint: 'pick a provider and model, install its SDK and store the API key in .env',
    },
    {
      value: 'githubActions',
      label: 'CI/CD (GitHub, GitLab, Bitbucket, Codeberg)',
      hint: 'scaffold the fill and test pipelines that run on every pull request (covers every project in a monorepo)',
    },
    {
      value: 'githubApp',
      label: 'GitHub App',
      hint: 'open the same pipelines as a pull request, and let Studio commit to the repository without the account of a member',
    },
  ],
  DevTools: [
    {
      value: 'vscodeExtension',
      label: 'VS Code extension',
      hint: 'recommend the Intlayer extension',
    },
    {
      value: 'eslint',
      label: 'Lint rules (ESLint / oxlint)',
      hint: 'flag hardcoded text and dynamic calls the compiler cannot optimize',
    },
    {
      value: 'prettier',
      label: 'Prettier plugin',
      hint: 'sort the keys of t(), plural(), enu() and select() on format',
    },
    {
      value: 'chromeExtension',
      label: 'Chrome extension',
      hint: 'for audit, debug and analysis purpose',
    },
  ],
  'Coding assistant': [
    {
      value: 'skills',
      label: 'AI skills',
      hint: 'install the Intlayer documentation as agent skills',
    },
    {
      value: 'mcp',
      label: 'MCP server',
      hint: 'configure the Intlayer MCP server',
    },
    {
      value: 'lsp',
      label: 'Editor LSP',
      hint: 'go-to-definition from keys to .content files',
    },
  ],
  Studio: [
    {
      value: 'studio',
      label: 'Studio',
      hint: 'log in through your browser, then store the credentials in your .env',
    },
    {
      value: 'visualEditor',
      label: 'Visual editor (local)',
      hint: 'install intlayer-editor to edit your .content files from your running app, without a Studio account',
    },
    {
      value: 'analytics',
      label: 'Analytics & A/B testing',
      hint: 'install @intlayer/analytics to track which content is shown and run A/B tests on it (reports to the Studio project)',
    },
    {
      value: 'database',
      label: 'Database',
      hint: 'install @intlayer/db to store products, articles or user content in multilingual tables translated by AI',
    },
    {
      value: 'repository',
      label: 'Git repository',
      hint: 'connect the git repository to the Studio project and set its build settings (GitHub, GitLab, Bitbucket, Codeberg, Gitee)',
    },
    {
      value: 'infra',
      label: 'Infrastructure (desktop app / self-hosting)',
      hint: 'install the desktop app, or self-host with Docker (all-in-one or Compose)',
    },
  ],
};

/**
 * Locale routing choice: a `routing.mode` served through the locale proxy, or
 * `none` to leave routing to the app (`no-prefix` with the proxy disabled).
 */
export type LocaleRoutingChoice = RoutingMode | 'none';

/** Locale routing strategies offered by the interactive init flow. */
const ROUTING_OPTIONS: Array<{
  value: LocaleRoutingChoice;
  label: string;
  hint: string;
}> = [
  {
    value: 'prefix-no-default',
    label: 'Prefix all except the default locale',
    hint: '/about, /fr/about (default)',
  },
  {
    value: 'prefix-all',
    label: 'Prefix all locales',
    hint: '/en/about, /fr/about',
  },
  {
    value: 'no-prefix',
    label: 'No locale in the URL',
    hint: '/about',
  },
  {
    value: 'search-params',
    label: 'Use a search parameter',
    hint: '/about?locale=fr',
  },
  {
    value: 'none',
    label: 'No locale routing',
    hint: 'no proxy, no locale route segment — handle the locale yourself',
  },
];

/** Locale routing choices accepted by `--routing`. */
export const LOCALE_ROUTING_CHOICES = ROUTING_OPTIONS.map(
  (option) => option.value
);

/** Validates a `--routing` value, throwing on an unknown choice. */
export const parseLocaleRoutingChoice = (value: string): LocaleRoutingChoice =>
  parseChoice(value, LOCALE_ROUTING_CHOICES, '--routing');

/** Validates an `init ci --provider` value, throwing on an unknown provider. */
export const parseCIProvider = (value: string): CIProvider =>
  parseChoice(value, [...CI_PROVIDERS], '--provider');

/** Maps a routing choice to the init options it sets. */
export const getRoutingInitOptions = (
  choice: LocaleRoutingChoice
): Pick<InitOptions, 'routingMode' | 'enableProxy'> =>
  choice === 'none'
    ? { routingMode: 'no-prefix', enableProxy: false }
    : { routingMode: choice, enableProxy: true };

/** Content declaration layouts offered by the interactive init flow. */
const CONTENT_LAYOUT_OPTIONS: Array<{
  value: ContentLayout;
  label: string;
  hint: string;
}> = [
  {
    value: 'multilingual',
    label: 'Multilingual content declaration',
    hint: '/**/{fileName}.content.{ts,json} — every locale in one file',
  },
  {
    value: 'per-locale',
    label: 'Per-locale content declaration',
    hint: '/**/{fileName}.{locale}.content.{ts,json}',
  },
  {
    value: 'centralized',
    label: 'Centralized',
    hint: '/locales/{locale}.{json,po}',
  },
  {
    value: 'namespaces',
    label: 'Namespaces',
    hint: '/locales/{locale}/{namespace}.{json,po}',
  },
];

/** Labels of the content formats offered by the interactive init flow. */
const CONTENT_FORMAT_LABELS: Record<ContentFormat, string> = {
  ts: 'TypeScript (.ts)',
  json: 'JSON (.json)',
  po: 'Gettext (.po)',
};

/** Labels of the JSON catalog message formats, in display order. */
const CATALOG_MESSAGE_FORMAT_OPTIONS: Record<
  CatalogMessageFormat,
  { label: string; hint: string }
> = {
  icu: { label: 'ICU', hint: '{count, plural, one {# item} other {# items}}' },
  i18next: { label: 'i18next', hint: '{{count}} item, key_one / key_other' },
  'vue-i18n': { label: 'vue-i18n', hint: '{count} item | {count} items' },
  intlayer: { label: 'Intlayer', hint: 'Intlayer dictionary content' },
};

/** Content layouts accepted by `--content`. */
export const CONTENT_LAYOUT_CHOICES = CONTENT_LAYOUT_OPTIONS.map(
  (option) => option.value
);

/** Validates a `--content` value, throwing on an unknown layout. */
export const parseContentLayoutChoice = (value: string): ContentLayout =>
  parseChoice(value, CONTENT_LAYOUT_CHOICES, '--content');

/** Init options set by the content layout questions / flags. */
type ContentInitOptions = Pick<
  InitOptions,
  'contentLayout' | 'contentFormat' | 'contentMessageFormat'
>;

/** Whether a layout + format pair produces a JSON catalog (sync plugin). */
const isJsonCatalog = (layout: ContentLayout, format: ContentFormat): boolean =>
  (layout === 'centralized' || layout === 'namespaces') && format === 'json';

/**
 * Validates `--content` / `--content-format` / `--message-format` and maps
 * them to the init options. The format must be one the layout accepts, and the
 * message format only applies to JSON catalogs.
 */
export const getContentInitOptions = (
  layoutValue?: string,
  formatValue?: string,
  messageFormatValue?: string
): ContentInitOptions => {
  if (!layoutValue) {
    if (formatValue || messageFormatValue) {
      throw new Error(
        '--content-format and --message-format require --content.'
      );
    }
    return {};
  }

  const contentLayout = parseContentLayoutChoice(layoutValue);
  const contentFormat = formatValue
    ? parseChoice(
        formatValue,
        CONTENT_FORMATS_BY_LAYOUT[contentLayout],
        '--content-format'
      )
    : undefined;

  if (!messageFormatValue) return { contentLayout, contentFormat };

  // Catalog layouts default to JSON.
  if (!isJsonCatalog(contentLayout, contentFormat ?? 'json')) {
    throw new Error(
      '--message-format only applies to JSON catalogs (--content centralized | namespaces with json).'
    );
  }

  return {
    contentLayout,
    contentFormat,
    contentMessageFormat: parseChoice(
      messageFormatValue,
      CATALOG_MESSAGE_FORMATS,
      '--message-format'
    ),
  };
};

/** Known ESLint and oxlint configuration file names. */
export const ESLINT_CONFIG_FILES = [
  'eslint.config.js',
  'eslint.config.mjs',
  'eslint.config.cjs',
  'eslint.config.ts',
  'eslint.config.mts',
  'eslint.config.cts',
  '.eslintrc.js',
  '.eslintrc.cjs',
  '.eslintrc.yaml',
  '.eslintrc.yml',
  '.eslintrc.json',
  '.eslintrc',
  '.oxlintrc.json',
];

/**
 * Checks whether ESLint or a compatible linter (oxlint) is installed or
 * configured in the project.
 */
export const isEslintInstalled = (
  dependencies: Record<string, string>,
  root?: string
): boolean => {
  if (hasLintTooling(dependencies)) return true;
  if (dependencies.eslint || dependencies.oxlint) return true;

  if (root) {
    return ESLINT_CONFIG_FILES.some((file) => existsSync(join(root, file)));
  }

  return false;
};

/**
 * Checks whether Prettier is installed or configured in the project.
 */
export const isPrettierInstalled = (
  dependencies: Record<string, string>,
  root?: string
): boolean => {
  if (hasPrettier(dependencies)) return true;

  if (root) {
    return PRETTIER_CONFIG_FILES.some((file) => existsSync(join(root, file)));
  }

  return false;
};

/**
 * Computes the initial setup steps selected by default in the interactive prompt.
 * Steps like infrastructure and browser extension require opt-in, while
 * eslint is preselected only if installed on the project.
 */
export const getInitialInitSteps = (
  dependencies: Record<string, string>,
  root?: string
): InitStep[] => {
  const isEslintPresent = isEslintInstalled(dependencies, root);
  const isPrettierPresent = isPrettierInstalled(dependencies, root);

  return Object.values(INIT_STEP_GROUPS)
    .flat()
    .map((option) => option.value)
    .filter((step) => {
      if (OPT_IN_INIT_STEPS.includes(step)) return false;
      if (step === 'eslint' && !isEslintPresent) return false;
      if (step === 'prettier' && !isPrettierPresent) return false;
      return true;
    });
};

/** Reads the merged dependencies of the project at `root`. */
export const getProjectDependencies = (
  root: string
): Record<string, string> => {
  try {
    const packageJsonPath = join(root, 'package.json');
    if (!existsSync(packageJsonPath)) return {};
    const { dependencies = {}, devDependencies = {} } = JSON.parse(
      readFileSync(packageJsonPath, 'utf-8')
    );
    return { ...dependencies, ...devDependencies };
  } catch {
    return {};
  }
};

/**
 * Runs `init` in interactive mode: prompts the user with a checkbox of setup
 * steps, then forwards the selection to {@link initIntlayer} (packages, GitHub
 * Actions, VS Code extension, LSP) and runs the dedicated skills/MCP installers
 * for the steps that own their own prompts. The `.gitignore` entry is not
 * offered as a checkbox — it is always added (unless `--no-gitignore` is set).
 */
const runInteractiveInit = async (
  root: string,
  baseOptions?: InitOptions
): Promise<void> => {
  const p = await loadPrompts();

  p.intro('Initialize Intlayer');

  const projectDependencies = getProjectDependencies(root);

  const selected = await p.groupMultiselect<InitStep>({
    message: 'Select what you want to set up:',
    options: INIT_STEP_GROUPS,
    initialValues: getInitialInitSteps(projectDependencies, root),
    required: false,
  });

  if (p.isCancel(selected)) {
    p.cancel('Operation cancelled.');
    return;
  }

  const steps = selected as InitStep[];

  // Compat i18n library detection — never asked, always derived from the
  // installed packages. `detectMissingIntlayerPackages` reads the very same
  // dependency map to schedule the compat adapter, the sync plugin and the
  // catalog template, so a project without any of those packages is simply set
  // up on Intlayer alone.
  const detectedCompatLibraries =
    detectCompatI18nLibraries(projectDependencies);
  const hasCompatLib = detectedCompatLibraries.length > 0;

  if (hasCompatLib) {
    p.log.info(
      `Detected existing i18n ${detectedCompatLibraries.length > 1 ? 'libraries' : 'library'}: ${detectedCompatLibraries.join(', ')} — the matching Intlayer compat adapter and catalog sync will be set up.`
    );
  }

  // Locale routing → `routing.mode` + `routing.enableProxy` in the config, and
  // the route segment the framework scaffolding creates. Only asked for web
  // frontends; projects without URL routing (backend, React Native / Expo) keep
  // only `routing.storage` in a freshly created config. Skipped for compat
  // i18n libraries, which keep their own routing.
  let routingOptions: Pick<InitOptions, 'routingMode' | 'enableProxy'> = {};

  if (
    steps.includes('projectSetup') &&
    baseOptions?.routingMode === undefined &&
    !hasCompatLib &&
    hasUrlRoutingFramework(projectDependencies)
  ) {
    const selectedRouting = await p.select<LocaleRoutingChoice>({
      message: 'How should the locale appear in your URLs?',
      options: ROUTING_OPTIONS,
      initialValue: 'prefix-no-default',
    });

    if (p.isCancel(selectedRouting)) {
      p.cancel('Operation cancelled.');
      return;
    }

    routingOptions = getRoutingInitOptions(selectedRouting);
  }

  // Content layout → a content rule for `.content` files or catalogs. Skipped
  // for compat i18n libraries, which keep their own catalogs.
  let contentOptions: ContentInitOptions = {};

  if (
    steps.includes('projectSetup') &&
    baseOptions?.contentLayout === undefined &&
    !hasCompatLib
  ) {
    const contentLayout = await p.select<ContentLayout>({
      message: 'How do you want to declare your content?',
      options: CONTENT_LAYOUT_OPTIONS,
      initialValue: 'multilingual',
    });

    if (p.isCancel(contentLayout)) {
      p.cancel('Operation cancelled.');
      return;
    }

    const acceptedFormats = CONTENT_FORMATS_BY_LAYOUT[contentLayout];
    const hasTypeScript = existsSync(join(root, 'tsconfig.json'));

    const contentFormat = await p.select<ContentFormat>({
      message: 'Which format for your content?',
      options: acceptedFormats.map((format) => ({
        value: format,
        label: CONTENT_FORMAT_LABELS[format],
      })),
      initialValue:
        acceptedFormats.includes('ts') && !hasTypeScript
          ? 'json'
          : acceptedFormats[0],
    });

    if (p.isCancel(contentFormat)) {
      p.cancel('Operation cancelled.');
      return;
    }

    contentOptions = { contentLayout, contentFormat };

    // JSON catalogs carry a message syntax (plurals, interpolation…).
    if (isJsonCatalog(contentLayout, contentFormat)) {
      const contentMessageFormat = await p.select<CatalogMessageFormat>({
        message: 'Which message format do your JSON catalogs use?',
        options: CATALOG_MESSAGE_FORMATS.map((messageFormat) => ({
          value: messageFormat,
          ...CATALOG_MESSAGE_FORMAT_OPTIONS[messageFormat],
        })),
        initialValue: CATALOG_MESSAGE_FORMATS[0],
      });

      if (p.isCancel(contentMessageFormat)) {
        p.cancel('Operation cancelled.');
        return;
      }

      contentOptions = { ...contentOptions, contentMessageFormat };
    }
  }

  const options: InitOptions = {
    ...getInitOptionsForSteps(steps, {
      ...baseOptions,
      ...routingOptions,
      ...contentOptions,
    }),
    skipFinalMessage: true,
  };

  const { guideUrl } = await initIntlayer(root, options);

  // Before the skills, so the installed `@intlayer/db` preselects the
  // Database skill.
  if (steps.includes('database')) {
    await initDatabase(root, {
      intlayerVersion: baseOptions?.upgradeToVersion,
      hasStudioStep: steps.includes('studio'),
    });
  }

  // Skills ask for the platform after the skill selection; MCP reuses it.
  const skillsPlatform = steps.includes('skills')
    ? await initSkills(root)
    : undefined;

  if (steps.includes('mcp')) {
    await initMCP(root, { platform: skillsPlatform });
  }

  // After the project setup, so the `ai` block lands in the config file.
  if (steps.includes('ai')) {
    await initAI(root, { intlayerVersion: baseOptions?.upgradeToVersion });
  }

  // Delegated to the hosted install script, which owns its own menu.
  if (steps.includes('infra')) {
    await initInfra();
  }

  if (steps.includes('chromeExtension')) {
    await initChromeExtension();
  }

  if (steps.includes('visualEditor')) {
    await initEditor(root, { intlayerVersion: baseOptions?.upgradeToVersion });
  }

  if (steps.includes('analytics')) {
    await initAnalytics(root, {
      intlayerVersion: baseOptions?.upgradeToVersion,
      hasStudioStep: steps.includes('studio'),
    });
  }

  // Studio / visual editor runs last: the browser login persists the access-key
  // credentials to `.env` and enables the editor in the config file. Kept last
  // so the browser flow does not interrupt setup.
  if (steps.includes('studio')) {
    await initStudio(root);
  }

  // Before the repository: connecting it is what lets its project use the app
  if (steps.includes('githubApp')) {
    await initGitHubApp(root);
  }

  // After the Studio login, so the browser is already signed in
  if (steps.includes('repository')) {
    await initRepository(root);
  }

  p.outro('Intlayer initialization complete');

  if (guideUrl) {
    logInitSuccessMessage(guideUrl);
  }
};

/**
 * `intlayer init`: installs the packages and sets up the framework, or, with
 * `interactive`, lets the user pick every setup step. `--interactive` needs a
 * terminal; without one it fails and lists the single-step commands instead.
 */
export const init = async (
  projectRoot?: string,
  options?: InitOptions,
  interactive?: boolean
) => {
  if (!interactive) {
    await initSteps(projectRoot, DEFAULT_INIT_STEPS, options);
    return;
  }

  if (!isInteractiveTerminal()) {
    const p = await loadPrompts();

    p.log.error(getNoTerminalMessage());
    process.exitCode = 1;
    return;
  }

  await runInteractiveInit(resolveProjectRoot(projectRoot), options);
};
