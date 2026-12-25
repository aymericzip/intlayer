import { commands, type ExtensionContext, languages, workspace } from 'vscode';
import { startCmsSync } from './cms/cmsSync';
import { buildCommand } from './commands/buildAllCommand';
import { extractCommand } from './commands/extractCommand';
import {
  EXTRACT_CONTENT_COMMAND,
  extractContentAtCommand,
  IGNORE_CONTENT_COMMAND,
  ignoreContentAtCommand,
} from './commands/extractContentAtCommand';
import { fillCommand, reviewCommand } from './commands/fillAllCommand';
import { initMCP } from './commands/initMCP';
import { initProject } from './commands/initProject';
import { initSkills } from './commands/initSkills';
import { registerOpenRelatedContent } from './commands/openRelatedContentCommand';
import { pullCommand } from './commands/pullCommand';
import { pushCommand } from './commands/pushCommand';
import {
  RENAME_DICTIONARY_KEY_COMMAND,
  renameDictionaryKeyCommand,
  watchDictionaryKeyContext,
} from './commands/renameDictionaryKeyCommand';
import {
  initPackagesCommand,
  initAICommand,
  initPrettierCommand,
  initStudioCommand,
  initRepositoryCommand,
  initEditorCommand,
  initAnalyticsCommand,
  initDatabaseCommand,
  initInfraCommand,
  initBrowserExtensionCommand,
  initVSCodeExtensionCommand,
  initESLintCommand,
  initGitHubActionsCommand,
  initLSPCommand,
  loginCommand,
  pushConfigurationCommand,
  reviewDocCommand,
  scanCommand,
  standaloneCommand,
  startEditorCommand,
  translateDocCommand,
  upgradeCommand,
} from './commands/terminalCommands';
import { testCommand } from './commands/testCommand';
import {
  type ContentFileFormat,
  generateDictionaryContent,
} from './createDictionaryContent';
import { PROVIDER_DOCUMENT_SELECTOR } from './documentSelector';
import { buildActiveDictionary } from './editor/buildActiveDictionary';
import { createDictionaryFile } from './editor/createDictionaryFile';
import { fillActiveDictionary } from './editor/fillActiveDictionary';
import { registerEditorPanel } from './editorPanel/editorPanel';
import { registerDictionaryExplorer } from './explorer/registerDictionaryExplorer';
import { startLSPClient } from './lsp/client';
import { promptCompatSetup } from './prompts/compatSetupPrompt';
import { promptIntlayerUpgrade } from './prompts/upgradePrompt';
import { dictionaryKeyDefinitionProvider } from './providers/dictionaryKeyDefinitionProvider';
import { dictionaryKeyRenameHoverProvider } from './providers/dictionaryKeyRenameHoverProvider';
import { intlayerContentDefinitionProvider } from './providers/intlayerContentDefinitionProvider';
import { intlayerContentRedirectionProvider } from './providers/intlayerContentRedirectionProvider';
import { intlayerDecorationProvider } from './providers/intlayerDecoration';
import { intlayerDefinitionProvider } from './providers/intlayerDefinitionProvider';
import { intlayerExtractInlayHintsProvider } from './providers/intlayerExtractInlayHints';
import { intlayerHoverProvider } from './providers/intlayerHoverProvider';
import { intlayerUnusedDecorationProvider } from './providers/intlayerUnusedDecoration';
import { intlayerUpgradeInlayHintsProvider } from './providers/intlayerUpgradeInlayHints';
import { remoteDictionaryContentProvider } from './providers/remoteDictionaryContentProvider';
import { watchCacheInvalidation } from './utils/cacheInvalidation';
import { initializeEnvironmentStore } from './utils/envStore';
import type { CommandSource } from './utils/findProjectRoot';
import { REMOTE_DICTIONARY_SCHEME } from './utils/remoteDictionaryDocument';
import { contentFileSaveWatcher } from './watchers/contentFileSaveWatcher';

/** Formats with a dedicated `extension.createDictionaryFile.<format>` command. */
const CONTENT_FILE_FORMATS: ContentFileFormat[] = [
  'ts',
  'esm',
  'cjs',
  'json',
  'json5',
  'jsonc',
  'md',
  'yaml',
];

const registerLanguageProviders = (context: ExtensionContext): void => {
  context.subscriptions.push(
    // `useIntlayer('my-key')` → dictionary declarations
    languages.registerDefinitionProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      dictionaryKeyDefinitionProvider
    ),
    // `content.title` / `t('title')` → field declaration
    languages.registerDefinitionProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      intlayerDefinitionProvider
    ),
    // `file()` / `nest()` in content files → referenced file / dictionary
    languages.registerDefinitionProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      intlayerContentRedirectionProvider
    ),
    // Content file key / field → its usages in components
    languages.registerDefinitionProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      intlayerContentDefinitionProvider
    ),
    languages.registerHoverProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      intlayerHoverProvider
    ),
    // `Rename key` link on dictionary keys
    languages.registerHoverProvider(
      PROVIDER_DOCUMENT_SELECTOR,
      dictionaryKeyRenameHoverProvider
    ),
    // Read-only previews of remote dictionaries, Go-to-Definition targets
    workspace.registerTextDocumentContentProvider(
      REMOTE_DICTIONARY_SCHEME,
      remoteDictionaryContentProvider
    ),
    ...intlayerDecorationProvider(),
    ...intlayerUnusedDecorationProvider(),
    // End-of-line `Extract · Ignore` hints on hardcoded component strings
    ...intlayerExtractInlayHintsProvider(),
    // End-of-line `upgrade → ^x.y.z` hints on outdated Intlayer dependencies
    ...intlayerUpgradeInlayHintsProvider()
  );
};

const registerCommands = (context: ExtensionContext): void => {
  context.subscriptions.push(
    ...CONTENT_FILE_FORMATS.map((format) =>
      commands.registerCommand(`extension.createDictionaryFile.${format}`, () =>
        generateDictionaryContent(format)
      )
    ),
    commands.registerCommand(
      'extension.createDictionaryFile',
      createDictionaryFile
    ),
    commands.registerCommand('extension.buildDictionaries', buildCommand),
    commands.registerCommand(EXTRACT_CONTENT_COMMAND, extractContentAtCommand),
    commands.registerCommand(IGNORE_CONTENT_COMMAND, ignoreContentAtCommand),
    commands.registerCommand(
      'extension.buildActiveDictionary',
      buildActiveDictionary
    ),
    commands.registerCommand(
      'extension.fillActiveDictionary',
      fillActiveDictionary
    ),
    commands.registerCommand('extension.pushDictionaries', pushCommand),
    commands.registerCommand('extension.pullDictionaries', pullCommand),
    commands.registerCommand('extension.fillDictionaries', fillCommand),
    commands.registerCommand('extension.testDictionaries', testCommand),
    commands.registerCommand('intlayer.reviewDictionaries', reviewCommand),
    commands.registerCommand('intlayer.login', loginCommand),
    commands.registerCommand(
      'intlayer.pushConfiguration',
      pushConfigurationCommand
    ),
    commands.registerCommand('intlayer.startEditor', startEditorCommand),
    commands.registerCommand('intlayer.upgrade', (source?: CommandSource) =>
      upgradeCommand(context.extension.packageJSON.version, source)
    ),
    commands.registerCommand('intlayer.translateDoc', translateDocCommand),
    commands.registerCommand('intlayer.reviewDoc', reviewDocCommand),
    commands.registerCommand('intlayer.scan', scanCommand),
    commands.registerCommand('intlayer.standalone', standaloneCommand),
    commands.registerCommand('intlayer.initLSP', initLSPCommand),
    commands.registerCommand('intlayer.initESLint', initESLintCommand),
    commands.registerCommand(
      'intlayer.initGitHubActions',
      initGitHubActionsCommand
    ),
    commands.registerCommand('intlayer.initPackages', initPackagesCommand),
    commands.registerCommand('intlayer.initAI', initAICommand),
    commands.registerCommand('intlayer.initPrettier', initPrettierCommand),
    commands.registerCommand('intlayer.initStudio', initStudioCommand),
    commands.registerCommand('intlayer.initRepository', initRepositoryCommand),
    commands.registerCommand('intlayer.initEditor', initEditorCommand),
    commands.registerCommand('intlayer.initAnalytics', initAnalyticsCommand),
    commands.registerCommand('intlayer.initDatabase', initDatabaseCommand),
    commands.registerCommand('intlayer.initInfra', initInfraCommand),
    commands.registerCommand(
      'intlayer.initBrowserExtension',
      initBrowserExtensionCommand
    ),
    commands.registerCommand(
      'intlayer.initVSCodeExtension',
      initVSCodeExtensionCommand
    ),
    commands.registerCommand('intlayer.extract', extractCommand),
    commands.registerCommand('intlayer.initSkills', initSkills),
    commands.registerCommand('intlayer.initMCP', initMCP),
    commands.registerCommand('intlayer.initProject', () => initProject()),
    commands.registerCommand(
      RENAME_DICTIONARY_KEY_COMMAND,
      renameDictionaryKeyCommand
    ),
    // Scopes the Ctrl+R / F2 rename keybindings to dictionary keys
    ...watchDictionaryKeyContext()
  );
};

export const activate = (context: ExtensionContext) => {
  initializeEnvironmentStore(context);
  startLSPClient(context);

  // Suggest `intlayer init` for projects using a compat-compatible i18n library
  void promptCompatSetup(context);

  // Suggest `intlayer upgrade` for projects older than the extension
  void promptIntlayerUpgrade(context);

  // First: the views below subscribe to its change events
  watchCacheInvalidation(context);
  registerLanguageProviders(context);
  registerCommands(context);
  registerDictionaryExplorer(context);
  registerEditorPanel(context);
  registerOpenRelatedContent(context);

  context.subscriptions.push(contentFileSaveWatcher());

  // Last: subscribes to configuration changes, and runs in the background
  startCmsSync(context);
};
