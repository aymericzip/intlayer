import {
  type Event,
  EventEmitter,
  type ThemeIcon,
  type TreeDataProvider,
  type TreeItem,
} from 'vscode';
import type {
  DictionaryNode,
  DictionaryTreeDataProvider,
  IntlayerTreeNode,
} from './dictionaryExplorer';

type DictionaryListOptions = {
  /** Called when the view is shown, then after each refresh. */
  listNodes: () => Promise<DictionaryNode[]>;
  /** Replaces the path shown after the key. */
  getDescription?: (node: DictionaryNode) => string;
  /** Replaces the icon telling the translation state. */
  icon?: ThemeIcon;
};

/** A selection of the dictionaries, with the rows of the full tree. */
export class DictionaryListProvider implements TreeDataProvider<IntlayerTreeNode> {
  private readonly changeEmitter = new EventEmitter<undefined>();

  readonly onDidChangeTreeData: Event<undefined> = this.changeEmitter.event;

  constructor(
    private readonly explorer: DictionaryTreeDataProvider,
    private readonly options: DictionaryListOptions
  ) {}

  refresh(): void {
    this.changeEmitter.fire(undefined);
  }

  async getChildren(element?: IntlayerTreeNode): Promise<IntlayerTreeNode[]> {
    return element
      ? this.explorer.getChildren(element)
      : this.options.listNodes();
  }

  getTreeItem(element: IntlayerTreeNode): TreeItem {
    const item = this.explorer.getTreeItem(element);

    if (element.type !== 'dictionary') return item;

    const { getDescription, icon } = this.options;

    if (getDescription) item.description = getDescription(element);
    if (icon) item.iconPath = icon;

    return item;
  }

  resolveTreeItem(
    item: TreeItem,
    element: IntlayerTreeNode
  ): Promise<TreeItem> {
    return this.explorer.resolveTreeItem(item, element);
  }
}
