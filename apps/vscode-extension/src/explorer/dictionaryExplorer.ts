import { readdir, readFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { extractErrorMessage } from '@intlayer/config/utils';
import { listProjects } from '@intlayer/engine/cli';
import type { IntlayerConfig } from '@intlayer/types';
import {
  type Event,
  EventEmitter,
  MarkdownString,
  ThemeColor,
  ThemeIcon,
  type TreeDataProvider,
  TreeItem,
  TreeItemCollapsibleState,
  Uri,
  window,
  workspace,
} from 'vscode';
import { getCmsDictionaryUrl } from '../utils/cmsDictionaryUrl';
import { getSelectedEnvironment } from '../utils/envStore';
import {
  findContextProjectDir,
  isContextFile,
} from '../utils/findContextProjectDir';
import { findProjectRoot } from '../utils/findProjectRoot';
import { getCachedConfig, getCachedDictionary } from '../utils/intlayerCache';
import { createRemoteDictionaryUri } from '../utils/remoteDictionaryDocument';
import { type ContentScope, createContentScope } from './contentScope';
import { collectContentTexts, getMatchExcerpt } from './contentTexts';
import { createDictionaryRowUri } from './dictionaryDecorationProvider';
import { getMissingLocales, type MissingLocales } from './missingLocales';

/** Locales previewed in the tooltip of a dictionary. */
const MAX_PREVIEWED_LOCALES = 12;

/** An Intlayer project and its built dictionaries. */
export type Project = {
  projectDir: string;
  label: string;
  /** Number of locales the project declares. */
  localeCount: number;
  /** Missing a required locale first, then any locale, then by key. */
  dictionaries: DictionaryNode[];
};

export type ProjectNode = {
  type: 'project';
  label: string;
  projectDir: string;
};

export type DictionaryNode = {
  type: 'dictionary';
  key: string;
  jsonPath: string;
  projectDir: string;
  /** Content declaration files, relative to the project; none when remote. */
  filePaths: string[];
  /** Components the compiler extracted the dictionary from. */
  componentFilePaths: string[];
  missingLocales: MissingLocales;
};

type FileNode = {
  type: 'file';
  /** Content declaration file, relative to the project. */
  filePath: string;
  projectDir: string;
  dictionaryJsonPath: string;
};

export type IntlayerTreeNode = ProjectNode | DictionaryNode | FileNode;

/** Why no dictionary is listed; selects the welcome content of the view. */
export type EmptyExplorerReason = 'noProject' | 'notBuilt';

export type ExplorerContent = {
  projects: Project[];
  /** `undefined` when dictionaries are listed. */
  emptyReason: EmptyExplorerReason | undefined;
};

/** What the views list, known before the dictionaries are loaded. */
export type ExplorerScope = {
  /** Whether the user is at the root of a workspace holding projects. */
  isProjectListed: boolean;
};

/** Whether the dictionary lacks any locale of the project. */
export const isIncomplete = ({ missingLocales }: DictionaryNode): boolean =>
  missingLocales.all.length > 0;

/** Rank in the list: missing a required locale, any locale, then none. */
const getSeverityRank = ({ missingLocales }: DictionaryNode): number => {
  if (missingLocales.required.length > 0) return 0;

  return missingLocales.all.length > 0 ? 1 : 2;
};

/** Dictionary JSON file names of a directory; none when missing. */
const readDictionaryFileNames = async (
  dictionariesDir: string
): Promise<string[]> => {
  try {
    return (await readdir(dictionariesDir)).filter(
      (fileName) => extname(fileName) === '.json'
    );
  } catch {
    // Dictionaries not built yet
    return [];
  }
};

/** Name from the project's package.json, else its directory name. */
export const readProjectLabel = async (projectDir: string): Promise<string> => {
  try {
    const { name } = JSON.parse(
      await readFile(join(projectDir, 'package.json'), 'utf8')
    );

    if (typeof name === 'string' && name) return name;
  } catch {
    // No or malformed package.json
  }

  return basename(projectDir);
};

/**
 * Node of a built dictionary file, `undefined` when it cannot be read or when
 * the project does not cover its declarations.
 */
const loadDictionaryNode = async (
  projectDir: string,
  fileName: string,
  { internationalization, system }: IntlayerConfig,
  isInScope: ContentScope
): Promise<DictionaryNode | undefined> => {
  const jsonPath = join(system.unmergedDictionariesDir, fileName);
  const dictionaries = (await getCachedDictionary(jsonPath))?.filter(
    ({ filePath }) => isInScope(filePath)
  );

  if (!dictionaries?.length) return undefined;

  // Only per-locale declarations are checked on the merged build
  const mergedDictionaries = dictionaries.some(({ locale }) => locale)
    ? await getCachedDictionary(join(system.dictionariesDir, fileName))
    : null;

  return {
    type: 'dictionary',
    key: basename(fileName, '.json'),
    jsonPath,
    projectDir,
    filePaths: [
      ...new Set(
        dictionaries
          .map((dictionary) => dictionary?.filePath)
          .filter((filePath) => typeof filePath === 'string')
      ),
    ],
    componentFilePaths: dictionaries
      .map(({ componentFilePath }) => componentFilePath)
      .filter((componentFilePath) => componentFilePath !== undefined),
    missingLocales: getMissingLocales(
      dictionaries,
      mergedDictionaries ?? [],
      internationalization
    ),
  };
};

/** Projects that have built dictionaries; unloadable projects are skipped. */
const loadProjects = async (projectDirs: string[]): Promise<Project[]> => {
  const projects: Project[] = [];

  for (const projectDir of projectDirs) {
    try {
      const configuration = await getCachedConfig(projectDir);
      const fileNames = await readDictionaryFileNames(
        configuration.system.unmergedDictionariesDir
      );

      // Projects without any built dictionary are hidden
      if (fileNames.length === 0) continue;

      const isInScope = await createContentScope(configuration);
      const dictionaries = await Promise.all(
        fileNames.map((fileName) =>
          loadDictionaryNode(projectDir, fileName, configuration, isInScope)
        )
      );

      projects.push({
        projectDir,
        label: await readProjectLabel(projectDir),
        localeCount: configuration.internationalization.locales.length,
        dictionaries: dictionaries
          .filter((dictionary) => dictionary !== undefined)
          .sort(
            (first, second) =>
              getSeverityRank(first) - getSeverityRank(second) ||
              first.key.localeCompare(second.key)
          ),
      });
    } catch {
      // Configuration failed to load
    }
  }

  return projects;
};

const getWorkspaceFolderPaths = (): string[] =>
  (workspace.workspaceFolders ?? []).map(({ uri }) => uri.fsPath);

/** File open on startup, when it tells the project the user works on. */
const getActiveContextFilePath = (): string | undefined => {
  const uri = window.activeTextEditor?.document.uri;

  return uri?.scheme === 'file' &&
    isContextFile(uri.fsPath, getWorkspaceFolderPaths())
    ? uri.fsPath
    : undefined;
};

/** Every Intlayer project found in the workspace folders. */
const listWorkspaceProjectDirs = async (): Promise<string[]> => {
  const projectDirs = new Set<string>();

  for (const folder of workspace.workspaceFolders ?? []) {
    try {
      const { projectsPath } = await listProjects({
        baseDir: folder.uri.fsPath,
      });

      for (const projectDir of projectsPath) projectDirs.add(projectDir);
    } catch {
      // Folder scan failed
    }
  }

  return [...projectDirs];
};

/** Link running a command of the extension from a trusted tooltip. */
const createCommandLink = (
  label: string,
  command: string,
  argument: IntlayerTreeNode
): string =>
  `[${label}](command:${command}?${encodeURIComponent(JSON.stringify([argument]))})`;

/** Missing locales, first translated text in each locale, and actions. */
const createDictionaryTooltip = async (
  node: DictionaryNode
): Promise<MarkdownString> => {
  const [dictionaries, configuration] = await Promise.all([
    getCachedDictionary(node.jsonPath),
    getCachedConfig(node.projectDir),
  ]);
  const tooltip = new MarkdownString(undefined, true);

  // Contents are escaped by `appendText`: only this command can be linked
  tooltip.isTrusted = { enabledCommands: ['intlayer.fillDictionary'] };
  tooltip.appendMarkdown('**').appendText(node.key).appendMarkdown('**');

  if (node.missingLocales.all.length > 0) {
    tooltip.appendMarkdown(
      `\n\n$(warning) Missing: ${node.missingLocales.all.join(', ')}`
    );
  }

  const translatedTexts = (dictionaries ?? [])
    .flatMap(collectContentTexts)
    .filter(({ locale }) => locale !== undefined);
  const previewedField = translatedTexts[0]?.fieldPath.join('.');
  const textByLocale = new Map<string | undefined, string>();

  for (const { fieldPath, locale, text } of translatedTexts) {
    if (fieldPath.join('.') === previewedField && !textByLocale.has(locale)) {
      textByLocale.set(locale, text);
    }
  }

  if (textByLocale.size > 0) {
    tooltip.appendMarkdown('\n\n---');

    for (const [locale, text] of [...textByLocale].slice(
      0,
      MAX_PREVIEWED_LOCALES
    )) {
      tooltip
        .appendMarkdown(`\n\n**${locale}** `)
        .appendText(getMatchExcerpt(text, '') ?? text);
    }

    if (textByLocale.size > MAX_PREVIEWED_LOCALES) {
      tooltip.appendMarkdown(
        `\n\n+${textByLocale.size - MAX_PREVIEWED_LOCALES} locales`
      );
    }
  }

  const isOnStudio = dictionaries?.some(
    ({ location }) => location === 'remote' || location === 'hybrid'
  );
  const links = [
    ...(node.missingLocales.all.length > 0 && node.filePaths.length > 0
      ? [
          createCommandLink(
            'Fill missing translations',
            'intlayer.fillDictionary',
            node
          ),
        ]
      : []),
    ...(isOnStudio && configuration.studio?.url
      ? [
          `[Open in Studio](${getCmsDictionaryUrl(configuration.studio.url, node.key)})`,
        ]
      : []),
  ];

  if (links.length > 0) {
    tooltip.appendMarkdown(`\n\n---\n\n${links.join(' · ')}`);
  }

  return tooltip;
};

/** Icon of a dictionary: an error when a required locale is missing. */
const getDictionaryIcon = (node: DictionaryNode): ThemeIcon => {
  if (node.missingLocales.required.length > 0) {
    return new ThemeIcon('error', new ThemeColor('list.errorForeground'));
  }

  if (isIncomplete(node)) {
    return new ThemeIcon('warning', new ThemeColor('list.warningForeground'));
  }

  if (node.filePaths.length === 0) return new ThemeIcon('cloud');

  return new ThemeIcon('pass', new ThemeColor('descriptionForeground'));
};

const getDictionaryDescription = ({ filePaths }: DictionaryNode): string => {
  if (filePaths.length === 0) return 'remote';
  if (filePaths.length > 1) return `${filePaths.length} files`;

  return dirname(filePaths[0]!);
};

export class DictionaryTreeDataProvider implements TreeDataProvider<IntlayerTreeNode> {
  private readonly changeEmitter = new EventEmitter<
    IntlayerTreeNode | undefined
  >();
  private readonly loadEmitter = new EventEmitter<ExplorerContent>();
  private readonly scopeEmitter = new EventEmitter<ExplorerScope>();

  readonly onDidChangeTreeData: Event<IntlayerTreeNode | undefined> =
    this.changeEmitter.event;
  /** Fired with the listed projects each time they are loaded. */
  readonly onDidLoad: Event<ExplorerContent> = this.loadEmitter.event;

  /** Fired at the start of each load. */
  readonly onDidChangeScope: Event<ExplorerScope> = this.scopeEmitter.event;

  private cachedProjects: Project[] | undefined;
  /** Load shared by concurrent requests (tree views, reveal lookup). */
  private pendingContent: Promise<ExplorerContent> | undefined;
  /** Projects of the workspace, rescanned by a full refresh only. */
  private workspaceProjectDirs: Promise<string[]> | undefined;
  /** Last active file of the workspace, which tells the project to list. */
  private contextFilePath = getActiveContextFilePath();

  /** Reloads the dictionaries of the known projects. */
  refreshDictionaries(): void {
    const isLoaded = Boolean(this.cachedProjects ?? this.pendingContent);

    this.cachedProjects = undefined;
    this.pendingContent = undefined;
    this.changeEmitter.fire(undefined);

    // A hidden tree requests nothing, while the counts in the titles need it
    if (isLoaded) void this.getProjects();
  }

  /** Rescans the workspace, then reloads the dictionaries. */
  refresh(): void {
    this.workspaceProjectDirs = undefined;
    this.refreshDictionaries();
  }

  /**
   * Lists the project of a newly active file, or every project when it belongs
   * to none.
   *
   * @param filePath - `undefined` once every file is closed.
   */
  followActiveFile(filePath: string | undefined): void {
    if (filePath && !isContextFile(filePath, getWorkspaceFolderPaths())) return;

    const previousProjectDir = this.getContextProjectDir();

    this.contextFilePath = filePath;

    if (this.getContextProjectDir() !== previousProjectDir) {
      this.refreshDictionaries();
    }

    if (filePath) void this.getProjects();
  }

  /** Project the user works on, `undefined` at the root of a monorepo. */
  getContextProjectDir(): string | undefined {
    return findContextProjectDir(
      this.contextFilePath,
      getWorkspaceFolderPaths(),
      findProjectRoot
    );
  }

  /** Every project of the workspace, scanned once until a full refresh. */
  getWorkspaceProjectDirs(): Promise<string[]> {
    this.workspaceProjectDirs ??= listWorkspaceProjectDirs();

    return this.workspaceProjectDirs;
  }

  /** The listed projects, loaded once until the next refresh. */
  async getProjects(): Promise<Project[]> {
    if (this.cachedProjects) return this.cachedProjects;

    this.pendingContent ??= this.loadContent();
    const pendingContent = this.pendingContent;

    try {
      const content = await pendingContent;

      // A refresh during the load outdated it: wait for the newer one
      if (this.pendingContent !== pendingContent && !this.cachedProjects) {
        return await this.getProjects();
      }

      if (!this.cachedProjects) {
        this.cachedProjects = content.projects;
        this.loadEmitter.fire(content);
      }

      return this.cachedProjects;
    } catch (error) {
      await window.showErrorMessage(
        `Failed to load Intlayer dictionaries: ${extractErrorMessage(error)}`
      );

      return [];
    } finally {
      if (this.pendingContent === pendingContent) {
        this.pendingContent = undefined;
      }
    }
  }

  /** The listed projects, else those to list once built. */
  async getProjectDirs(): Promise<string[]> {
    const projects = await this.getProjects();

    if (projects.length > 0)
      return projects.map(({ projectDir }) => projectDir);

    const contextProjectDir = this.getContextProjectDir();

    return contextProjectDir
      ? [contextProjectDir]
      : this.getWorkspaceProjectDirs();
  }

  /**
   * Loads the project the user works on only. Every project of the workspace
   * is listed when there is none, at the root of a monorepo.
   */
  private async loadContent(): Promise<ExplorerContent> {
    const workspaceProjectDirs = await this.getWorkspaceProjectDirs();
    const contextProjectDir = this.getContextProjectDir();
    const projectDirs = contextProjectDir
      ? [contextProjectDir]
      : workspaceProjectDirs;

    this.scopeEmitter.fire({
      isProjectListed: !contextProjectDir && workspaceProjectDirs.length > 0,
    });

    const projects = await loadProjects(projectDirs);

    if (projects.length > 0) return { projects, emptyReason: undefined };

    return {
      projects,
      emptyReason: projectDirs.length > 0 ? 'notBuilt' : 'noProject',
    };
  }

  /** A listed project; paths are compared resolved (glob paths use `/`). */
  private findProject(projectDir: string): Project | undefined {
    const resolvedProjectDir = resolve(projectDir);

    return this.cachedProjects?.find(
      (project) => resolve(project.projectDir) === resolvedProjectDir
    );
  }

  /** The row of a content declaration file among the listed projects. */
  async findNodeByFilePath(
    absolutePath: string
  ): Promise<IntlayerTreeNode | undefined> {
    for (const { projectDir, dictionaries } of await this.getProjects()) {
      const filePath = relative(projectDir, absolutePath);
      const dictionary = dictionaries.find(({ filePaths }) =>
        filePaths.includes(filePath)
      );

      if (!dictionary) continue;

      // A single file has no row of its own
      return dictionary.filePaths.length === 1
        ? dictionary
        : {
            type: 'file',
            filePath,
            projectDir,
            dictionaryJsonPath: dictionary.jsonPath,
          };
    }

    return undefined;
  }

  async getChildren(element?: IntlayerTreeNode): Promise<IntlayerTreeNode[]> {
    if (!element) {
      const projects = await this.getProjects();

      // A single project is named in the view header instead
      return projects.length === 1
        ? projects[0]!.dictionaries
        : projects.map(({ label, projectDir }) => ({
            type: 'project',
            label,
            projectDir,
          }));
    }

    if (element.type === 'project') {
      return this.findProject(element.projectDir)?.dictionaries ?? [];
    }

    if (element.type === 'dictionary' && element.filePaths.length > 1) {
      return element.filePaths.map((filePath) => ({
        type: 'file',
        filePath,
        projectDir: element.projectDir,
        dictionaryJsonPath: element.jsonPath,
      }));
    }

    return [];
  }

  getParent(element: IntlayerTreeNode): IntlayerTreeNode | undefined {
    const project = this.findProject(element.projectDir);

    if (!project) return undefined;

    if (element.type === 'file') {
      return project.dictionaries.find(
        ({ jsonPath }) => jsonPath === element.dictionaryJsonPath
      );
    }

    return element.type === 'dictionary' && this.cachedProjects!.length > 1
      ? {
          type: 'project',
          label: project.label,
          projectDir: project.projectDir,
        }
      : undefined;
  }

  getTreeItem(element: IntlayerTreeNode): TreeItem {
    // Context values are referenced by the `view/item/context` menus
    if (element.type === 'project') return this.getProjectItem(element);
    if (element.type === 'dictionary') return this.getDictionaryItem(element);

    const fileUri = Uri.file(join(element.projectDir, element.filePath));
    const item = new TreeItem(basename(element.filePath));

    item.contextValue = 'intlayer.file';
    item.id = `file:${element.dictionaryJsonPath}::${element.filePath}`;
    item.description = dirname(element.filePath);
    item.resourceUri = fileUri;
    item.command = {
      command: 'vscode.open',
      title: 'Open File',
      arguments: [fileUri],
    };

    return item;
  }

  private getProjectItem({ projectDir, label }: ProjectNode): TreeItem {
    const environment = getSelectedEnvironment(projectDir);
    const incompleteCount =
      this.findProject(projectDir)?.dictionaries.filter(isIncomplete).length ??
      0;
    const item = new TreeItem(label, TreeItemCollapsibleState.Collapsed);

    item.contextValue = 'intlayer.environment';
    item.id = `env:${projectDir}`;
    item.iconPath = new ThemeIcon('folder');
    item.description = [
      ...(environment ? [environment] : []),
      ...(incompleteCount > 0 ? [`${incompleteCount} incomplete`] : []),
    ].join(' · ');
    item.tooltip = projectDir;

    return item;
  }

  private getDictionaryItem(node: DictionaryNode): TreeItem {
    const { filePaths, jsonPath, key, missingLocales, projectDir } = node;
    const hasSeveralFiles = filePaths.length > 1;
    const item = new TreeItem(
      key,
      hasSeveralFiles
        ? TreeItemCollapsibleState.Collapsed
        : TreeItemCollapsibleState.None
    );

    if (filePaths.length === 0) {
      item.contextValue = 'intlayer.dictionary.remote';
    } else {
      item.contextValue =
        missingLocales.all.length > 0
          ? 'intlayer.dictionary.incomplete'
          : 'intlayer.dictionary.complete';
    }

    item.id = `dict:${jsonPath}`;
    item.iconPath = getDictionaryIcon(node);
    item.description = getDictionaryDescription(node);
    item.resourceUri = createDictionaryRowUri(key, missingLocales);
    item.accessibilityInformation = {
      label:
        missingLocales.all.length > 0
          ? `${key}, missing ${missingLocales.all.join(', ')}`
          : key,
    };

    // Several files: a click unfolds them
    if (!hasSeveralFiles) {
      item.command = {
        command: 'vscode.open',
        title: 'Open Dictionary',
        arguments: [
          filePaths[0]
            ? Uri.file(join(projectDir, filePaths[0]))
            : createRemoteDictionaryUri(projectDir, key),
        ],
      };
    }

    return item;
  }

  /** Dictionary tooltips read contents, so they are built on hover. */
  async resolveTreeItem(
    item: TreeItem,
    element: IntlayerTreeNode
  ): Promise<TreeItem> {
    if (element.type === 'dictionary') {
      item.tooltip = await createDictionaryTooltip(element);
    }

    return item;
  }
}
