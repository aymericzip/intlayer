import { relative } from 'node:path';
import { collectMessageUsages, toComponentFilePath } from '@intlayer/lsp/utils';
import {
  type Event,
  EventEmitter,
  ThemeColor,
  ThemeIcon,
  type TreeDataProvider,
  TreeItem,
  TreeItemCollapsibleState,
  Uri,
  workspace,
} from 'vscode';
import { findProjectRoot } from '../utils/findProjectRoot';
import { extractScriptContentWithAngularTemplate } from '../utils/findUsages';
import { getCachedConfig, getCachedDictionary } from '../utils/intlayerCache';
import { type ContentField, collectContentFields } from './contentFields';
import { getMatchExcerpt } from './contentTexts';
import type {
  DictionaryNode,
  DictionaryTreeDataProvider,
} from './dictionaryExplorer';
import type { FieldLocation } from './openField';

/** Internal command opening a field of the active file view. */
export const OPEN_FIELD_COMMAND = 'intlayer.openContentField';

type FieldNode = ContentField & {
  type: 'field';
  dictionary: DictionaryNode;
};

export type ActiveFileNode = DictionaryNode | FieldNode;

/** The dictionaries the active file reads or declares, with their fields. */
export class ActiveFileProvider implements TreeDataProvider<ActiveFileNode> {
  private readonly changeEmitter = new EventEmitter<undefined>();

  readonly onDidChangeTreeData: Event<undefined> = this.changeEmitter.event;

  private filePath: string | undefined;

  constructor(private readonly explorer: DictionaryTreeDataProvider) {}

  refresh(): void {
    this.changeEmitter.fire(undefined);
  }

  setFile(filePath: string): void {
    this.filePath = filePath;
    this.refresh();
  }

  async getChildren(element?: ActiveFileNode): Promise<ActiveFileNode[]> {
    if (!element) return this.listDictionaries();
    if (element.type === 'field') return [];

    const { internationalization } = await getCachedConfig(element.projectDir);

    return collectContentFields(
      (await getCachedDictionary(element.jsonPath)) ?? [],
      internationalization.locales,
      internationalization.defaultLocale
    ).map((field) => ({ ...field, type: 'field', dictionary: element }));
  }

  getTreeItem(element: ActiveFileNode): TreeItem {
    if (element.type === 'dictionary') {
      const item = this.explorer.getTreeItem(element);

      item.collapsibleState = TreeItemCollapsibleState.Expanded;
      // A click unfolds the fields, which open the file
      item.command = undefined;

      return item;
    }

    const { dictionary, fieldPath, filePath, missingLocales, text } = element;
    const label = fieldPath.join('.') || dictionary.key;
    const location: FieldLocation = {
      node: { key: dictionary.key, projectDir: dictionary.projectDir },
      fieldPath,
      filePath,
    };
    const item = new TreeItem(label);

    item.id = `field:${dictionary.jsonPath}::${label}`;
    item.description = getMatchExcerpt(text, '');
    item.iconPath =
      missingLocales.length > 0
        ? new ThemeIcon('warning', new ThemeColor('list.warningForeground'))
        : new ThemeIcon('symbol-string');
    item.tooltip =
      missingLocales.length > 0
        ? `${text}\n\nMissing: ${missingLocales.join(', ')}`
        : text;
    item.command = {
      command: OPEN_FIELD_COMMAND,
      title: 'Open Field',
      arguments: [location],
    };

    return item;
  }

  async resolveTreeItem(
    item: TreeItem,
    element: ActiveFileNode
  ): Promise<TreeItem> {
    return element.type === 'dictionary'
      ? this.explorer.resolveTreeItem(item, element)
      : item;
  }

  private async listDictionaries(): Promise<DictionaryNode[]> {
    const { filePath } = this;
    const projectDir = filePath && findProjectRoot(filePath);

    if (!projectDir) return [];

    const projects = await this.explorer.getProjects();
    const nodes = projects
      .filter((project) => relative(project.projectDir, projectDir) === '')
      .flatMap(({ dictionaries }) => dictionaries);
    const relativePath = relative(projectDir, filePath);
    const declaredNodes = nodes.filter(({ filePaths }) =>
      filePaths.includes(relativePath)
    );

    if (declaredNodes.length > 0) return declaredNodes;

    const uri = Uri.file(filePath);
    const document = await workspace.openTextDocument(uri);
    const usedKeys = new Set(
      collectMessageUsages(
        await extractScriptContentWithAngularTemplate(document.getText(), uri)
      ).map(({ dictionaryKey }) => dictionaryKey)
    );
    // Set when the compiler extracted the content without rewriting the file
    const componentFilePath = toComponentFilePath(projectDir, filePath);

    return nodes.filter(
      ({ componentFilePaths, key }) =>
        usedKeys.has(key) || componentFilePaths.includes(componentFilePath)
    );
  }
}
