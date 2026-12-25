import {
  type Event,
  EventEmitter,
  ThemeColor,
  ThemeIcon,
  type TreeDataProvider,
  TreeItem,
  TreeItemCollapsibleState,
} from 'vscode';
import {
  EXPLORER_ACTION_GROUPS,
  type ExplorerAction,
  type ExplorerActionGroup,
} from './explorerActions';
import type { StudioAccount } from './resolveStudioAccount';

/** Command of the profile icon and of the account row. */
export const ACCOUNT_COMMAND = 'intlayer.account';

type AccountNode = { account: StudioAccount };

type ActionNode = AccountNode | ExplorerAction | ExplorerActionGroup;

const getAccountItem = (account: StudioAccount): TreeItem => {
  const isConnected = account.kind !== 'disconnected';
  const item = new TreeItem(
    isConnected ? 'Connected to Studio' : 'Log In to Studio'
  );

  item.id = 'account';
  item.iconPath = new ThemeIcon(
    'account',
    isConnected ? new ThemeColor('testing.iconPassed') : undefined
  );
  item.command = { command: ACCOUNT_COMMAND, title: 'Account' };

  if (account.kind === 'session') {
    const expiryTime = account.expiresAt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    item.description = `until ${expiryTime}`;
  }

  if (account.kind === 'accessKey') item.description = 'access key';

  return item;
};

/** The Studio account, then the commands of the extension, run by a click. */
export class ActionsProvider implements TreeDataProvider<ActionNode> {
  private readonly changeEmitter = new EventEmitter<undefined>();

  readonly onDidChangeTreeData: Event<undefined> = this.changeEmitter.event;

  private expiryTimeout: NodeJS.Timeout | undefined;

  constructor(private readonly loadAccount: () => Promise<StudioAccount>) {}

  refresh(): void {
    this.changeEmitter.fire(undefined);
  }

  dispose(): void {
    clearTimeout(this.expiryTimeout);
    this.changeEmitter.dispose();
  }

  async getChildren(element?: ActionNode): Promise<ActionNode[]> {
    if (element) return 'actions' in element ? element.actions : [];

    const account = await this.loadAccount();

    clearTimeout(this.expiryTimeout);

    if (account.kind === 'session') {
      this.expiryTimeout = setTimeout(
        () => this.refresh(),
        account.expiresAt.getTime() - Date.now()
      );
    }

    return [{ account }, ...EXPLORER_ACTION_GROUPS];
  }

  getTreeItem(element: ActionNode): TreeItem {
    if ('account' in element) return getAccountItem(element.account);

    const item = new TreeItem(element.label);

    item.iconPath = new ThemeIcon(element.icon);

    if ('actions' in element) {
      item.id = `group:${element.label}`;
      item.collapsibleState = element.isExpanded
        ? TreeItemCollapsibleState.Expanded
        : TreeItemCollapsibleState.Collapsed;
    } else {
      item.id = `action:${element.command}`;
      item.command = { command: element.command, title: element.label };
    }

    return item;
  }
}
