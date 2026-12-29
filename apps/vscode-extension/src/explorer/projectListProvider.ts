import { relative } from 'node:path';
import { searchConfigurationFile } from '@intlayer/config/node';
import {
  type Event,
  EventEmitter,
  type TreeDataProvider,
  TreeItem,
  TreeItemCollapsibleState,
  Uri,
  workspace,
} from 'vscode';
import {
  type DictionaryTreeDataProvider,
  type ProjectNode,
  readProjectLabel,
} from './dictionaryExplorer';

/**
 * The Intlayer projects of the workspace, listed at the root of a monorepo.
 * A click opens the configuration of the project, which the other views then
 * follow as the active file.
 */
export class ProjectListProvider implements TreeDataProvider<ProjectNode> {
  private readonly changeEmitter = new EventEmitter<undefined>();

  readonly onDidChangeTreeData: Event<undefined> = this.changeEmitter.event;

  constructor(private readonly explorer: DictionaryTreeDataProvider) {}

  refresh(): void {
    this.changeEmitter.fire(undefined);
  }

  async getChildren(element?: ProjectNode): Promise<ProjectNode[]> {
    if (element) return [];

    const projectDirs = await this.explorer.getWorkspaceProjectDirs();
    const projects = await Promise.all(
      projectDirs.map(async (projectDir): Promise<ProjectNode> => ({
        type: 'project',
        label: await readProjectLabel(projectDir),
        projectDir,
      }))
    );

    return projects.sort((first, second) =>
      first.label.localeCompare(second.label)
    );
  }

  getTreeItem(element: ProjectNode): TreeItem {
    const { projectDir } = element;
    const item = this.explorer.getTreeItem(element);
    const folder = workspace.getWorkspaceFolder(Uri.file(projectDir));
    const { configurationFilePath } = searchConfigurationFile(projectDir);

    item.collapsibleState = TreeItemCollapsibleState.None;
    item.description = folder && relative(folder.uri.fsPath, projectDir);

    if (configurationFilePath) {
      item.command = {
        command: 'vscode.open',
        title: 'Open Project',
        arguments: [Uri.file(configurationFilePath)],
      };
    }

    return item;
  }
}
