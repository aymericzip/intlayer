import { join } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { ROUTING_MODE } from '@intlayer/config/defaultValues';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { getAlias } from '@intlayer/config/utils';
import { initConfig } from '../initConfig';
import {
  setCompilerOutputInConfig,
  setDictionaryLocaleInConfig,
  setEnableProxyInConfig,
  setRoutingModeInConfig,
  setRoutingStorageOnlyInConfig,
} from './cms';
import {
  DocumentationRouter,
  type DocumentationRouterType,
  getDocumentationUrl,
} from './documentationRouter';
import { setupFramework } from './frameworkSetup';
import { upgradeIntlayerPackages } from './upgradeIntlayerPackages';
import type { CompatSyncConfig, RoutingMode } from './utils';
import {
  ANGULAR_WORKSPACE_FILE,
  addAngularBuildPlugin,
  registersAngularPlugin,
  getCustomEsbuildOnlyOptions,
  addIntlayerPluginToPrettierConfig,
  addIntlayerPluginToPrettierScriptConfig,
  addIntlayerPluginToPrettierYamlConfig,
  addIntlayerPresetToEslintFlatConfig,
  addIntlayerRulesToOxlintConfig,
  BACKEND_INTLAYER_PACKAGES,
  CONTENT_DECLARATION_ROUTE_IGNORE_PATTERN,
  detectCompatI18nLibraries,
  detectJsonLocalePattern,
  detectLinguiCatalogPattern,
  detectMissingIntlayerPackages,
  detectNextIntlMessagesPattern,
  detectPackageManager,
  ESLINT_FLAT_CONFIG_FILES,
  ensureDirectory,
  exists,
  findTsConfigFiles,
  getGithubWorkflows,
  getMetroConfigTemplate,
  hasAngularIntlayerBuilders,
  INTLAYER_ESBUILD_PLUGIN,
  NGX_TRANSLATE_ESBUILD_PLUGIN,
  hasIntlayerVitePlugin,
  hasTanStackRouterVitePlugin,
  hasLegacyEslint,
  hasLintTooling,
  hasPrettier,
  hasUrlRoutingFramework,
  installPackages,
  isIntlayerPackageName,
  JSON_PRETTIER_CONFIG_FILES,
  LINT_PLUGIN_PACKAGE_NAME,
  MINIMUM_ESLINT_MAJOR,
  moveCompatPackagesToDevDependencies,
  type OxlintConfig,
  type PackageManager,
  PRETTIER_PLUGIN_PACKAGE_NAME,
  type PrettierConfig,
  parseJSONWithComments,
  readFileFromRoot,
  replaceViteConfigPluginImportSource,
  resolveGithubWorkflowsContext,
  SCRIPT_PRETTIER_CONFIG_FILES,
  setAngularIntlayerBuilders,
  setTanStackRouteFileIgnorePattern,
  setupNextCompilerBabelConfig,
  type ToolConfigPatchResult,
  updateAstroConfig,
  updateIntlayerConfigWithSyncPlugin,
  updateMetroConfig,
  updateNextConfig,
  updateNextConfigForNextI18next,
  updateNextConfigForNextIntl,
  updateNextConfigForNextTranslate,
  updateNuxtConfig,
  updateNuxtConfigForNuxtjsI18n,
  updateViteConfig,
  updateViteConfigForCompatPlugin,
  writeFileToRoot,
  YAML_PRETTIER_CONFIG_FILES,
} from './utils';
import {
  type CatalogMessageFormat,
  type ContentFormat,
  type ContentLayout,
  getContentLayoutSetup,
} from './utils/contentLayout';

export {
  DocumentationRouter,
  type DocumentationRouterType,
  getDocumentationUrl,
};

/**
 * Resolves the default dev-server URL of the detected framework, used as the
 * `editor.applicationURL` of the generated configuration file. Frameworks that
 * embed Vite (Astro, SvelteKit, …) are checked before the bare Vite fallback so
 * their own dev port wins.
 */
export const getDefaultApplicationURL = (
  dependencies: Record<string, string>
): string => {
  if (dependencies.next) return 'http://localhost:3000';
  if (dependencies.astro) return 'http://localhost:4321';
  if (dependencies['@angular/core']) return 'http://localhost:4200';
  if (dependencies.nuxt) return 'http://localhost:3000';
  if (dependencies['@sveltejs/kit']) return 'http://localhost:5173';
  if (dependencies['react-scripts']) return 'http://localhost:3000';
  if (dependencies.vite) return 'http://localhost:5173';

  return 'http://localhost:3000';
};

/**
 * OPTIONS
 */
export type InitOptions = {
  noGitignore?: boolean;
  /** Skip scaffolding the `fill` and `test` GitHub Actions workflows. */
  noGithubActions?: boolean;
  /**
   * Skip installing missing Intlayer dependencies and upgrading the Intlayer
   * packages of every `package.json` to their latest version.
   */
  noInstallPackages?: boolean;
  /** Skip adding the Intlayer extension to `.vscode/extensions.json`. */
  noVscodeExtension?: boolean;
  /** Skip writing the Intlayer LSP configuration to `.vscode/settings.json`. */
  noLsp?: boolean;
  /** Skip enabling the Intlayer lint rules (ESLint / oxlint). */
  noEslint?: boolean;
  /** Skip adding the Intlayer Prettier plugin (sorts translation keys). */
  noPrettier?: boolean;
  /**
   * Skip the project setup: tsconfig types/aliases, the Intlayer config file,
   * bundler/framework configs and framework-specific
   * scaffolding (middleware/proxy, providers in layout/page). Defaults to
   * enabled.
   */
  noFrameworkSetup?: boolean;
  /** Skip logging the final success message and documentation link. */
  skipFinalMessage?: boolean;
  /**
   * Version to install the missing Intlayer packages at (typically the running
   * CLI version). Already declared Intlayer packages are upgraded to the latest
   * published version instead.
   */
  upgradeToVersion?: string;
  /**
   * Locale routing strategy to write to `routing.mode` in the generated/existing
   * Intlayer configuration file. When omitted, the configuration default
   * (`prefix-no-default`) is kept.
   */
  routingMode?: RoutingMode;
  /**
   * Whether the app routes by locale through the Intlayer proxy (middleware).
   * Written to `routing.enableProxy` in the configuration file and drives the
   * framework scaffolding: `false` skips the proxy file and any locale route
   * segment. When omitted, the configured value is kept (unset means enabled).
   */
  enableProxy?: boolean;
  /**
   * How content declarations are organized. `.content` layouts set
   * `compiler.output` (and `dictionary.locale` for `per-locale`); catalog
   * layouts register the syncJSON / syncPO plugin. When omitted, the
   * configuration template default is kept.
   */
  contentLayout?: ContentLayout;
  /**
   * File format of the content declarations, used with `contentLayout`. A
   * format the layout does not accept falls back to the layout default.
   */
  contentFormat?: ContentFormat;
  /**
   * Message syntax of JSON catalogs (centralized / namespaces layouts), written
   * to the syncJSON `format` option. Defaults to `icu`.
   */
  contentMessageFormat?: CatalogMessageFormat;
};

/**
 * Patches the first existing file of `configFiles` with `patch`, logging the
 * outcome. Resolves to `undefined` when no candidate exists or its shape is not
 * supported, so the caller can print the manual snippet.
 */
const patchFirstConfigFile = async (
  rootDir: string,
  configFiles: string[],
  patch: (content: string, extension: string) => ToolConfigPatchResult,
  description: string
): Promise<ToolConfigPatchResult['status'] | undefined> => {
  for (const configFile of configFiles) {
    if (!(await exists(rootDir, configFile))) continue;

    try {
      const content = await readFileFromRoot(rootDir, configFile);
      const result = patch(content, configFile.split('.').pop() ?? 'js');

      if (result.status === 'updated') {
        await writeFileToRoot(rootDir, configFile, result.content);
        logger(`${v} Added ${description} to ${colorizePath(configFile)}`);
      } else if (result.status === 'already') {
        logger(
          `${v} ${colorizePath(configFile)} already includes ${description}`
        );
      }

      return result.status === 'unsupported' ? undefined : result.status;
    } catch {
      return undefined;
    }
  }

  return undefined;
};

/**
 * Installs `prettier-plugin-intlayer` (when the package step is skipped) and
 * registers it in the first JSON Prettier config found: `.prettierrc.json`, a
 * JSON `.prettierrc`, or the `prettier` field of `package.json`. Any other
 * config format gets the snippet printed instead.
 */
const setupPrettierPlugin = async (
  rootDir: string,
  allDependencies: Record<string, string>,
  packageManager: PackageManager,
  options?: InitOptions
): Promise<void> => {
  const pluginName = colorize(PRETTIER_PLUGIN_PACKAGE_NAME, ANSIColors.MAGENTA);

  if (
    options?.noInstallPackages &&
    !allDependencies[PRETTIER_PLUGIN_PACKAGE_NAME]
  ) {
    const pluginSpecifier = options.upgradeToVersion
      ? `${PRETTIER_PLUGIN_PACKAGE_NAME}@${options.upgradeToVersion}`
      : PRETTIER_PLUGIN_PACKAGE_NAME;

    try {
      installPackages(rootDir, [pluginSpecifier], packageManager, true);
      logger(`${v} Installed: ${pluginName}`);
    } catch {
      logger(
        `${x} Failed to install ${PRETTIER_PLUGIN_PACKAGE_NAME}. Please install it manually.`,
        { level: 'warn' }
      );
    }
  }

  /** Patches one JSON config; `undefined` when it is missing or not JSON. */
  const patchJsonConfig = async (
    configPath: string,
    selectConfig: (fileContent: Record<string, unknown>) => unknown
  ): Promise<boolean | undefined> => {
    if (!(await exists(rootDir, configPath))) return undefined;

    try {
      const fileContent = parseJSONWithComments(
        await readFileFromRoot(rootDir, configPath)
      ) as Record<string, unknown>;
      const prettierConfig = selectConfig(fileContent);

      // A shared config referenced by name (`"prettier": "@org/prettier"`).
      if (typeof prettierConfig !== 'object' || prettierConfig === null) {
        return undefined;
      }

      const isUpdated = addIntlayerPluginToPrettierConfig(
        prettierConfig as PrettierConfig
      );

      if (isUpdated) {
        await writeFileToRoot(
          rootDir,
          configPath,
          `${JSON.stringify(fileContent, null, 2)}\n`
        );
      }

      logger(
        isUpdated
          ? `${v} Added ${pluginName} to ${colorizePath(configPath)}`
          : `${v} ${colorizePath(configPath)} already includes ${pluginName}`
      );

      return isUpdated;
    } catch {
      return undefined;
    }
  };

  for (const configPath of JSON_PRETTIER_CONFIG_FILES) {
    if ((await patchJsonConfig(configPath, (config) => config)) !== undefined) {
      return;
    }
  }

  const packageJsonResult = await patchJsonConfig(
    'package.json',
    (packageJson) => packageJson.prettier
  );

  if (packageJsonResult !== undefined) return;

  const scriptResult = await patchFirstConfigFile(
    rootDir,
    [...SCRIPT_PRETTIER_CONFIG_FILES, ...YAML_PRETTIER_CONFIG_FILES],
    (content, extension) =>
      extension === 'yaml' || extension === 'yml'
        ? addIntlayerPluginToPrettierYamlConfig(content)
        : addIntlayerPluginToPrettierScriptConfig(content),
    pluginName
  );

  if (scriptResult !== undefined) return;

  logger([
    colorize('Intlayer Prettier plugin →', ANSIColors.MAGENTA),
    colorize(
      `Add ${PRETTIER_PLUGIN_PACKAGE_NAME} to the plugins of your Prettier config, to sort the keys of t(), plural(), enu() and select():`,
      ANSIColors.GREY_LIGHT
    ),
    colorize(
      `  { "plugins": ["${PRETTIER_PLUGIN_PACKAGE_NAME}"] }`,
      ANSIColors.GREY_LIGHT
    ),
    colorizePath(DocumentationRouter.Prettier),
  ]);
};

/**
 * MAIN LOGIC
 */
export const initIntlayer = async (rootDir: string, options?: InitOptions) => {
  logger(colorize('Checking Intlayer configuration...', ANSIColors.CYAN));

  // READ PACKAGE.JSON
  const packageJsonPath = 'package.json';
  if (!(await exists(rootDir, packageJsonPath))) {
    logger(
      `${x} No ${colorizePath('package.json')} found. Please run this script from the project root.`,
      { level: 'error' }
    );
    process.exit(1);
  }

  const packageJsonContent = await readFileFromRoot(rootDir, packageJsonPath);
  let packageJson: Record<string, any>;
  try {
    packageJson = JSON.parse(packageJsonContent);
  } catch {
    logger(`${x} Could not parse ${colorizePath('package.json')}.`, {
      level: 'error',
    });
    process.exit(1);
  }

  // Determine the correct documentation URL based on dependencies
  const guideUrl = getDocumentationUrl(packageJson);

  const allDeps: Record<string, string> = {
    ...(packageJson.dependencies ?? {}),
    ...(packageJson.devDependencies ?? {}),
  };

  // MOVE COMPAT PACKAGES (e.g. next-intl) REPLACED BY @INTLAYER/* TO DEVDEPENDENCIES
  // Part of the package step: the move pairs with installing the adapters.
  const movedPackages = options?.noInstallPackages
    ? []
    : moveCompatPackagesToDevDependencies(packageJson);
  if (movedPackages.length > 0) {
    const indentation = packageJsonContent.match(/^[ \t]+(?=")/m)?.[0] ?? 2;
    const trailingNewline = packageJsonContent.endsWith('\n') ? '\n' : '';
    await writeFileToRoot(
      rootDir,
      packageJsonPath,
      `${JSON.stringify(packageJson, null, indentation)}${trailingNewline}`
    );
    for (const pkg of movedPackages) {
      logger(
        `${v} Moved ${colorize(pkg, ANSIColors.MAGENTA)} from dependencies to devDependencies`
      );
    }
  }

  // INSTALL MISSING INTLAYER DEPENDENCIES
  const packageManager = detectPackageManager(rootDir);

  // lingui keeps its catalogs as `.po` (default) or `.json`. Detect which so the
  // matching sync plugin (`syncPO` / `syncJSON`) + dev dependency are chosen.
  const linguiPresent = Boolean(
    allDeps['@lingui/core'] ||
    allDeps['@lingui/react'] ||
    allDeps['@intlayer/lingui']
  );

  const linguiCatalog = linguiPresent
    ? await detectLinguiCatalogPattern(rootDir)
    : null;

  // `linguiCatalogFormat` resolution:
  // 1. Filesystem scan result (authoritative when catalogs already exist)
  // 2. Fallback: 'po' (lingui's default) when lingui is installed but no
  //    catalogs have been generated yet.
  const linguiCatalogFormat: 'po' | 'json' | null =
    linguiCatalog?.format ?? (linguiPresent ? 'po' : null);

  const {
    packagesToInstall,
    devPackagesToInstall,
    compatSyncConfig,
    compatVitePluginConfig,
    pendingCompatAdapters,
  } = detectMissingIntlayerPackages(allDeps, {
    linguiCatalogFormat,
    dependencies: packageJson.dependencies,
    devDependencies: packageJson.devDependencies,
    skipLintPlugin: options?.noEslint,
    skipPrettierPlugin: options?.noPrettier,
  });

  /** Whether the compat adapter for a library is not released yet. */
  const isCompatAdapterPending = (adapterPackage: string): boolean =>
    pendingCompatAdapters.includes(adapterPackage);

  if (pendingCompatAdapters.length > 0) {
    logger(
      `${x} No released Intlayer adapter yet for ${pendingCompatAdapters
        .map((adapterPackage) => colorize(adapterPackage, ANSIColors.MAGENTA))
        .join(
          ', '
        )} — keeping your current i18n library and only syncing its catalogs with Intlayer.`,
      { level: 'warn' }
    );
  }

  // Catalog content layouts use the same sync pipeline as the compat
  // libraries. A detected compat library keeps precedence — its own catalog
  // format/template is authoritative.
  const contentLayoutSetup = options?.contentLayout
    ? getContentLayoutSetup(
        options.contentLayout,
        options.contentFormat,
        options.contentMessageFormat
      )
    : undefined;
  const layoutSyncConfig = compatSyncConfig
    ? undefined
    : contentLayoutSetup?.syncConfig;

  if (layoutSyncConfig) {
    const syncPluginPackage =
      layoutSyncConfig.plugin === 'po'
        ? '@intlayer/sync-po-plugin'
        : '@intlayer/sync-json-plugin';

    if (
      !allDeps[syncPluginPackage] &&
      !devPackagesToInstall.includes(syncPluginPackage)
    ) {
      devPackagesToInstall.push(syncPluginPackage);
    }
  }

  if (!options?.noInstallPackages) {
    const withVersion = (packages: string[]): string[] =>
      options?.upgradeToVersion
        ? packages.map((pkg) =>
            isIntlayerPackageName(pkg)
              ? `${pkg}@${options.upgradeToVersion}`
              : pkg
          )
        : packages;

    if (packagesToInstall.length > 0) {
      logger(
        colorize('Installing missing Intlayer dependencies...', ANSIColors.CYAN)
      );
      try {
        installPackages(
          rootDir,
          withVersion(packagesToInstall),
          packageManager
        );
        logger(
          `${v} Installed: ${packagesToInstall.map((pkg) => colorize(pkg, ANSIColors.MAGENTA)).join(', ')}`
        );
      } catch {
        logger(
          `${x} Failed to install packages. Please install manually: ${packagesToInstall.join(' ')}`,
          { level: 'warn' }
        );
      }
    }

    if (devPackagesToInstall.length > 0) {
      logger(
        colorize(
          'Installing missing Intlayer dev dependencies...',
          ANSIColors.CYAN
        )
      );
      try {
        installPackages(
          rootDir,
          withVersion(devPackagesToInstall),
          packageManager,
          true
        );
        logger(
          `${v} Installed: ${devPackagesToInstall.map((pkg) => colorize(pkg, ANSIColors.MAGENTA)).join(', ')}`
        );
      } catch {
        logger(
          `${x} Failed to install dev packages. Please install manually: ${devPackagesToInstall.join(' ')}`,
          { level: 'warn' }
        );
      }
    }

    // UPGRADE INTLAYER DEPENDENCIES TO LATEST
    await upgradeIntlayerPackages(rootDir);
  }

  // CHECK .GITIGNORE
  const gitignorePath = '.gitignore';
  if (
    !options?.noGitignore &&
    !options?.noFrameworkSetup &&
    (await exists(rootDir, gitignorePath))
  ) {
    const gitignoreContent = await readFileFromRoot(rootDir, gitignorePath);

    if (!gitignoreContent.includes('intlayer')) {
      const newContent = `${gitignoreContent}\n# Intlayer\n.intlayer\n`;
      await writeFileToRoot(rootDir, gitignorePath, newContent);
      logger(
        `${v} Added ${colorizePath('.intlayer')} to ${colorizePath(gitignorePath)}`
      );
    } else {
      logger(`${v} ${colorizePath(gitignorePath)} already includes .intlayer`);
    }
  }

  // SCAFFOLD GITHUB ACTIONS WORKFLOWS (fill + test)
  // Generate two workflows whose commands match the detected package manager:
  // - intlayer-fill.yml: auto-fills missing translations on pull requests
  // - intlayer-test.yml: fails the PR when required locales are missing
  // Every command runs with `--ci`, which iterates over the Intlayer
  // project(s) of the repository. GitHub only triggers workflows stored at the
  // repository root, so in a monorepo the files are written to the git root
  // (see resolveGithubWorkflowsContext).
  if (!options?.noGithubActions) {
    const workflowsContext = await resolveGithubWorkflowsContext(
      rootDir,
      packageManager
    );
    const workflows = getGithubWorkflows(
      workflowsContext.packageManager,
      workflowsContext.options
    );

    for (const workflow of workflows) {
      if (await exists(workflowsContext.workflowsRootDir, workflow.filePath)) {
        logger(`${v} ${colorizePath(workflow.filePath)} already exists`);
        continue;
      }

      try {
        await ensureDirectory(
          workflowsContext.workflowsRootDir,
          join('.github', 'workflows')
        );
        await writeFileToRoot(
          workflowsContext.workflowsRootDir,
          workflow.filePath,
          workflow.content
        );
        logger(
          `${v} Added GitHub Actions workflow ${colorizePath(workflow.filePath)}`
        );
      } catch {
        logger(
          `${x} Could not create ${colorizePath(workflow.filePath)}. You may need to add it manually.`,
          { level: 'warn' }
        );
      }
    }
  }

  // CHECK VS CODE EXTENSION RECOMMENDATIONS
  const vscodeDir = '.vscode';
  const extensionsJsonPath = join(vscodeDir, 'extensions.json');
  const extensionId = 'intlayer.intlayer-vs-code-extension';

  if (!options?.noVscodeExtension) {
    try {
      let extensionsConfig: { recommendations: string[] } = {
        recommendations: [],
      };

      if (await exists(rootDir, extensionsJsonPath)) {
        const content = await readFileFromRoot(rootDir, extensionsJsonPath);
        extensionsConfig = parseJSONWithComments(content);
      } else {
        await ensureDirectory(rootDir, vscodeDir);
      }

      if (!extensionsConfig.recommendations) {
        extensionsConfig.recommendations = [];
      }

      if (!extensionsConfig.recommendations.includes(extensionId)) {
        extensionsConfig.recommendations.push(extensionId);
        await writeFileToRoot(
          rootDir,
          extensionsJsonPath,
          JSON.stringify(extensionsConfig, null, 2)
        );
        logger(
          `${v} Added ${colorize(extensionId, ANSIColors.MAGENTA)} to ${colorizePath(extensionsJsonPath)}`
        );
      } else {
        logger(
          `${v} ${colorizePath(extensionsJsonPath)} already includes ${colorize(extensionId, ANSIColors.MAGENTA)}`
        );
      }
    } catch {
      logger(
        `${x} Could not update ${colorizePath(extensionsJsonPath)}. You may need to add ${colorize(extensionId, ANSIColors.MAGENTA)} manually.`,
        { level: 'warn' }
      );
    }
  }

  // CHECK VS CODE LSP SETTINGS
  const settingsJsonPath = join(vscodeDir, 'settings.json');

  if (!options?.noLsp) {
    try {
      let settingsConfig: Record<string, unknown> = {};

      if (await exists(rootDir, settingsJsonPath)) {
        const content = await readFileFromRoot(rootDir, settingsJsonPath);
        settingsConfig = parseJSONWithComments(content);
      } else {
        await ensureDirectory(rootDir, vscodeDir);
      }

      let settingsUpdated = false;

      if (!settingsConfig['intlayer.languageServer.command']) {
        settingsConfig['intlayer.languageServer.command'] = 'npx';
        settingsUpdated = true;
      }

      if (!settingsConfig['intlayer.languageServer.args']) {
        settingsConfig['intlayer.languageServer.args'] = ['@intlayer/lsp'];
        settingsUpdated = true;
      }

      if (settingsUpdated) {
        await writeFileToRoot(
          rootDir,
          settingsJsonPath,
          JSON.stringify(settingsConfig, null, 2)
        );
        logger(
          `${v} Updated ${colorizePath(settingsJsonPath)} with LSP configuration`
        );
      } else {
        logger(
          `${v} ${colorizePath(settingsJsonPath)} already includes LSP configuration`
        );
      }
    } catch {
      logger(
        `${x} Could not update ${colorizePath(settingsJsonPath)}. You may need to add the LSP settings manually.`,
        { level: 'warn' }
      );
    }
  }

  // CHECK LINT RULES (eslint-plugin-intlayer)
  //
  // Gated on the project already having a linter installed: with no ESLint or
  // oxlint there is nothing to plug the rules into, and the guidance below
  // would just be noise. The same check gates the install in
  // `detectMissingIntlayerPackages`, so the two never disagree.
  //
  // `.oxlintrc.json` is plain JSON. An ESLint flat config is JavaScript: it is
  // patched through the AST when its export is an array or a
  // `defineConfig(…)`-style call, otherwise the snippet is printed.
  if (!options?.noEslint && hasLegacyEslint(allDeps)) {
    logger(
      `${x} ${colorize(LINT_PLUGIN_PACKAGE_NAME, ANSIColors.MAGENTA)} needs ESLint ${MINIMUM_ESLINT_MAJOR}+ (flat config) — skipped the Intlayer lint rules. Upgrade ESLint to enable them: ${colorizePath(DocumentationRouter.ESLint)}`,
      { level: 'warn' }
    );
  }

  if (!options?.noEslint && hasLintTooling(allDeps)) {
    // Without the package step (`intlayer init eslint`), the lint step
    // installs its own plugin so the rules it enables can resolve.
    if (options?.noInstallPackages && !allDeps[LINT_PLUGIN_PACKAGE_NAME]) {
      const lintPluginSpecifier = options.upgradeToVersion
        ? `${LINT_PLUGIN_PACKAGE_NAME}@${options.upgradeToVersion}`
        : LINT_PLUGIN_PACKAGE_NAME;

      try {
        installPackages(rootDir, [lintPluginSpecifier], packageManager, true);
        logger(
          `${v} Installed: ${colorize(LINT_PLUGIN_PACKAGE_NAME, ANSIColors.MAGENTA)}`
        );
      } catch {
        logger(
          `${x} Failed to install ${LINT_PLUGIN_PACKAGE_NAME}. Please install it manually.`,
          { level: 'warn' }
        );
      }
    }

    const oxlintConfigPath = '.oxlintrc.json';
    const hasOxlintConfig = await exists(rootDir, oxlintConfigPath);
    // An oxlint-only project without a config gets one; with ESLint around,
    // the rules go into the ESLint config instead.
    const shouldCreateOxlintConfig =
      !hasOxlintConfig && Boolean(allDeps.oxlint) && !allDeps.eslint;

    if (hasOxlintConfig || shouldCreateOxlintConfig) {
      try {
        const oxlintConfig: OxlintConfig = hasOxlintConfig
          ? parseJSONWithComments(
              await readFileFromRoot(rootDir, oxlintConfigPath)
            )
          : {};

        if (addIntlayerRulesToOxlintConfig(oxlintConfig)) {
          await writeFileToRoot(
            rootDir,
            oxlintConfigPath,
            JSON.stringify(oxlintConfig, null, 2)
          );
          logger(
            `${v} ${hasOxlintConfig ? 'Added the Intlayer lint rules to' : 'Created'} ${colorizePath(oxlintConfigPath)}`
          );
        } else {
          logger(
            `${v} ${colorizePath(oxlintConfigPath)} already includes the Intlayer lint rules`
          );
        }
      } catch {
        logger(
          `${x} Could not update ${colorizePath(oxlintConfigPath)}. You may need to add ${colorize(LINT_PLUGIN_PACKAGE_NAME, ANSIColors.MAGENTA)} manually.`,
          { level: 'warn' }
        );
      }
    }

    // ESLint flat config — patched when its export is an array or a
    // `defineConfig(…)`-style call; any other shape gets the snippet.
    const eslintResult = allDeps.eslint
      ? await patchFirstConfigFile(
          rootDir,
          ESLINT_FLAT_CONFIG_FILES,
          addIntlayerPresetToEslintFlatConfig,
          `the ${colorize(LINT_PLUGIN_PACKAGE_NAME, ANSIColors.MAGENTA)} preset`
        )
      : undefined;

    if (allDeps.eslint && eslintResult === undefined) {
      logger([
        colorize('Intlayer lint rules →', ANSIColors.MAGENTA),
        colorize(
          `Add the ${LINT_PLUGIN_PACKAGE_NAME} preset to the array your ESLint flat config exports, to catch hardcoded text and dynamic calls the compiler cannot optimize:`,
          ANSIColors.GREY_LIGHT
        ),
        colorize(
          `  import intlayer from '${LINT_PLUGIN_PACKAGE_NAME}';\n\n  export default [\n    // ...your existing config\n    ...intlayer.configs.recommended,\n  ];`,
          ANSIColors.GREY_LIGHT
        ),
        colorizePath(DocumentationRouter.ESLint),
      ]);
    }
  }

  // CHECK PRETTIER PLUGIN (prettier-plugin-intlayer)
  //
  // Gated on the project already formatting with Prettier. Only JSON configs
  // (`.prettierrc.json`, a JSON `.prettierrc`, the `prettier` field of
  // `package.json`) are patched; a JS/YAML/TOML config gets the snippet.
  if (!options?.noPrettier && hasPrettier(allDeps)) {
    await setupPrettierPlugin(rootDir, allDeps, packageManager, options);
  }

  // PROJECT SETUP
  // Everything below edits the project itself: tsconfig types and aliases, the
  // Intlayer config file, bundler/framework configs and the
  // framework scaffolding. It only runs with the framework setup step, so
  // picking e.g. only the CI or editor steps never creates project files.
  if (!options?.noFrameworkSetup) {
    // CHECK TSCONFIGS
    const tsConfigFiles = await findTsConfigFiles(rootDir);
    let hasTsConfig = false;

    for (const fileName of tsConfigFiles) {
      if (await exists(rootDir, fileName)) {
        hasTsConfig = true;
        try {
          const fileContent = await readFileFromRoot(rootDir, fileName);
          const config = parseJSONWithComments(fileContent);
          const typeDefinition = './.intlayer/**/*.ts';

          let updated = false;

          if (!config.include) {
            // Skip if no include array (solution-style)
          } else if (
            Array.isArray(config.include) &&
            !(config.include as string[]).some((pattern: string) =>
              pattern.includes('.intlayer')
            )
          ) {
            config.include.push(typeDefinition);
            updated = true;
          } else if (config.include.includes(typeDefinition)) {
            logger(
              `${v} ${colorizePath(fileName)} already includes intlayer types`
            );
          }

          if (updated) {
            await writeFileToRoot(
              rootDir,
              fileName,
              JSON.stringify(config, null, 2)
            );
            logger(
              `${v} Updated ${colorizePath(fileName)} to include intlayer types`
            );
          }
        } catch {
          logger(
            `${x} Could not parse or update ${colorizePath(fileName)}. You may need to add ${colorizePath('.intlayer/types/**/*.ts')} manually.`,
            { level: 'warn' }
          );
        }
      }
    }

    // INITIALIZE CONFIG FILE
    const format = hasTsConfig ? 'intlayer.config.ts' : 'intlayer.config.mjs';

    // Detect the locale JSON file pattern already in the project so we can
    // insert the matching locales into the config and produce the most
    // accurate source template for compat libraries.
    const detectedPattern = await detectJsonLocalePattern(rootDir);

    const isConfigCreated = await initConfig(format, rootDir, {
      locales: detectedPattern?.locales,
      applicationURL: getDefaultApplicationURL(allDeps),
    });

    // APPLY CONTENT LAYOUT — `.content` FILES
    // Point `compiler.output` at the chosen declaration files; per-locale
    // declarations also get `dictionary.locale` set to the default locale.
    if (contentLayoutSetup?.compilerOutput) {
      await setCompilerOutputInConfig(
        rootDir,
        contentLayoutSetup.compilerOutput
      );
    }

    if (contentLayoutSetup?.isPerLocale) {
      await setDictionaryLocaleInConfig(rootDir);
    }

    // INJECT SYNC PLUGIN FOR COMPAT LIBRARIES / CATALOG CONTENT LAYOUTS
    const syncConfigToInject: CompatSyncConfig | undefined =
      compatSyncConfig ?? layoutSyncConfig;

    if (syncConfigToInject) {
      // For next-intl / use-intl, the messages path is authoritatively declared
      // in `i18n/request.ts` (e.g. `import(`../messages/${locale}.json`)`), so we
      // read it directly. It usually resolves to a single file per locale (no
      // `${key}` segment), whose first-level keys are namespaces — so the compat
      // config carries `splitKeys: true` to emit one dictionary per namespace.
      // Falls back to file-system globbing otherwise.
      const nextIntlMessagesPattern =
        allDeps['next-intl'] ||
        allDeps['@intlayer/next-intl'] ||
        allDeps['use-intl'] ||
        allDeps['@intlayer/use-intl']
          ? await detectNextIntlMessagesPattern(rootDir)
          : null;

      // lingui authoritatively resolves to `…/{locale}/messages.{po,json}`, where
      // the `messages` filename becomes the dictionary key. Prefer it so a `.po`
      // project gets `syncPO` (the generic JSON glob only sees `.json`). An
      // explicit content layout keeps its own template.
      const sourceTemplate = compatSyncConfig
        ? (linguiCatalog?.template ??
          nextIntlMessagesPattern?.template ??
          detectedPattern?.template)
        : undefined;

      const resolvedSyncConfig = {
        ...syncConfigToInject,
        ...(sourceTemplate ? { sourceTemplate } : {}),
      };

      const syncPluginPackage =
        resolvedSyncConfig.plugin === 'po'
          ? '@intlayer/sync-po-plugin'
          : '@intlayer/sync-json-plugin';
      const syncPluginName =
        resolvedSyncConfig.plugin === 'po' ? 'syncPO' : 'syncJSON';

      // `splitKeys` only makes sense for a single file holding several namespaces.
      // If the resolved template addresses one namespace per file (`${key}`
      // segment), each file is already a single namespace — drop the flag so
      // syncJSON keeps one dictionary per file.
      if (
        resolvedSyncConfig.splitKeys &&
        resolvedSyncConfig.sourceTemplate.includes('${key}')
      ) {
        resolvedSyncConfig.splitKeys = false;
      }

      const intlayerConfigCandidates = [
        'intlayer.config.ts',
        'intlayer.config.mjs',
        'intlayer.config.js',
        'intlayer.config.cjs',
      ];

      for (const configFile of intlayerConfigCandidates) {
        if (await exists(rootDir, configFile)) {
          const configContent = await readFileFromRoot(rootDir, configFile);

          if (!configContent.includes(syncPluginPackage)) {
            const extension = configFile.split('.').pop()!;
            const updatedConfigContent = updateIntlayerConfigWithSyncPlugin(
              configContent,
              extension,
              resolvedSyncConfig
            );
            await writeFileToRoot(rootDir, configFile, updatedConfigContent);
            logger(
              `${v} Updated ${colorizePath(configFile)} with ${syncPluginName} compat plugin`
            );
          } else {
            logger(
              `${v} ${colorizePath(configFile)} already includes ${syncPluginName} plugin`
            );
          }
          break;
        }
      }
    }

    // APPLY ROUTING
    // An explicit choice (interactive prompt / `--routing`) is written to
    // `routing.mode` + `routing.enableProxy`. Without one, a freshly created
    // config is adapted to the project: frontends get prefix routing through
    // the proxy (the template ships it disabled), projects without URL routing
    // (backend, React Native…) keep only `routing.storage`. An existing config
    // is never rewritten without an explicit choice. A compat i18n library
    // owns the app routing, so its config keeps the template's disabled proxy:
    // compat bundler plugins wrap `intlayer()`, which would register it.
    const hasUrlRouting = hasUrlRoutingFramework(allDeps);
    const hasCompatI18nLibrary = detectCompatI18nLibraries(allDeps).length > 0;
    const shouldApplyDefaultRouting =
      isConfigCreated &&
      options?.routingMode === undefined &&
      !hasCompatI18nLibrary;

    if (shouldApplyDefaultRouting && !hasUrlRouting) {
      await setRoutingStorageOnlyInConfig(rootDir);
    }

    const routingMode =
      options?.routingMode ??
      (shouldApplyDefaultRouting && hasUrlRouting ? ROUTING_MODE : undefined);
    const enableProxy =
      options?.enableProxy ??
      (shouldApplyDefaultRouting && hasUrlRouting ? true : undefined);

    if (routingMode) {
      await setRoutingModeInConfig(rootDir, routingMode);
    }

    if (enableProxy !== undefined) {
      await setEnableProxyInConfig(rootDir, enableProxy);
    }

    let hasAliasConfiguration = false;

    // CHECK VITE CONFIG
    const viteConfigs = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs'];

    for (const file of viteConfigs) {
      if (await exists(rootDir, file)) {
        hasAliasConfiguration = true;
        const content = await readFileFromRoot(rootDir, file);
        const extension = file.split('.').pop()!;

        if (compatVitePluginConfig) {
          const { replacesVitePlugin } = compatVitePluginConfig;

          if (content.includes(compatVitePluginConfig.pluginPackageSource)) {
            logger(
              `${v} ${colorizePath(file)} already includes ${compatVitePluginConfig.pluginPackageSource}`
            );
          } else if (
            replacesVitePlugin &&
            content.includes(replacesVitePlugin.fromPackageSource)
          ) {
            // Drop-in replacement: rewrite the original i18n vite plugin's import
            // source, keeping its binding and call site (e.g. lingui).
            const updatedContent = replaceViteConfigPluginImportSource(
              content,
              replacesVitePlugin.importName,
              replacesVitePlugin.fromPackageSource,
              compatVitePluginConfig.pluginPackageSource
            );
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to import ${replacesVitePlugin.importName} from ${compatVitePluginConfig.pluginPackageSource}`
            );
          } else {
            const updatedContent = updateViteConfigForCompatPlugin(
              content,
              extension,
              compatVitePluginConfig
            );
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include ${compatVitePluginConfig.pluginFunctionName} compat plugin`
            );
          }
        } else if (hasIntlayerVitePlugin(content)) {
          // A compat adapter plugin (e.g. `reactI18nextVitePlugin`) already wraps
          // `intlayer()` internally, so skip adding a redundant standalone plugin.
          logger(
            `${v} ${colorizePath(file)} already includes an Intlayer plugin`
          );
        } else {
          const updatedContent = updateViteConfig(content, extension);
          await writeFileToRoot(rootDir, file, updatedContent);
          logger(
            `${v} Updated ${colorizePath(file)} to include Intlayer plugin`
          );
        }

        // TanStack Router treats every file under `routes/` as a route, so
        // co-located `.content.*` files must be ignored explicitly.
        if (
          hasTanStackRouterVitePlugin(await readFileFromRoot(rootDir, file))
        ) {
          const routerConfigResult = await patchFirstConfigFile(
            rootDir,
            [file],
            setTanStackRouteFileIgnorePattern,
            colorize('routeFileIgnorePattern', ANSIColors.GREY_LIGHT)
          );

          if (routerConfigResult === undefined) {
            logger(
              `${x} Could not set ${colorize('routeFileIgnorePattern', ANSIColors.GREY_LIGHT)} in ${colorizePath(file)}. Add ${colorize(`routeFileIgnorePattern: '${CONTENT_DECLARATION_ROUTE_IGNORE_PATTERN}'`, ANSIColors.GREY_LIGHT)} to the TanStack Router options so .content files are not treated as routes.`,
              { level: 'warn' }
            );
          }
        }
        break;
      }
    }

    // CHECK NEXT CONFIG
    const nextConfigs = ['next.config.js', 'next.config.mjs', 'next.config.ts'];
    let isNextJsProject = false;

    for (const file of nextConfigs) {
      if (await exists(rootDir, file)) {
        isNextJsProject = true;
        hasAliasConfiguration = true;
        const content = await readFileFromRoot(rootDir, file);
        const extension = file.split('.').pop()!;

        if (allDeps['next-i18next'] || allDeps['@intlayer/next-i18next']) {
          if (!content.includes('@intlayer/next-i18next')) {
            const updatedContent = updateNextConfigForNextI18next(
              content,
              extension
            );
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include Intlayer next-i18next compat plugin`
            );
          } else {
            logger(
              `${v} ${colorizePath(file)} already includes @intlayer/next-i18next`
            );
          }
        } else if (allDeps['next-intl'] || allDeps['@intlayer/next-intl']) {
          if (!content.includes('@intlayer/next-intl/plugin')) {
            const updatedContent = updateNextConfigForNextIntl(
              content,
              extension
            );
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include Intlayer next-intl compat plugin`
            );
          } else {
            logger(
              `${v} ${colorizePath(file)} already includes @intlayer/next-intl/plugin`
            );
          }
        } else if (isCompatAdapterPending('@intlayer/next-translate')) {
          logger(
            `${v} Kept ${colorizePath(file)} untouched (next-translate stays in charge)`
          );
        } else if (
          allDeps['next-translate'] ||
          allDeps['@intlayer/next-translate']
        ) {
          if (!content.includes('@intlayer/next-translate')) {
            const updatedContent = updateNextConfigForNextTranslate(
              content,
              extension
            );
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include Intlayer next-translate compat plugin`
            );
          } else {
            logger(
              `${v} ${colorizePath(file)} already includes @intlayer/next-translate`
            );
          }
        } else if (!content.includes('next-intlayer')) {
          const updatedContent = updateNextConfig(content, extension);
          await writeFileToRoot(rootDir, file, updatedContent);
          logger(
            `${v} Updated ${colorizePath(file)} to include Intlayer plugin`
          );
        }
        break;
      }
    }

    // CHECK NEXT.JS COMPILER (BABEL)
    // When a Next.js project already uses Babel, install @intlayer/babel and print
    // the compiler + build-optimization plugins (extract, purge, minify, optimize)
    // to add. SWC projects need no setup: withIntlayer injects @intlayer/swc.
    if (isNextJsProject) {
      await setupNextCompilerBabelConfig({
        rootDir,
        packageManager,
        allDeps,
        skipInstall: Boolean(options?.noInstallPackages),
      });
    }

    // CHECK OTHER FRAMEWORKS CONFIG
    const astroConfigs = [
      'astro.config.mjs',
      'astro.config.js',
      'astro.config.ts',
      'astro.config.cjs',
    ];

    for (const file of astroConfigs) {
      if (await exists(rootDir, file)) {
        hasAliasConfiguration = true;

        if (file.startsWith('astro.config.')) {
          const content = await readFileFromRoot(rootDir, file);

          if (!content.includes('astro-intlayer')) {
            const extension = file.split('.').pop()!;
            const updatedContent = updateAstroConfig(content, extension);
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include Intlayer integration`
            );
          }
        }
        break;
      }
    }

    const nuxtConfigs = ['nuxt.config.js', 'nuxt.config.ts'];
    for (const file of nuxtConfigs) {
      if (await exists(rootDir, file)) {
        hasAliasConfiguration = true;

        const content = await readFileFromRoot(rootDir, file);

        if (isCompatAdapterPending('@intlayer/nuxtjs-i18n')) {
          logger(
            `${v} Kept ${colorizePath(file)} untouched (@nuxtjs/i18n stays in charge)`
          );
        } else if (allDeps['@nuxtjs/i18n']) {
          if (!content.includes('@intlayer/nuxtjs-i18n')) {
            const updatedContent = updateNuxtConfigForNuxtjsI18n(content);
            await writeFileToRoot(rootDir, file, updatedContent);
            logger(
              `${v} Updated ${colorizePath(file)} to include @intlayer/nuxtjs-i18n module`
            );
          } else {
            logger(
              `${v} ${colorizePath(file)} already includes @intlayer/nuxtjs-i18n`
            );
          }
        } else if (!content.includes('nuxt-intlayer')) {
          const updatedContent = updateNuxtConfig(content);
          await writeFileToRoot(rootDir, file, updatedContent);
          logger(
            `${v} Updated ${colorizePath(file)} to include Intlayer module`
          );
        }
        break;
      }
    }

    // CHECK ANGULAR WORKSPACE
    // The `angular-intlayer` builders run Angular's own and register the
    // Intlayer esbuild plugin, which also resolves the Intlayer aliases.
    if (await exists(rootDir, ANGULAR_WORKSPACE_FILE)) {
      hasAliasConfiguration = true;

      const content = await readFileFromRoot(rootDir, ANGULAR_WORKSPACE_FILE);
      const contentWithBuilders = setAngularIntlayerBuilders(content);
      const usesNgxTranslate =
        Boolean(
          allDeps['@ngx-translate/core'] || allDeps['@intlayer/ngx-translate']
        ) && !isCompatAdapterPending('@intlayer/ngx-translate');
      const updatedContent = usesNgxTranslate
        ? addAngularBuildPlugin(
            contentWithBuilders,
            NGX_TRANSLATE_ESBUILD_PLUGIN
          )
        : contentWithBuilders;
      const workspaceFile = colorizePath(ANGULAR_WORKSPACE_FILE);

      if (updatedContent !== content) {
        await writeFileToRoot(rootDir, ANGULAR_WORKSPACE_FILE, updatedContent);
      }

      if (contentWithBuilders !== content) {
        // custom-esbuild options can keep the build and serve targets as is.
        const updatedTargets = contentWithBuilders.includes(
          '"angular-intlayer:application"'
        )
          ? 'build, serve and test'
          : 'test';

        logger(
          `${v} Updated ${workspaceFile} to ${updatedTargets} with the Intlayer builders`
        );
      } else if (hasAngularIntlayerBuilders(content)) {
        logger(`${v} ${workspaceFile} already uses the Intlayer builders`);
      }

      if (updatedContent !== contentWithBuilders) {
        logger(
          `${v} Added ${colorize(NGX_TRANSLATE_ESBUILD_PLUGIN, ANSIColors.MAGENTA)} to the esbuild plugins of ${workspaceFile}`
        );
      }

      const customEsbuildOnlyOptions =
        getCustomEsbuildOnlyOptions(updatedContent);

      if (
        updatedContent.includes('"@angular-builders/custom-esbuild:') &&
        customEsbuildOnlyOptions.length > 0
      ) {
        const keptBuildersMessage = `${workspaceFile} sets ${customEsbuildOnlyOptions.join(', ')}, which the Intlayer builders do not support: the build and serve targets keep the ${colorize('@angular-builders/custom-esbuild', ANSIColors.MAGENTA)} builders`;
        const registersIntlayerPlugin =
          (await registersAngularPlugin(
            rootDir,
            updatedContent,
            INTLAYER_ESBUILD_PLUGIN
          )) ||
          (await registersAngularPlugin(
            rootDir,
            updatedContent,
            NGX_TRANSLATE_ESBUILD_PLUGIN
          ));

        if (registersIntlayerPlugin) {
          logger(`${v} ${keptBuildersMessage}, with the Intlayer plugin`);
        } else {
          logger(
            `${x} ${keptBuildersMessage}. Register the Intlayer plugin in their esbuild plugins: ${colorizePath(guideUrl)}`,
            { level: 'warn' }
          );
        }
      } else if (!hasAngularIntlayerBuilders(updatedContent)) {
        logger(
          updatedContent.includes('"@angular-builders/')
            ? `${x} ${workspaceFile} uses custom builders, kept as is. Register the Intlayer plugin in their configuration: ${colorizePath(guideUrl)}`
            : `${x} Could not set the Intlayer builders in ${workspaceFile}: no ${colorize('@angular/build', ANSIColors.MAGENTA)} target found. Set them up manually: ${colorizePath(guideUrl)}`,
          { level: 'warn' }
        );
      } else if (
        usesNgxTranslate &&
        !(await registersAngularPlugin(
          rootDir,
          updatedContent,
          NGX_TRANSLATE_ESBUILD_PLUGIN
        ))
      ) {
        const ngxTranslatePlugin = colorize(
          NGX_TRANSLATE_ESBUILD_PLUGIN,
          ANSIColors.MAGENTA
        );

        logger(
          updatedContent.includes('"plugins"')
            ? `${x} ${workspaceFile} already lists esbuild plugins: check that they register ${colorize('ngxTranslateEsbuildPlugin()', ANSIColors.MAGENTA)}, or add ${ngxTranslatePlugin} to them`
            : `${x} Could not add ${ngxTranslatePlugin} to ${workspaceFile}: add it to the ${colorize('plugins', ANSIColors.MAGENTA)} option of the build target: ${colorizePath(guideUrl)}`,
          { level: 'warn' }
        );
      }
    }

    // CHECK METRO CONFIG (React Native / Expo)
    // Metro is the React Native bundler. The Intlayer Metro plugin
    // (`react-native-intlayer/metro`) handles dictionary aliasing and building.
    // When no config exists we scaffold one; when one exists we safely wrap its
    // exported config with `configMetroIntlayerSync`, leaving custom async
    // (IIFE) configs untouched so existing setups are never broken.
    const isReactNativeProject = Boolean(
      allDeps['react-native'] || allDeps.expo
    );

    if (isReactNativeProject) {
      // Metro resolves Intlayer aliases itself, so skip the alias fallback below.
      hasAliasConfiguration = true;

      const metroConfigs = [
        'metro.config.js',
        'metro.config.cjs',
        'metro.config.mjs',
        'metro.config.ts',
      ];

      let metroConfigFile: string | undefined;

      for (const file of metroConfigs) {
        if (await exists(rootDir, file)) {
          metroConfigFile = file;
          break;
        }
      }

      if (metroConfigFile) {
        const content = await readFileFromRoot(rootDir, metroConfigFile);

        if (content.includes('react-native-intlayer')) {
          logger(
            `${v} ${colorizePath(metroConfigFile)} already includes the Intlayer Metro plugin`
          );
        } else {
          const extension = metroConfigFile.split('.').pop()!;
          const updatedContent = updateMetroConfig(content, extension);

          if (updatedContent !== content) {
            await writeFileToRoot(rootDir, metroConfigFile, updatedContent);
            logger(
              `${v} Updated ${colorizePath(metroConfigFile)} to include the Intlayer Metro plugin`
            );
          } else {
            logger(
              `${x} Could not automatically update ${colorizePath(metroConfigFile)}. Wrap your exported config with ${colorize('configMetroIntlayer', ANSIColors.MAGENTA)}: ${colorizePath(DocumentationRouter.ReactNativeAndExpo)}`,
              { level: 'warn' }
            );
          }
        }
      } else {
        const newMetroConfigFile = 'metro.config.js';
        await writeFileToRoot(
          rootDir,
          newMetroConfigFile,
          getMetroConfigTemplate(Boolean(allDeps.expo))
        );
        logger(
          `${v} Created ${colorizePath(newMetroConfigFile)} with the Intlayer Metro plugin`
        );
      }
    }

    // CHECK WEBPACK CONFIG
    const webpackConfigs = [
      'webpack.config.js',
      'webpack.config.ts',
      'webpack.config.mjs',
      'webpack.config.cjs',
    ];

    for (const file of webpackConfigs) {
      if (await exists(rootDir, file)) {
        hasAliasConfiguration = true;
        logger(
          `${v} Found ${colorizePath(
            file
          )}. Make sure to configure aliases manually or use the Intlayer Webpack plugin.`
        );
        break;
      }
    }

    // The server frameworks themselves, alongside their Intlayer packages: a
    // project may be mid-setup and carry only one of the two.
    const backendConfigPackages = [
      'express',
      'fastify',
      '@adonisjs/core',
      'hono',
      'elysia',
      ...BACKEND_INTLAYER_PACKAGES,
    ];

    if (backendConfigPackages.some((pkg) => allDeps[pkg])) {
      hasAliasConfiguration = true;
    }

    if (!hasAliasConfiguration) {
      const configuration = getConfiguration({ baseDir: rootDir });
      // `tsconfig`/`jsconfig` `paths` and `package.json` `imports` both expect
      // explicitly relative specifiers, so bare relative paths get a `./` prefix.
      const aliases = getAlias({
        configuration,
        formatter: (value) =>
          value.startsWith('./') || value.startsWith('../')
            ? value
            : `./${value}`,
      });

      if (hasTsConfig && tsConfigFiles.length > 0) {
        const tsConfigPath =
          tsConfigFiles.find((file) => file === 'tsconfig.json') ||
          tsConfigFiles[0];

        if (tsConfigPath) {
          const tsConfigContent = await readFileFromRoot(rootDir, tsConfigPath);
          const config = parseJSONWithComments(tsConfigContent);

          config.compilerOptions ??= {};
          config.compilerOptions.paths ??= {};

          let updated = false;

          Object.entries(aliases).forEach(([alias, path]) => {
            if (!config.compilerOptions.paths[alias]) {
              config.compilerOptions.paths[alias] = [path];
              updated = true;
            }
          });

          if (updated) {
            await writeFileToRoot(
              rootDir,
              tsConfigPath,
              JSON.stringify(config, null, 2)
            );

            logger(
              `${v} Updated ${colorizePath(
                tsConfigPath
              )} to include Intlayer aliases`
            );
          }
        }
      } else {
        const jsConfigPath = 'jsconfig.json';

        if (await exists(rootDir, jsConfigPath)) {
          const jsConfigContent = await readFileFromRoot(rootDir, jsConfigPath);
          const config = parseJSONWithComments(jsConfigContent);

          config.compilerOptions ??= {};
          config.compilerOptions.paths ??= {};

          let updated = false;

          Object.entries(aliases).forEach(([alias, path]) => {
            if (!config.compilerOptions.paths[alias]) {
              config.compilerOptions.paths[alias] = [path];
              updated = true;
            }
          });

          if (updated) {
            await writeFileToRoot(
              rootDir,
              jsConfigPath,
              JSON.stringify(config, null, 2)
            );
            logger(
              `${v} Updated ${colorizePath(
                jsConfigPath
              )} to include Intlayer aliases`
            );
          }
        } else {
          packageJson.imports ??= {};

          let updated = false;

          Object.entries(aliases).forEach(([alias, path]) => {
            const importAlias = alias.replace('@', '#');

            if (!packageJson.imports[importAlias]) {
              packageJson.imports[importAlias] = path;
              updated = true;
            }
          });

          if (updated) {
            await writeFileToRoot(
              rootDir,
              packageJsonPath,
              JSON.stringify(packageJson, null, 2)
            );
            logger(
              `${v} Updated ${colorizePath(
                packageJsonPath
              )} to include Intlayer imports`
            );
          }
        }
      }
    }

    // FRAMEWORK-SPECIFIC SCAFFOLDING
    // Sets up middleware/proxy and wraps the layout/page with the Intlayer
    // providers for the detected framework (Next.js App Router today). Idempotent
    // and non-destructive: it never overwrites user code it cannot safely
    // transform, skipping with guidance instead.
    //
    // Skipped entirely when a compat i18n library drives the app (i18next,
    // next-intl, vue-i18n, …): the app already owns its routing, providers and
    // layouts, and Intlayer only syncs its catalogs — restructuring routes or
    // injecting providers would break the existing setup.
    const hasCompatLibrary = Boolean(
      compatSyncConfig || compatVitePluginConfig
    );

    if (hasCompatLibrary) {
      logger(
        `${v} Compat i18n library detected — keeping the app structure untouched (no route restructure, no provider injection)`
      );
    }

    if (!hasCompatLibrary) {
      try {
        // Prefer the user's choices, else the configured routing (mode defaults
        // to `prefix-no-default`, an unset `enableProxy` means enabled). Drives
        // the proxy file and the locale route segment the adapters scaffold.
        const { routing } = getConfiguration({ baseDir: rootDir });

        await setupFramework({
          rootDir,
          allDeps,
          packageManager,
          useTypeScript: hasTsConfig,
          routingMode: routingMode ?? routing.mode,
          enableProxy: enableProxy ?? routing.enableProxy !== false,
        });
      } catch {
        logger(
          `${x} Framework-specific scaffolding failed. Your existing files were left untouched; follow the documentation to finish the setup.`,
          { level: 'warn' }
        );
      }
    }
  }

  // FINAL SUCCESS MESSAGE
  if (!options?.skipFinalMessage) {
    logInitSuccessMessage(guideUrl);
  }

  return { guideUrl };
};

export const logInitSuccessMessage = (guideUrl: string): void => {
  logger(`${v} ${colorize('Intlayer init setup complete.', ANSIColors.GREEN)}`);
  logger([
    colorize('Next →', ANSIColors.MAGENTA),
    colorize(
      'Follow the instructions in the documentation to complete the setup:',
      ANSIColors.GREY_LIGHT
    ),
    colorizePath(guideUrl),
  ]);
};
