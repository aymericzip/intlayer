/** A command of the extension, as listed in the Actions view. */
export type ExplorerAction = {
  command: string;
  label: string;
  /** Icon of the VS Code library. */
  icon: string;
};

export type ExplorerActionGroup = {
  label: string;
  icon: string;
  /** Unfolded until the user folds it. */
  isExpanded?: boolean;
  actions: ExplorerAction[];
};

/** Every project-wide command, by purpose; the everyday ones come first. */
export const EXPLORER_ACTION_GROUPS: ExplorerActionGroup[] = [
  {
    label: 'Content',
    icon: 'book',
    isExpanded: true,
    actions: [
      {
        command: 'extension.fillDictionaries',
        label: 'Fill Missing Translations',
        icon: 'wand',
      },
      {
        command: 'intlayer.reviewDictionaries',
        label: 'Review Translations',
        icon: 'checklist',
      },
      {
        command: 'extension.testDictionaries',
        label: 'Test Translations',
        icon: 'beaker',
      },
      {
        command: 'extension.buildDictionaries',
        label: 'Build Dictionaries',
        icon: 'tools',
      },
      {
        command: 'intlayer.extract',
        label: 'Extract Content from Components',
        icon: 'symbol-string',
      },
      {
        command: 'extension.createDictionaryFile',
        label: 'Create Content File',
        icon: 'new-file',
      },
    ],
  },
  {
    label: 'Studio',
    icon: 'cloud',
    actions: [
      {
        command: 'extension.pullDictionaries',
        label: 'Pull Dictionaries',
        icon: 'cloud-download',
      },
      {
        command: 'extension.pushDictionaries',
        label: 'Push Dictionaries',
        icon: 'cloud-upload',
      },
      {
        command: 'intlayer.pushConfiguration',
        label: 'Push Configuration',
        icon: 'settings',
      },
      {
        command: 'intlayer.initRepository',
        label: 'Connect Git Repository',
        icon: 'repo',
      },
    ],
  },
  {
    label: 'Tools',
    icon: 'tools',
    actions: [
      {
        command: 'intlayer.startEditor',
        label: 'Start Visual Editor',
        icon: 'edit',
      },
      { command: 'intlayer.scan', label: 'Scan Website', icon: 'globe' },
      {
        command: 'intlayer.translateDoc',
        label: 'Translate Documentation',
        icon: 'markdown',
      },
      {
        command: 'intlayer.reviewDoc',
        label: 'Review Documentation',
        icon: 'open-preview',
      },
      {
        command: 'intlayer.standalone',
        label: 'Create Standalone Bundle',
        icon: 'package',
      },
      {
        command: 'intlayer.selectEnvironment',
        label: 'Select Environment',
        icon: 'server-environment',
      },
      {
        command: 'intlayer.upgrade',
        label: 'Upgrade Packages',
        icon: 'arrow-up',
      },
    ],
  },
  {
    label: 'Setup',
    icon: 'rocket',
    actions: [
      {
        command: 'intlayer.initProject',
        label: 'Initialize Project',
        icon: 'rocket',
      },
      {
        command: 'intlayer.initPackages',
        label: 'Install Packages',
        icon: 'package',
      },
      { command: 'intlayer.initAI', label: 'AI Provider', icon: 'sparkle' },
      { command: 'intlayer.initMCP', label: 'MCP Server', icon: 'plug' },
      {
        command: 'intlayer.initSkills',
        label: 'AI Agent Skills',
        icon: 'mortar-board',
      },
      {
        command: 'intlayer.initLSP',
        label: 'Language Server',
        icon: 'symbol-keyword',
      },
      {
        command: 'intlayer.initESLint',
        label: 'Lint Rules',
        icon: 'lightbulb',
      },
      {
        command: 'intlayer.initPrettier',
        label: 'Prettier Plugin',
        icon: 'list-flat',
      },
      {
        command: 'intlayer.initGitHubActions',
        label: 'CI Workflows',
        icon: 'github-action',
      },
      { command: 'intlayer.initStudio', label: 'Studio', icon: 'cloud' },
      { command: 'intlayer.initEditor', label: 'Visual Editor', icon: 'edit' },
      { command: 'intlayer.initAnalytics', label: 'Analytics', icon: 'graph' },
      { command: 'intlayer.initDatabase', label: 'Database', icon: 'database' },
      {
        command: 'intlayer.initInfra',
        label: 'Self-Hosted Infrastructure',
        icon: 'server',
      },
      {
        command: 'intlayer.initBrowserExtension',
        label: 'Browser Extension',
        icon: 'browser',
      },
      {
        command: 'intlayer.initVSCodeExtension',
        label: 'Recommend This Extension to the Team',
        icon: 'extensions',
      },
    ],
  },
];
