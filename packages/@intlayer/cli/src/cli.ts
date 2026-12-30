import { dirname as pathDirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AIOptions as BaseAIOptions } from '@intlayer/ai';
import { getAppLogger, setPrefix } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
  pauseConfigurationValidation,
} from '@intlayer/config/node';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { DiffMode, ListGitFilesOptions } from '@intlayer/engine/cli';
import {
  type CustomIntlayerConfig,
  isLocalAgentProvider,
} from '@intlayer/types/config';
import { Command, Option } from 'commander';
import type { FillOptions } from './fill/fill';
import { installManPages, linkGlobalManPages, openManPage } from './man';
import { getParentPackageJSON } from './utils/getParentPackageJSON';

// Extended AI options to include customPrompt
type AIOptions = BaseAIOptions & {
  customPrompt?: string;
};

const isESModule = typeof import.meta.url === 'string';

export const dirname = isESModule
  ? pathDirname(fileURLToPath(import.meta.url))
  : __dirname;

const packageJson = getParentPackageJSON(dirname);

const logOptions = [
  ['--verbose', 'Verbose (default to true using CLI)'],
  ['--prefix [prefix]', 'Prefix'],
];

const ciOptions = [
  [
    '--ci',
    'CI mode - Run the command in every Intlayer project of the repository (or only the current one), injecting per-project credentials from INTLAYER_PROJECT_CREDENTIALS',
  ],
];

const configurationOptions = [
  ['--env-file [envFile]', 'Environment file'],
  ['-e, --env [env]', 'Environment'],
  ['--base-dir [baseDir]', 'Base directory'],
  ['--no-cache [noCache]', 'No cache'],
  ...logOptions,
  ...ciOptions,
];

const aiOptions = [
  ['--provider [provider]', 'Provider'],
  ['--temperature [temperature]', 'Temperature'],
  ['--model [model]', 'Model'],
  ['--api-key [apiKey]', 'Provider API key'],
  ['--custom-prompt [prompt]', 'Custom prompt'],
  ['--application-context [applicationContext]', 'Application context'],
  ['--data-serialization [dataSerialization]', 'Data serialization'],
];

const gitOptions = [
  ['--git-diff [gitDiff]', 'Git diff mode - Check git diff between two refs'],
  ['--git-diff-base [gitDiffBase]', 'Git diff base ref'],
  ['--git-diff-current [gitDiffCurrent]', 'Git diff current ref'],
  ['--uncommitted [uncommitted]', 'Uncommitted'],
  ['--unpushed [unpushed]', 'Unpushed'],
  ['--untracked [untracked]', 'Untracked'],
];

const extractKeysFromOptions = (options: object, keys: string[]) =>
  keys.filter((key) => options[key as keyof typeof options] !== undefined);

/**
 * Helper functions to apply common options to commands
 */
const applyOptions = (command: Command, options: string[][]) => {
  options.forEach(([flag, description]) => {
    command.option(flag!, description);
  });
  return command;
};

const removeUndefined = <T extends Record<string, any>>(obj: T): T =>
  Object.fromEntries(
    Object.entries(obj).filter(([_, value]) => value !== undefined)
  ) as T;

const applyConfigOptions = (command: Command) =>
  applyOptions(command, configurationOptions);
const applyAIOptions = (command: Command) => applyOptions(command, aiOptions);
const applyGitOptions = (command: Command) => applyOptions(command, gitOptions);

const extractAiOptions = (
  options: AIOptions & ConfigurationOptions
): AIOptions | undefined => {
  const {
    apiKey,
    provider,
    model,
    temperature,
    applicationContext,
    customPrompt,
    dataSerialization,
  } = options;

  // Same project and environment as the command itself
  const configuration = getConfiguration(extractConfigOptions(options));

  const { ai } = configuration;

  // Coding agents have their own model names (`haiku`), which mean nothing to
  // the other providers
  const isSwitchingAgent =
    provider !== undefined &&
    provider !== ai?.provider &&
    (isLocalAgentProvider(provider) || isLocalAgentProvider(ai?.provider));

  // `AIOptions` is discriminated on `provider`, which is only known at runtime
  // here (CLI flag or configuration file), so the merged object cannot be
  // narrowed to a single member of the union.
  return removeUndefined({
    ...ai,
    apiKey: apiKey ?? configuration.ai?.apiKey,
    provider: provider ?? (configuration.ai?.provider as AIOptions['provider']),
    model: model ?? (isSwitchingAgent ? undefined : ai?.model),
    temperature: temperature ?? configuration.ai?.temperature,
    applicationContext:
      applicationContext ?? configuration.ai?.applicationContext,
    customPrompt: customPrompt ?? (configuration.ai as any)?.customPrompt,
    dataSerialization: dataSerialization ?? configuration.ai?.dataSerialization,
  }) as AIOptions;
};

type GitOptions = {
  gitDiff?: boolean;
  gitDiffBase?: string;
  gitDiffCurrent?: string;
  uncommitted?: boolean;
  unpushed?: boolean;
  untracked?: boolean;
};

const gitOptionKeys: (keyof GitOptions)[] = [
  'gitDiff',
  'gitDiffBase',
  'gitDiffCurrent',
  'uncommitted',
  'unpushed',
  'untracked',
];

const extractGitOptions = (
  options: GitOptions
): ListGitFilesOptions | undefined => {
  const filteredOptions = extractKeysFromOptions(options, gitOptionKeys);

  const isOptionEmpty = filteredOptions.length === 0;

  if (isOptionEmpty) return undefined;

  const {
    gitDiff,
    gitDiffBase,
    gitDiffCurrent,
    uncommitted,
    unpushed,
    untracked,
  } = options;

  const mode = [
    gitDiff && 'gitDiff',
    uncommitted && 'uncommitted',
    unpushed && 'unpushed',
    untracked && 'untracked',
  ].filter(Boolean) as DiffMode[];

  return removeUndefined({
    mode,
    baseRef: gitDiffBase,
    currentRef: gitDiffCurrent,
    absolute: true,
  });
};

type LogOptions = {
  prefix?: string;
  verbose?: boolean;
};

export type ConfigurationOptions = {
  baseDir?: string;
  env?: string;
  envFile?: string;
  /** `false` when `--no-cache` is passed: commander negates `cache`. */
  cache?: boolean;
  checkTypes?: boolean;
} & LogOptions;

const configurationOptionKeys: (keyof ConfigurationOptions)[] = [
  'baseDir',
  'env',
  'envFile',
  'verbose',
  'prefix',
  'checkTypes',
];

const extractConfigOptions = (
  options: ConfigurationOptions & { with?: string }
): GetConfigurationOptions | undefined => {
  const filteredOptions = extractKeysFromOptions(
    options,
    configurationOptionKeys
  );

  const isOptionEmpty = filteredOptions.length === 0;

  const isCacheDisabled = options.cache === false;

  if (isOptionEmpty && !isCacheDisabled) {
    return undefined;
  }

  const { baseDir, env, envFile, verbose, checkTypes } = options;

  const log = removeUndefined({
    mode:
      typeof verbose !== 'undefined'
        ? verbose
          ? 'verbose'
          : 'default'
        : undefined,
  });

  const build = removeUndefined({
    checkTypes,
  });

  const override: CustomIntlayerConfig = removeUndefined({
    log:
      Object.keys(log).length > 0
        ? (log as CustomIntlayerConfig['log'])
        : undefined,
    build: Object.keys(build).length > 0 ? build : undefined,
  });

  return removeUndefined({
    baseDir,
    env,
    envFile,
    override: Object.keys(override).length > 0 ? override : undefined,
    cache: isCacheDisabled ? false : undefined,
  });
};

/**
 * Builds the `intlayer` command tree without parsing any argument.
 * Also read at build time to generate the man pages.
 */
export const createProgram = (): Command => {
  const program = new Command('intlayer');

  program
    .version(
      packageJson.version!,
      '-v, --version',
      'Print the Intlayer CLI version'
    )
    .description('Intlayer CLI');

  // Keep `-V` (commander's default short flag) working alongside `-v`
  program.addOption(
    new Option('-V', 'Print the Intlayer CLI version').hideHelp()
  );
  program.on('option:V', () => {
    console.log(packageJson.version ?? 'unknown');
    process.exit(0);
  });

  // Explicit version subcommand for convenience: `npx intlayer version`
  program
    .command('version')
    .description('Print the Intlayer CLI version')
    .action(() => {
      // Prefer the resolved package.json version; fallback to unknown
      // Keeping output minimal to align with common CLI behavior
      console.log(packageJson.version ?? 'unknown');
    });

  program
    .command('man')
    .description(
      'Open the manual page of intlayer, or of a command (intlayer man fill)'
    )
    .argument('[command]', 'Command to open the manual page of')
    .option(
      '--install [directory]',
      'Link the manual pages into <directory>/man1 so `man intlayer` works. Defaults to the share/man folder next to the intlayer binary'
    )
    .action(
      (
        command: string | undefined,
        options: { install?: boolean | string }
      ) => {
        if (options.install) {
          installManPages({
            directory:
              typeof options.install === 'string' ? options.install : undefined,
          });
          return;
        }

        openManPage({ command });
      }
    );

  /**
   * AUTH
   */
  const loginCmd = program
    .command('login')
    .description('Login to Intlayer')
    .option('--studio-url [studioUrl]', 'Studio URL');

  applyConfigOptions(loginCmd);

  loginCmd.action(async (options) => {
    const { login } = await import('./auth/login');
    const configOptions = extractConfigOptions(options) ?? {
      override: {
        log: {
          prefix: '',
          mode: 'verbose',
        },
      },
    };

    return login({
      studioUrl: options.studioUrl,
      configOptions,
    });
  });

  /**
   * INIT
   */
  const initCmd = program
    .command('init')
    // Options after a subcommand belong to it: `init project --routing` and
    // `init skills --project-root` must not be consumed by `init` itself,
    // which declares the same options. Needs the root to be positional too.
    .enablePositionalOptions()
    .description(
      'Install the Intlayer packages and set up the framework. Use --interactive, or the init subcommands, for the other setup steps (CI, skills, MCP, VS Code, LSP, lint, Studio, …)'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .option('--no-gitignore', 'Do not add .intlayer to .gitignore')
    .option(
      '--no-github-actions',
      'With --interactive: do not scaffold the CI pipelines, even if selected'
    )
    .option(
      '--no-framework-setup',
      'Do not set up the project (Intlayer config, tsconfig, bundler plugin, middleware/proxy, providers in layout/page)'
    )
    .option('--no-eslint', 'Do not enable the Intlayer lint rules')
    .option('--no-prettier', 'Do not add the Intlayer Prettier plugin')
    .option(
      '-i, --interactive',
      'Interactively choose what to set up (packages, skills, MCP, VS Code extension, LSP, …). Needs a terminal'
    )
    .option(
      '--routing <routing>',
      'Locale routing: prefix-no-default | prefix-all | no-prefix | search-params | none'
    )
    .option(
      '--content <layout>',
      'Content declaration layout: multilingual | per-locale | centralized | namespaces'
    )
    .option(
      '--content-format <format>',
      'Content format, used with --content: ts | json (multilingual, per-locale), json | po (centralized, namespaces)'
    )
    .option(
      '--message-format <format>',
      'Message format of JSON catalogs, used with --content centralized | namespaces: icu | i18next | vue-i18n | intlayer'
    )
    .action(async (options) => {
      const {
        init,
        parseLocaleRoutingChoice,
        getRoutingInitOptions,
        getContentInitOptions,
      } = await import('./init');
      return init(
        options.projectRoot,
        {
          noGitignore: options.gitignore === false,
          noGithubActions: options.githubActions === false,
          noFrameworkSetup: options.frameworkSetup === false,
          noEslint: options.eslint === false,
          noPrettier: options.prettier === false,
          upgradeToVersion: packageJson.version,
          ...(options.routing
            ? getRoutingInitOptions(parseLocaleRoutingChoice(options.routing))
            : {}),
          ...getContentInitOptions(
            options.content,
            options.contentFormat,
            options.messageFormat
          ),
        },
        options.interactive === true
      );
    });

  initCmd
    .command('packages')
    .description(
      'Install the missing Intlayer packages and upgrade the outdated ones'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initSteps } = await import('./init');
      return initSteps(options.projectRoot, ['packages'], {
        upgradeToVersion: packageJson.version,
      });
    });

  initCmd
    .command('project')
    .alias('framework')
    .description(
      'Set up the project: Intlayer config, tsconfig, bundler plugin, middleware/proxy, providers in layout/page and .gitignore'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .option('--no-gitignore', 'Do not add .intlayer to .gitignore')
    .option(
      '--routing <routing>',
      'Locale routing: prefix-no-default | prefix-all | no-prefix | search-params | none'
    )
    .option(
      '--content <layout>',
      'Content declaration layout: multilingual | per-locale | centralized | namespaces'
    )
    .option(
      '--content-format <format>',
      'Content format, used with --content: ts | json (multilingual, per-locale), json | po (centralized, namespaces)'
    )
    .option(
      '--message-format <format>',
      'Message format of JSON catalogs, used with --content centralized | namespaces: icu | i18next | vue-i18n | intlayer'
    )
    .action(async (options) => {
      const {
        initSteps,
        parseLocaleRoutingChoice,
        getRoutingInitOptions,
        getContentInitOptions,
      } = await import('./init');
      return initSteps(options.projectRoot, ['projectSetup'], {
        noGitignore: options.gitignore === false,
        ...(options.routing
          ? getRoutingInitOptions(parseLocaleRoutingChoice(options.routing))
          : {}),
        ...getContentInitOptions(
          options.content,
          options.contentFormat,
          options.messageFormat
        ),
      });
    });

  initCmd
    .command('ci')
    .alias('github-actions')
    .description(
      'Scaffold the fill and test pipelines that run on every pull request (GitHub Actions, GitLab CI, Bitbucket Pipelines, Codeberg)'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .option(
      '--provider <provider>',
      'Git provider: github | gitlab | bitbucket | codeberg. Defaults to the host of the origin remote'
    )
    .action(async (options) => {
      const { initSteps, parseCIProvider } = await import('./init');
      return initSteps(options.projectRoot, ['githubActions'], {
        ciProvider: options.provider
          ? parseCIProvider(options.provider)
          : undefined,
      });
    });

  initCmd
    .command('github-app')
    .description(
      'Install the Intlayer GitHub App: it opens a pull request adding the fill and test workflows, and lets Studio commit to the repository'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const [{ initGitHubApp }, { resolveProjectRoot }] = await Promise.all([
        import('./initGitHubApp'),
        import('./init'),
      ]);
      return initGitHubApp(resolveProjectRoot(options.projectRoot));
    });

  initCmd
    .command('vscode-extension')
    .alias('vscode')
    .description(
      'Recommend the Intlayer VS Code extension in .vscode/extensions.json'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initSteps } = await import('./init');
      return initSteps(options.projectRoot, ['vscodeExtension']);
    });

  initCmd
    .command('lsp')
    .description(
      'Configure the Intlayer language server in .vscode/settings.json'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initSteps } = await import('./init');
      return initSteps(options.projectRoot, ['lsp']);
    });

  initCmd
    .command('ai')
    .description(
      'Set up AI translation: install the provider SDK, pick a model and store the API key in .env'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .option('--provider <provider>', 'AI provider (e.g. anthropic, openai)')
    .option('--model <model>', 'Model id (e.g. claude-haiku-5-5)')
    .option('--api-key <apiKey>', 'API key, stored in .env')
    .action(async (options) => {
      const { initAI, parseAiProvider } = await import('./initAI');
      return initAI(options.projectRoot, {
        provider: options.provider
          ? parseAiProvider(options.provider)
          : undefined,
        model: options.model,
        apiKey: options.apiKey,
        intlayerVersion: packageJson.version,
      });
    });

  initCmd
    .command('eslint')
    .alias('lint')
    .description(
      'Enable the Intlayer lint rules (ESLint / oxlint), when the project already lints'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initSteps } = await import('./init');
      return initSteps(options.projectRoot, ['eslint'], {
        upgradeToVersion: packageJson.version,
      });
    });

  initCmd
    .command('prettier')
    .description(
      'Add the Intlayer Prettier plugin, when the project already formats with Prettier'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initSteps } = await import('./init');
      return initSteps(options.projectRoot, ['prettier'], {
        upgradeToVersion: packageJson.version,
      });
    });

  initCmd
    .command('skills')
    .description('Initialize Intlayer skills in the project')
    .option('--project-root [projectRoot]', 'Project root directory')
    .option(
      '-p, --platform <platform>',
      'AI platform (e.g. Claude, Cursor, VSCode). Detected when omitted'
    )
    .option(
      '-s, --skills <skills...>',
      'Skills to install (e.g. Usage Content React). Defaults to the project stack without a terminal'
    )
    .action(async (options) => {
      const { initSkills, parsePlatform, parseSkills } =
        await import('./initSkills');
      await initSkills(options.projectRoot, {
        platform: options.platform
          ? parsePlatform(options.platform)
          : undefined,
        skills: options.skills ? parseSkills(options.skills) : undefined,
      });
    });

  initCmd
    .command('mcp')
    .description('Initialize Intlayer MCP server in the project')
    .option('--project-root [projectRoot]', 'Project root directory')
    .option(
      '-p, --platform <platform>',
      'AI platform (e.g. Claude, Cursor, VSCode). Detected when omitted'
    )
    .option(
      '-t, --transport <transport>',
      'stdio (local server, default without a terminal) | sse (hosted)'
    )
    .action(async (options) => {
      const { initMCP, parseMCPTransport } = await import('./initMCP');
      const { parsePlatform } = await import('./initSkills');
      return initMCP(options.projectRoot, {
        platform: options.platform
          ? parsePlatform(options.platform)
          : undefined,
        transport: options.transport
          ? parseMCPTransport(options.transport)
          : undefined,
      });
    });

  initCmd
    .command('studio')
    .description(
      'Log in to Intlayer Studio through your browser, then store the credentials in your .env'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initStudio } = await import('./init');
      return initStudio(options.projectRoot);
    });

  initCmd
    .command('editor')
    .description(
      'Install intlayer-editor to edit your content from your running app, and enable it in the config'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initEditor } = await import('./initEditor');
      return initEditor(options.projectRoot, {
        intlayerVersion: packageJson.version,
      });
    });

  initCmd
    .command('analytics')
    .description(
      'Install @intlayer/analytics to track which content is shown and run A/B tests on it'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initAnalytics } = await import('./initAnalytics');
      return initAnalytics(options.projectRoot, {
        intlayerVersion: packageJson.version,
      });
    });

  initCmd
    .command('database')
    .description(
      'Install @intlayer/db and zod to store app data in multilingual tables translated by AI'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initDatabase } = await import('./initDatabase');
      return initDatabase(options.projectRoot, {
        intlayerVersion: packageJson.version,
      });
    });

  initCmd
    .command('repository')
    .description(
      'Connect the git repository of the project (GitHub, GitLab, Bitbucket, Codeberg, Gitee) to its Studio project and set its build settings, through your browser'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .action(async (options) => {
      const { initRepository } = await import('./init');
      return initRepository(options.projectRoot);
    });

  initCmd
    .command('infra')
    .description(
      'Set up the Intlayer infrastructure: desktop app, all-in-one Docker container or Docker Compose stack (runs https://intlayer.org/install.sh, or install.ps1 on Windows)'
    )
    .option(
      '-m, --mode <mode>',
      'Skip the menu: desktop | docker | compose (required without a terminal)'
    )
    .action(async (options) => {
      const { initInfra, parseInfraMode } = await import('./initInfra');
      return initInfra({
        mode: options.mode ? parseInfraMode(options.mode) : undefined,
      });
    });

  initCmd
    .command('extension')
    .alias('chrome-extension')
    .description(
      'Install the Intlayer Chrome extension or Firefox add-on in your browser'
    )
    .option(
      '-b, --browser <browsers...>',
      'Browsers to open the store page for: chrome | firefox. Without a terminal, the links are only printed'
    )
    .action(async (options) => {
      const { initChromeExtension, parseExtensionBrowsers } =
        await import('./initChromeExtension');
      return initChromeExtension({
        browsers: options.browser
          ? parseExtensionBrowsers(options.browser)
          : undefined,
      });
    });

  /**
   * UPGRADE
   */
  program
    .command('upgrade')
    .description(
      'Upgrade every Intlayer package (plugins, editor, MCP included) to the latest version, migrate the configuration files, then install and register the lint / Prettier plugins and refresh the MCP server entries and the installed skills'
    )
    .option('--project-root [projectRoot]', 'Project root directory')
    .option(
      '--dry-run',
      'List the packages and skills to upgrade and the configuration keys to migrate, without writing any file'
    )
    .option('--tag <tag>', 'npm dist-tag to upgrade to (e.g. canary)', 'latest')
    .option('--no-eslint', 'Do not install or register the Intlayer lint rules')
    .option(
      '--no-prettier',
      'Do not install or register the Intlayer Prettier plugin'
    )
    .action(async (options) => {
      // Importing the command already loads the configuration
      pauseConfigurationValidation(true);
      const { upgrade } = await import('./upgrade');
      return upgrade(options.projectRoot, {
        dryRun: options.dryRun === true,
        distTag: options.tag,
        noEslint: options.eslint === false,
        noPrettier: options.prettier === false,
      });
    });

  /**
   * DICTIONARIES
   */

  const dictionariesProgram = program
    .command('dictionary')
    .alias('dictionaries')
    .alias('dic')
    .description('Dictionaries operations');

  // Dictionary build command
  const buildOptions = {
    description: 'Build the dictionaries',
    options: [
      ['-w, --watch', 'Watch for changes'],
      ['--skip-prepare', 'Skip the prepare step'],
      ['--with [with...]', 'Start command in parallel with the build'],
      ['--check-types', 'Check TypeScript type and log errors'],
    ],
  };

  // Add build command to dictionaries program
  const dictionariesBuildCmd = dictionariesProgram
    .command('build')
    .description(buildOptions.description);

  applyOptions(dictionariesBuildCmd, buildOptions.options);
  applyConfigOptions(dictionariesBuildCmd);
  dictionariesBuildCmd.action(async (options) => {
    const { build } = await import('./build');
    await build({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  // Add build command to root program as well
  const rootBuildCmd = program
    .command('build')
    .description(buildOptions.description);

  applyOptions(rootBuildCmd, buildOptions.options);
  applyConfigOptions(rootBuildCmd);
  rootBuildCmd.action(async (options) => {
    const { build } = await import('./build');
    await build({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  const watchOptions = {
    description: 'Watch the dictionaries changes',
    options: [['--with [with...]', 'Start command in parallel with the build']],
  };

  // Add build command to dictionaries program
  const dictionariesWatchCmd = dictionariesProgram
    .command('watch')
    .description(buildOptions.description);

  applyOptions(dictionariesWatchCmd, watchOptions.options);
  applyConfigOptions(dictionariesWatchCmd);
  dictionariesWatchCmd.action(async (options) => {
    const { watchContentDeclaration } = await import('./watch');
    watchContentDeclaration({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  // Add build command to root program as well
  const rootWatchCmd = program
    .command('watch')
    .description(buildOptions.description);

  applyOptions(rootWatchCmd, watchOptions.options);
  applyConfigOptions(rootWatchCmd);
  rootWatchCmd.action(async (options) => {
    const { watchContentDeclaration } = await import('./watch');
    watchContentDeclaration({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  // Dictionary pull command
  const pullOptions = {
    description: 'Pull dictionaries from the server',
    options: [
      ['-d, --dictionaries [ids...]', 'List of dictionary IDs to pull'],
      [
        '--dictionary [ids...]',
        'List of dictionary IDs to pull (alias for --dictionaries)',
      ],
      ['--new-dictionaries-path [path]', 'Path to save the new dictionaries'],
    ],
  };

  // Add pull command to dictionaries program
  const dictionariesPullCmd = dictionariesProgram
    .command('pull')
    .description(pullOptions.description);

  applyOptions(dictionariesPullCmd, pullOptions.options);
  applyConfigOptions(dictionariesPullCmd);
  dictionariesPullCmd.action(async (options) => {
    const { pull } = await import('./pull');
    // Merge dictionary aliases
    const dictionaries = [
      ...(options.dictionaries ?? []),
      ...(options.dictionary ?? []),
    ];

    pull({
      ...options,
      dictionaries: dictionaries.length > 0 ? dictionaries : undefined,
      configOptions: extractConfigOptions(options),
    });
  });

  // Add pull command to root program as well
  const rootPullCmd = program
    .command('pull')
    .description(pullOptions.description);

  applyOptions(rootPullCmd, pullOptions.options);
  applyConfigOptions(rootPullCmd);
  rootPullCmd.action(async (options) => {
    const { pull } = await import('./pull');
    // Merge dictionary aliases
    const dictionaries = [
      ...(options.dictionaries ?? []),
      ...(options.dictionary ?? []),
    ];

    pull({
      ...options,
      dictionaries: dictionaries.length > 0 ? dictionaries : undefined,
      configOptions: extractConfigOptions(options),
    });
  });

  // Dictionary push command
  const pushOptions = {
    description:
      'Push all dictionaries. Create or update the pushed dictionaries',
    options: [
      ['-d, --dictionaries [ids...]', 'List of dictionary IDs to push'],
      [
        '--dictionary [ids...]',
        'List of dictionary IDs to push (alias for --dictionaries)',
      ],
      [
        '-r, --delete-locale-dictionary',
        'Delete local files for successfully pushed remote dictionaries',
      ],
      [
        '-k, --keep-locale-dictionary',
        'Keep the local dictionaries after pushing',
      ],
      [
        '--build [build]',
        'Build the dictionaries before pushing to ensure the content is up to date. True will force the build, false will skip the build, undefined will allow using the cache of the build',
      ],
    ],
  };

  // Add push command to dictionaries program
  const dictionariesPushCmd = dictionariesProgram
    .command('push')
    .description(pushOptions.description);

  applyOptions(dictionariesPushCmd, pushOptions.options);
  applyConfigOptions(dictionariesPushCmd);
  applyGitOptions(dictionariesPushCmd);

  dictionariesPushCmd.action(async (options) => {
    const { push } = await import('./push/push');
    // Merge dictionary aliases
    const dictionaries = [
      ...(options.dictionaries || []),
      ...(options.dictionary || []),
    ];

    return push({
      ...options,
      dictionaries: dictionaries.length > 0 ? dictionaries : undefined,
      gitOptions: extractGitOptions(options),
      configOptions: extractConfigOptions(options),
    } as FillOptions);
  });

  // Add push command to root program as well
  const rootPushCmd = program
    .command('push')
    .description(pushOptions.description);

  applyOptions(rootPushCmd, pushOptions.options);
  applyConfigOptions(rootPushCmd);
  applyGitOptions(rootPushCmd);

  rootPushCmd.action(async (options) => {
    const { push } = await import('./push/push');
    // Merge dictionary aliases
    const dictionaries = [
      ...(options.dictionaries || []),
      ...(options.dictionary || []),
    ];

    return push({
      ...options,
      dictionaries: dictionaries.length > 0 ? dictionaries : undefined,
      gitOptions: extractGitOptions(options),
      configOptions: extractConfigOptions(options),
    } as FillOptions);
  });

  /**
   * CONFIGURATION
   */

  // Define the parent command
  const configurationProgram = program
    .command('configuration')
    .alias('config')
    .alias('conf')
    .description('Configuration operations');

  const configGetCmd = configurationProgram
    .command('get')
    .description('Get the configuration');

  applyConfigOptions(configGetCmd);
  configGetCmd.action(async (options) => {
    const { getConfig } = await import('./config');
    getConfig({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  const configMigrateCmd = configurationProgram
    .command('migrate')
    .description(
      'Move the former keys of the configuration file to their current place (editor, studio.backendURL, content, compiler, sync plugins)'
    )
    .option(
      '--file <file>',
      'Configuration file to migrate, such as a preset (default: the configuration file of the project and of its workspaces)'
    )
    .option('--dry-run', 'List the keys to move without writing the file');

  applyConfigOptions(configMigrateCmd);
  configMigrateCmd.action(async (options) => {
    // Importing the command already loads the configuration
    pauseConfigurationValidation(true);
    const { migrateConfig } = await import('./migrateConfig');
    return migrateConfig({
      file: options.file,
      dryRun: options.dryRun === true,
      configOptions: extractConfigOptions(options),
    });
  });

  const configExplainCmd = configurationProgram
    .command('explain')
    .argument('<file>', 'Component or content file, from the project root')
    .description(
      'Show the content rule applied to a file, the rules set aside and why, and where its content goes'
    );

  applyConfigOptions(configExplainCmd);
  configExplainCmd.action(async (file: string, options) => {
    const { explainConfig } = await import('./explainConfig');
    return explainConfig(file, {
      configOptions: extractConfigOptions(options),
    });
  });

  /** Flags of the commands that push the tables of `database.tables`. */
  const databasePushOptions = [
    ['--dry-run', 'Report the table changes without applying them'],
    [
      '--force',
      'Apply incompatible table changes; records failing the new schema are marked invalid',
    ],
  ];

  // Define the `push config` subcommand and add it to the `push` command
  const configPushCmd = configurationProgram
    .command('push')
    .description(
      'Push the configuration, then the tables of database.tables if any'
    );

  applyOptions(configPushCmd, databasePushOptions);
  applyConfigOptions(configPushCmd);
  configPushCmd.action(async (options) => {
    const { pushConfig } = await import('./pushConfig');
    try {
      await pushConfig({
        ...options,
        dryRun: options.dryRun === true,
        force: options.force === true,
        configOptions: extractConfigOptions(options),
      });
    } catch (error) {
      getAppLogger()(extractErrorMessage(error), { level: 'error' });
      process.exitCode = 1;
    }
  });

  /**
   * DATABASE
   */

  const databaseProgram = program
    .command('database')
    .alias('db')
    .description('Intlayer Database operations');

  const databasePushCmd = databaseProgram
    .command('push')
    .description('Push the tables of database.tables only');

  applyOptions(databasePushCmd, databasePushOptions);
  applyConfigOptions(databasePushCmd);
  databasePushCmd.action(async (options) => {
    const { pushDatabase } = await import('./pushDatabase');
    return pushDatabase({
      dryRun: options.dryRun === true,
      force: options.force === true,
      configOptions: extractConfigOptions(options),
    });
  });

  const databaseMigrateCmd = databaseProgram
    .command('migrate')
    .description(
      'Run the pending migrations written as a function (db/migrations)'
    );

  applyConfigOptions(databaseMigrateCmd);
  databaseMigrateCmd.action(async (options) => {
    const { migrateDatabase } = await import('./migrateDatabase');
    return migrateDatabase({ configOptions: extractConfigOptions(options) });
  });

  const databaseMigrationProgram = databaseProgram
    .command('migration')
    .description('Manage the migrations of Intlayer Database');

  const databaseRevertCmd = databaseMigrationProgram
    .command('revert <id>')
    .description(
      'Undo an applied migration outside production (file name without extension)'
    );

  applyConfigOptions(databaseRevertCmd);
  databaseRevertCmd.action(async (migrationId: string, options) => {
    const { revertDatabaseMigration } = await import('./migrateDatabase');
    return revertDatabaseMigration(migrationId, {
      configOptions: extractConfigOptions(options),
    });
  });

  /**
   * PROJECTS
   */

  const projectsProgram = program
    .command('projects')
    .alias('project')
    .description('List Intlayer projects');

  const projectsListCmd = projectsProgram
    .command('list')
    .description('List all Intlayer projects in the directory')
    .option('--base-dir [baseDir]', 'Base directory to search from')
    .option(
      '--git-root',
      'Search from the git root directory instead of the base directory'
    )
    .option('--json', 'Output the results as JSON');

  projectsListCmd.action(async (options) => {
    const { listProjectsCommand } = await import('./listProjects');
    listProjectsCommand({
      baseDir: options.baseDir,
      gitRoot: options.gitRoot,
      json: options.json,
    });
  });

  // Add alias for projects list command at root level
  const rootProjectsListCmd = program
    .command('projects-list')
    .alias('pl')
    .description('List all Intlayer projects in the directory')
    .option('--base-dir [baseDir]', 'Base directory to search from')
    .option(
      '--git-root',
      'Search from the git root directory instead of the base directory'
    )
    .option('--absolute', 'Output the results as absolute paths')
    .option('--json', 'Output the results as JSON');

  rootProjectsListCmd.action(async (options) => {
    const { listProjectsCommand } = await import('./listProjects');
    listProjectsCommand({
      baseDir: options.baseDir,
      gitRoot: options.gitRoot,
      json: options.json,
      absolute: options.absolute,
    });
  });

  /**
   * CONTENT DECLARATION
   */

  const contentProgram = program
    .command('content')
    .description('Content declaration operations');

  contentProgram
    .command('list')
    .description('List the content declaration files')
    .option('--json', 'Output the results as JSON')
    .option('--absolute', 'Output the results as absolute paths')
    .action(async (options) => {
      const { listContentDeclaration } =
        await import('./listContentDeclaration');
      listContentDeclaration({
        json: options.json,
        absolute: options.absolute,
      });
    });

  // Add alias for content list command
  program
    .command('list')
    .description('List the content declaration files')
    .option('--json', 'Output the results as JSON')
    .option('--absolute', 'Output the results as absolute paths')
    .action(async (options) => {
      const { listContentDeclaration } =
        await import('./listContentDeclaration');
      listContentDeclaration({
        json: options.json,
        absolute: options.absolute,
      });
    });

  const testProgram = contentProgram
    .command('test')
    .description('Test if there are missing translations')
    .option(
      '--build [build]',
      'Build the dictionaries before testing to ensure the content is up to date. True will force the build, false will skip the build, undefined will allow using the cache of the build'
    );

  applyConfigOptions(testProgram);
  testProgram.action(async (options) => {
    const { testMissingTranslations } = await import('./test');
    testMissingTranslations({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  // Add alias for content test command
  const rootTestCmd = program
    .command('test')
    .description('Test if there are missing translations')
    .option(
      '--build [build]',
      'Build the dictionaries before testing to ensure the content is up to date. True will force the build, false will skip the build, undefined will allow using the cache of the build'
    );

  applyConfigOptions(rootTestCmd);
  rootTestCmd.action(async (options) => {
    const { testMissingTranslations } = await import('./test');
    testMissingTranslations({
      ...options,
      configOptions: extractConfigOptions(options),
    });
  });

  const fillProgram = program
    .command('fill')
    .description('Fill the dictionaries')
    .option('-f, --file [files...]', 'List of Dictionary files to fill')
    .option('--source-locale [sourceLocale]', 'Source locale to translate from')
    .option(
      '--output-locales [outputLocales...]',
      'Target locales to translate to'
    )
    .option(
      '--mode [mode]',
      'Fill mode: complete, review. Complete will fill all missing content, review will fill missing content and review existing keys',
      'complete'
    )
    .option('-k, --keys [keys...]', 'Filter dictionaries based on keys')
    .option(
      '--key [keys...]',
      'Filter dictionaries based on keys (alias for --keys)'
    )
    .option(
      '--excluded-keys [excludedKeys...]',
      'Filter out dictionaries based on keys'
    )
    .option(
      '--excluded-key [excludedKeys...]',
      'Filter out dictionaries based on keys (alias for --excluded-keys)'
    )
    .option(
      '--path-filter [pathFilters...]',
      'Filter dictionaries based on glob pattern'
    )
    .option(
      '--build [build]',
      'Build the dictionaries before filling to ensure the content is up to date. True will force the build, false will skip the build, undefined will allow using the cache of the build'
    )
    .option(
      '--skip-metadata',
      'Skip filling missing metadata (description, title, tags) for dictionaries'
    )
    .option(
      '--no-component-context',
      'Do not send the source component of compiler-extracted dictionaries to the AI as translation context'
    )
    .option(
      '--no-memory',
      'Ask the AI for every text, instead of using again the translations the project already has'
    )
    .option(
      '--no-journal',
      'Do not translate again the texts whose source changed, and leave the journal file as it is'
    );

  applyConfigOptions(fillProgram);
  applyAIOptions(fillProgram);
  applyGitOptions(fillProgram);

  fillProgram.action(async (options) => {
    const { fill } = await import('./fill/fill');
    // Merge key aliases
    const keys = [...(options.keys ?? []), ...(options.key ?? [])];
    const excludedKeys = [
      ...(options.excludedKeys ?? []),
      ...(options.excludedKey ?? []),
    ];
    // Merge dictionary aliases
    const dictionaries = [
      ...(options.dictionaries ?? []),
      ...(options.dictionary ?? []),
    ];

    await fill({
      ...options,
      keys: keys.length > 0 ? keys : undefined,
      excludedKeys: excludedKeys.length > 0 ? excludedKeys : undefined,
      dictionaries: dictionaries.length > 0 ? dictionaries : undefined,
      aiOptions: extractAiOptions(options),
      gitOptions: extractGitOptions(options),
      configOptions: extractConfigOptions(options),
    } as FillOptions);
  });

  /**
   * DOCS
   */

  const docParams = [
    ['--doc-pattern [docPattern...]', 'Documentation pattern'],
    [
      '--excluded-glob-pattern [excludedGlobPattern...]',
      'Excluded glob pattern',
    ],
    [
      '--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]',
      'Number of simultaneous file processed',
    ],
    ['--locales [locales...]', 'Locales'],
    ['--base-locale [baseLocale]', 'Base locale'],
    [
      '--custom-instructions [customInstructions]',
      'Custom instructions added to the prompt. Usefull to apply specific rules regarding formatting, urls translation, etc.',
    ],
    [
      '--skip-if-modified-before [skipIfModifiedBefore]',
      'Skip the file if it has been modified before the given time. Can be an absolute time as "2025-12-05" (string or Date) or a relative time in ms `1 * 60 * 60 * 1000` (1 hour). This option check update time of the file using the `fs.stat` method. So it could be impacted by Git or other tools that modify the file.',
    ],
    [
      '--skip-if-modified-after [skipIfModifiedAfter]',
      'Skip the file if it has been modified within the given time. Can be an absolute time as "2025-12-05" (string or Date) or a relative time in ms `1 * 60 * 60 * 1000` (1 hour). This option check update time of the file using the `fs.stat` method. So it could be impacted by Git or other tools that modify the file.',
    ],
    ['--skip-if-exists', 'Skip the file if it already exists'],
  ];

  const docProgram = program
    .command('doc')
    .description('Documentation operations');

  const translateProgram = docProgram
    .command('translate')
    .description('Translate the documentation');

  applyConfigOptions(translateProgram);
  applyAIOptions(translateProgram);
  applyGitOptions(translateProgram);
  applyOptions(translateProgram, docParams);

  translateProgram.action(async (options) => {
    const { translateDoc } = await import('./translateDoc/translateDoc');
    return translateDoc({
      docPattern: options.docPattern,
      excludedGlobPattern: options.excludedGlobPattern,
      locales: options.locales,
      baseLocale: options.baseLocale,
      aiOptions: extractAiOptions(options),
      gitOptions: extractGitOptions(options),
      nbSimultaneousFileProcessed: options.nbSimultaneousFileProcessed,
      configOptions: extractConfigOptions(options),
      customInstructions: options.customInstructions,
      skipIfModifiedBefore: options.skipIfModifiedBefore,
      skipIfModifiedAfter: options.skipIfModifiedAfter,
      skipIfExists: options.skipIfExists,
    });
  });

  const reviewProgram = docProgram
    .command('review')
    .description('Review the documentation')
    .option(
      '--mode [mode]',
      'How the review runs: "apply" (default) translates the diverging blocks with AI and writes the files; "report" calls no AI and logs the blocks that need attention (line numbers and content, for both locales) to help another agent generate the translations; "synthesis" calls no AI and only logs the final recap of the documents that are up to date and the ones that have blocks to edit.',
      'apply'
    );

  applyConfigOptions(reviewProgram);
  applyAIOptions(reviewProgram);
  applyGitOptions(reviewProgram);
  applyOptions(reviewProgram, docParams);

  reviewProgram.action(async (options) => {
    const { reviewDoc } = await import('./reviewDoc/reviewDoc');
    await reviewDoc({
      docPattern: options.docPattern,
      excludedGlobPattern: options.excludedGlobPattern,
      locales: options.locales,
      baseLocale: options.baseLocale,
      aiOptions: extractAiOptions(options),
      gitOptions: extractGitOptions(options),
      nbSimultaneousFileProcessed: options.nbSimultaneousFileProcessed,
      configOptions: extractConfigOptions(options),
      customInstructions: options.customInstructions,
      skipIfModifiedBefore: options.skipIfModifiedBefore,
      skipIfModifiedAfter: options.skipIfModifiedAfter,
      skipIfExists: options.skipIfExists,
      mode: options.mode,
    });
  });

  const searchProgram = docProgram
    .command('search')
    .description('Search the documentation')
    .argument('<query>', 'Search query')
    .option('--limit [limit]', 'Limit the number of results', '10');

  applyConfigOptions(searchProgram);

  searchProgram.action(async (query, options) => {
    const { searchDoc } = await import('./searchDoc');
    return searchDoc({
      query,
      limit: options.limit ? parseInt(options.limit, 10) : 10,
      configOptions: extractConfigOptions(options),
    });
  });

  /**
   * LIVE SYNC
   */

  const liveOptions = [
    ['--with [with...]', 'Start command in parallel with the live sync'],
    [
      '--snapshot <path>',
      'File keeping Studio content between two runs, served at startup while Studio cannot be reached',
    ],
  ];

  const liveCmd = program
    .command('live')
    .description(
      'Live sync - Serve the content and feature flags changed in Studio without a rebuild'
    )
    .argument(
      '[ports]',
      'Proxy mode, <public port>:<application port> (e.g. 3000:4143): one port serves the application (started with PORT=<application port>) and the live routes under /_intlayer'
    );

  applyOptions(liveCmd, liveOptions);
  applyConfigOptions(liveCmd);

  liveCmd.action(async (ports: string | undefined, options) => {
    const { liveSync } = await import('./liveSync');
    return liveSync({
      ...options,
      ports,
      configOptions: extractConfigOptions(options),
    });
  });

  /**
   * EDITOR
   */

  const editorProgram = program
    .command('editor')
    .description('Visual editor operations');

  const editorStartCmd = editorProgram
    .command('start')
    .description('Start the Intlayer visual editor');

  applyConfigOptions(editorStartCmd);

  editorStartCmd.action(async (options) => {
    const { startEditor } = await import('./editor');
    startEditor({
      env: options.env,
      envFile: options.envFile,
    });
  });

  /**
   * EXTRACT
   */
  const extractProgram = program
    .command('extract')
    .alias('ext')
    .description(
      'Extract strings from components to be placed in a .content file close to the component'
    );

  applyConfigOptions(extractProgram);

  extractProgram
    .option('-f, --file [files...]', 'List of files to extract')
    .option('--code-only', 'Only extract the component code', false)
    .option('--declaration-only', 'Only generate content declaration', false)
    .option(
      '--check',
      'Check, without writing, that no text is left to extract or missing from its dictionary (CI)',
      false
    )
    .action(async (options) => {
      if (options.check) {
        const { checkExtraction } = await import('./extractCheck');

        await checkExtraction({
          files: options.file,
          configOptions: extractConfigOptions(options),
        });
        return;
      }

      const { extract } = await import('./extract');
      extract({
        files: options.file,
        configOptions: extractConfigOptions(options),
        codeOnly: options.codeOnly,
        declarationOnly: options.declarationOnly,
      });
    });

  /**
   * STANDALONE
   */
  const bundleCmd = program
    .command('standalone')
    .description('Create a standalone bundle of the application content')
    .option(
      '-o, --outfile [outfile]',
      'Output file for the bundle',
      'intlayer-bundle.js'
    )
    .option('--packages [packages...]', 'List of packages to bundle')
    .option('--version [version]', 'Version of the packages to bundle')
    .option('--minify', 'Minify the output')
    .option('--platform [platform]', 'Target platform', 'browser')
    .option('--format [format]', 'Output format', 'esm')
    .action(async (options) => {
      const { bundle } = await import('./bundle');
      bundle({
        outfile: options.outfile,
        bundlePackages: options.packages,
        version: options.version,
        minify: options.minify,
        platform: options.platform,
        format: options.format,
        configOptions: extractConfigOptions(options),
      });
    });

  applyConfigOptions(bundleCmd);

  /**
   * SCAN
   */
  const scanCmd = program
    .command('scan')
    .description(
      'Scan a website to measure its page size and audit its i18n / SEO health'
    )
    .argument(
      '<url>',
      'URL or domain of the website to scan (e.g. intlayer.org)'
    )
    .option('--no-deep', 'Disable the deeper puppeteer-based render scan')
    .option('--json', 'Output the results as JSON');

  applyConfigOptions(scanCmd);

  scanCmd.action(async (url, options) => {
    const { scan } = await import('./scan');
    return scan(url, {
      deep: options.deep,
      json: options.json,
      configOptions: extractConfigOptions(options),
    });
  });

  /**
   * CI / AUTOMATION
   *
   * `--ci` is accepted by every command. It re-runs the same command (flag
   * stripped) in every Intlayer project of the repository, injecting
   * per-project credentials from INTLAYER_PROJECT_CREDENTIALS. Handled once at
   * the program level so no action needs to know about it: the process exits
   * with the aggregated status once every project has run.
   */
  program.hook('preAction', async (_program, actionCommand) => {
    if (!actionCommand.opts().ci) return;

    const { runCI } = await import('./ci');
    process.exit(await runCI(process.argv.slice(2)));
  });

  // Hand the arguments after a subcommand name to that subcommand in order, so
  // `init` can let its subcommands own the options it declares too (see
  // `initCmd`). Set last: commands created before do not inherit it.
  program.enablePositionalOptions();

  return program;
};

/**
 * Set the API for the CLI
 *
 * Example of commands:
 *
 * npm run intlayer build --watch
 * npm run intlayer push --dictionaries id1 id2 id3 --deleteLocaleDir
 */
export const setAPI = (): Command => {
  const isWithCommand = process.argv.includes('--with');

  if (!isWithCommand) {
    setPrefix('');
  }

  // npm 12 and Bun ignore the package.json `man` field: link the pages on the
  // first run of the global binary so `man intlayer` works with no setup
  linkGlobalManPages();

  const program = createProgram();

  // Every command must be registered before parsing: commander dispatches
  // synchronously, so anything added after this line is an unknown command.
  program.parse(process.argv);

  return program;
};
