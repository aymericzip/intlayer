import { basename } from 'node:path';
import {
  commands,
  type ExtensionContext,
  type TextDocument,
  ThemeIcon,
  Uri,
  window,
  workspace,
} from 'vscode';
import { extractCommand } from '../commands/extractCommand';
import { selectEnvironment } from '../commands/selectEnvironment';
import {
  invalidateConfigurationCaches,
  onDidChangeConfiguration,
  onDidChangeDictionaries,
} from '../utils/cacheInvalidation';
import { detectUnextractedContent } from '../utils/detectDocumentContent';
import { getSelectedEnvironment } from '../utils/envStore';
import { isContentDeclarationFile } from '../utils/intlayerCache';
import { ACCOUNT_COMMAND, ActionsProvider } from './actionsProvider';
import { ActiveFileProvider, OPEN_FIELD_COMMAND } from './activeFileProvider';
import { dictionaryDecorationProvider } from './dictionaryDecorationProvider';
import {
  type DictionaryNode,
  DictionaryTreeDataProvider,
  type ExplorerContent,
  type IntlayerTreeNode,
  isIncomplete,
} from './dictionaryExplorer';
import { DictionaryListProvider } from './dictionaryListProvider';
import { fillDictionary } from './fillDictionary';
import { findUnusedDictionaries } from './findUnusedDictionaries';
import {
  clearComponentScans,
  type ComponentNode,
  NotExtractedProvider,
} from './notExtractedProvider';
import { openField } from './openField';
import { ProjectListProvider } from './projectListProvider';
import { pullDictionary } from './pullDictionary';
import { pushDictionary } from './pushDictionary';
import { findRecentlyEdited, formatEditedAt } from './recentlyEdited';
import { searchDictionaries } from './searchDictionaries';
import { getStudioAccount, manageStudioAccount } from './studioAccount';
import { EXPLORER_VIEWS, withExplorerProgress } from './withExplorerProgress';

/** Delay before following the active editor in the dictionaries tree. */
const FOLLOW_DEBOUNCE_DELAY = 500;

/** Context key offering the extraction of the active file. */
const ACTIVE_FILE_EXTRACTABLE_CONTEXT = 'intlayer.activeFileExtractable';

/** Session of the CLI, which the extension shares. */
const SESSION_FILE_GLOB = '**/.intlayer/**/cli-session.json';

/** Context key selecting the welcome content of an empty tree. */
const EMPTY_REASON_CONTEXT = 'intlayer.emptyExplorerReason';

/** Context key showing the projects at the root of a monorepo. */
const PROJECTS_LISTED_CONTEXT = 'intlayer.projectsListed';

/**
 * The views of the Intlayer tab: projects at the root of a monorepo, actions,
 * active file, dictionaries edited last, missing translations (counted in the
 * section title), all dictionaries with their search, components not extracted
 * yet, and unused content. The active content file is selected in the tree —
 * right away when the tree is visible, else once it becomes visible.
 */
export const registerDictionaryExplorer = (context: ExtensionContext): void => {
  const treeDataProvider = new DictionaryTreeDataProvider();
  const treeView = window.createTreeView(EXPLORER_VIEWS.dictionaries, {
    treeDataProvider,
    showCollapseAll: true,
  });

  const listDictionaries = async (): Promise<DictionaryNode[]> =>
    (await treeDataProvider.getProjects()).flatMap(
      ({ dictionaries }) => dictionaries
    );

  /** Project of the active file, else the only one of the workspace. */
  const getAccountProjectDir = async (): Promise<string | undefined> => {
    const contextProjectDir = treeDataProvider.getContextProjectDir();

    if (contextProjectDir) return contextProjectDir;

    const projectDirs = await treeDataProvider.getProjectDirs();

    return projectDirs.length === 1 ? projectDirs[0] : undefined;
  };

  const projectListProvider = new ProjectListProvider(treeDataProvider);

  const actionsProvider = new ActionsProvider(async () =>
    getStudioAccount(await getAccountProjectDir())
  );
  const refreshAccount = (): void => actionsProvider.refresh();
  // Written by `intlayer login`, which runs in a terminal
  const sessionWatcher = workspace.createFileSystemWatcher(SESSION_FILE_GLOB);

  /** Last change of the listed dictionaries, by path of their built file. */
  const editionDates = new Map<string, number>();
  const recentlyEditedProvider = new DictionaryListProvider(treeDataProvider, {
    listNodes: async () => {
      const recentDictionaries = await findRecentlyEdited(
        await listDictionaries()
      );

      editionDates.clear();
      for (const { node, editedAt } of recentDictionaries) {
        editionDates.set(node.jsonPath, editedAt);
      }

      return recentDictionaries.map(({ node }) => node);
    },
    getDescription: ({ jsonPath }) => {
      const editedAt = editionDates.get(jsonPath);

      return editedAt === undefined ? '' : formatEditedAt(editedAt);
    },
  });
  const recentlyEditedView = window.createTreeView(
    EXPLORER_VIEWS.recentlyEdited,
    { treeDataProvider: recentlyEditedProvider }
  );

  const missingTranslationsProvider = new DictionaryListProvider(
    treeDataProvider,
    {
      listNodes: async () => (await listDictionaries()).filter(isIncomplete),
      getDescription: ({ missingLocales }) => missingLocales.all.join(', '),
    }
  );
  const missingTranslationsView = window.createTreeView(
    EXPLORER_VIEWS.missingTranslations,
    { treeDataProvider: missingTranslationsProvider }
  );

  const activeFileProvider = new ActiveFileProvider(treeDataProvider);
  const activeFileView = window.createTreeView(EXPLORER_VIEWS.activeFile, {
    treeDataProvider: activeFileProvider,
    showCollapseAll: true,
  });

  // Scans the sources, so only when the view is unfolded
  const unusedContentProvider = new DictionaryListProvider(treeDataProvider, {
    icon: new ThemeIcon('circle-slash'),
    listNodes: () =>
      withExplorerProgress(async () => {
        const projects = await treeDataProvider.getProjects();
        const unusedNodes = (
          await Promise.all(projects.map(findUnusedDictionaries))
        ).flat();

        unusedContentView.message =
          projects.length > 0 && unusedNodes.length === 0
            ? 'No unused dictionary found.'
            : undefined;

        return unusedNodes;
      }, EXPLORER_VIEWS.unusedContent) as Promise<DictionaryNode[]>,
  });
  const unusedContentView = window.createTreeView(
    EXPLORER_VIEWS.unusedContent,
    { treeDataProvider: unusedContentProvider }
  );

  // Parses the components, so only when the view is unfolded
  const notExtractedProvider = new NotExtractedProvider(
    treeDataProvider,
    (scan) => withExplorerProgress(scan, EXPLORER_VIEWS.notExtracted)
  );
  const notExtractedView = window.createTreeView(EXPLORER_VIEWS.notExtracted, {
    treeDataProvider: notExtractedProvider,
  });

  const showScanResult = (components: ComponentNode[]): void => {
    notExtractedView.title =
      components.length > 0
        ? `Not Extracted (${components.length})`
        : 'Not Extracted';
    notExtractedView.message =
      components.length === 0 ? 'No hard-coded text found.' : undefined;
  };

  /** Offers the extraction of the active file when it holds texts. */
  const updateActiveFileExtraction = async (
    document: TextDocument
  ): Promise<void> => {
    const contents = await detectUnextractedContent(document).catch(() => []);

    if (window.activeTextEditor?.document !== document) return;

    void commands.executeCommand(
      'setContext',
      ACTIVE_FILE_EXTRACTABLE_CONTEXT,
      contents.length > 0
    );
  };

  /** Extracts a component, then lists the remaining ones. */
  const extractComponent = async (uri: Uri | undefined): Promise<void> => {
    if (!uri) return;

    await extractCommand(uri);
    notExtractedProvider.refresh();
    followActiveEditor();
  };

  let pendingRevealPath: string | undefined;
  let followTimeout: NodeJS.Timeout | undefined;

  const updateViews = ({ projects, emptyReason }: ExplorerContent): void => {
    const dictionaries = projects.flatMap((project) => project.dictionaries);
    const incompleteCount = dictionaries.filter(isIncomplete).length;
    const [project] = projects.length === 1 ? projects : [];
    const environment = project && getSelectedEnvironment(project.projectDir);

    treeView.description =
      project &&
      (environment ? `${project.label} [${environment}]` : project.label);

    // In the title, the count stays visible when the section is folded
    missingTranslationsView.title =
      incompleteCount > 0
        ? `Missing Translations (${incompleteCount})`
        : 'Missing Translations';
    missingTranslationsView.message =
      dictionaries.length > 0 && incompleteCount === 0
        ? 'Everything is translated.'
        : undefined;

    actionsProvider.refresh();
    recentlyEditedProvider.refresh();
    missingTranslationsProvider.refresh();
    activeFileProvider.refresh();
    unusedContentProvider.refresh();
    // Texts extracted by the compiler are told from the dictionaries
    clearComponentScans();
    notExtractedProvider.refresh();

    void commands.executeCommand(
      'setContext',
      EMPTY_REASON_CONTEXT,
      emptyReason
    );
  };

  const revealContentFile = async (filePath: string): Promise<void> => {
    if (!treeView.visible) {
      pendingRevealPath = filePath;
      return;
    }

    pendingRevealPath = undefined;

    const node = await treeDataProvider.findNodeByFilePath(filePath);

    if (!node) return;

    try {
      await treeView.reveal(node, { select: true, focus: false });
    } catch {
      // Best effort: the node may be gone after a refresh
    }
  };

  const followActiveEditor = (): void => {
    const document = window.activeTextEditor?.document;

    // Every file closed: back to the root of the workspace
    if (!document && window.tabGroups.all.every(({ tabs }) => !tabs.length)) {
      treeDataProvider.followActiveFile(undefined);
      return;
    }

    // The last file stays while another kind of panel is focused
    if (document?.uri.scheme !== 'file') return;

    const filePath = document.uri.fsPath;

    activeFileView.description = basename(filePath);
    activeFileProvider.setFile(filePath);
    void updateActiveFileExtraction(document);
    treeDataProvider.followActiveFile(filePath);

    if (isContentDeclarationFile(filePath)) void revealContentFile(filePath);
  };

  const scheduleFollow = (): void => {
    clearTimeout(followTimeout);
    followTimeout = setTimeout(followActiveEditor, FOLLOW_DEBOUNCE_DELAY);
  };

  context.subscriptions.push(
    window.registerTreeDataProvider(
      EXPLORER_VIEWS.projects,
      projectListProvider
    ),
    window.registerTreeDataProvider(EXPLORER_VIEWS.actions, actionsProvider),
    actionsProvider,
    sessionWatcher,
    sessionWatcher.onDidCreate(refreshAccount),
    sessionWatcher.onDidChange(refreshAccount),
    sessionWatcher.onDidDelete(refreshAccount),
    commands.registerCommand(ACCOUNT_COMMAND, async () => {
      await manageStudioAccount(await getAccountProjectDir());
      refreshAccount();
    }),
    treeView,
    recentlyEditedView,
    // The elapsed times are outdated once the view is shown again
    recentlyEditedView.onDidChangeVisibility(({ visible }) => {
      if (visible) recentlyEditedProvider.refresh();
    }),
    missingTranslationsView,
    activeFileView,
    unusedContentView,
    notExtractedView,
    notExtractedProvider.onDidScan(showScanResult),
    treeDataProvider.onDidChangeScope(({ isProjectListed }) => {
      projectListProvider.refresh();
      void commands.executeCommand(
        'setContext',
        PROJECTS_LISTED_CONTEXT,
        isProjectListed
      );
    }),
    treeDataProvider.onDidLoad(updateViews),
    window.registerFileDecorationProvider(dictionaryDecorationProvider),
    // Also the manual escape hatch for changes no watcher sees
    // (e.g. a file imported by the configuration)
    commands.registerCommand(
      'intlayer.refreshDictionaries',
      invalidateConfigurationCaches
    ),
    onDidChangeConfiguration(() => treeDataProvider.refresh()),
    onDidChangeDictionaries(() => treeDataProvider.refreshDictionaries()),
    commands.registerCommand('intlayer.searchDictionaries', () =>
      searchDictionaries(treeDataProvider)
    ),
    commands.registerCommand(
      'intlayer.selectEnvironment',
      (node?: IntlayerTreeNode) =>
        selectEnvironment(node?.projectDir, treeDataProvider)
    ),
    commands.registerCommand(OPEN_FIELD_COMMAND, openField),
    commands.registerCommand('intlayer.extractActiveFile', () =>
      extractComponent(window.activeTextEditor?.document.uri)
    ),
    commands.registerCommand(
      'intlayer.extractComponent',
      (node?: ComponentNode) =>
        extractComponent(node && Uri.file(node.filePath))
    ),
    commands.registerCommand('intlayer.fillDictionary', fillDictionary),
    commands.registerCommand('intlayer.pullDictionary', pullDictionary),
    commands.registerCommand('intlayer.pushDictionary', pushDictionary),
    treeView.onDidChangeVisibility(({ visible }) => {
      if (visible && pendingRevealPath) {
        void revealContentFile(pendingRevealPath);
      }
    }),
    window.onDidChangeActiveTextEditor(scheduleFollow),
    workspace.onDidSaveTextDocument(() => {
      activeFileProvider.refresh();
      recentlyEditedProvider.refresh();
      unusedContentProvider.refresh();
      notExtractedProvider.refresh();
    }),
    { dispose: () => clearTimeout(followTimeout) }
  );

  // Fills the views for the file already open on startup
  scheduleFollow();
};
