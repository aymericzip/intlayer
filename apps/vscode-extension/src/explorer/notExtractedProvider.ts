import { readFile, stat } from 'node:fs/promises';
import { basename, dirname, extname, relative } from 'node:path';
import { buildExtractableFilesList } from '@intlayer/engine/utils';
import {
  type Event,
  EventEmitter,
  type TreeDataProvider,
  TreeItem,
  Uri,
} from 'vscode';
import {
  detectUnextractedContent,
  EXTRACTABLE_EXTENSIONS,
} from '../utils/detectDocumentContent';
import { getCachedConfig } from '../utils/intlayerCache';
import type { DictionaryTreeDataProvider } from './dictionaryExplorer';

/** Hard-coded texts quoted in the tooltip of a component. */
const MAX_PREVIEWED_TEXTS = 10;

/** A component holding hard-coded texts. */
export type ComponentNode = {
  type: 'component';
  projectDir: string;
  /** Absolute path of the component. */
  filePath: string;
  texts: string[];
};

/** Texts found in the unchanged version of each scanned file. */
const scanCache = new Map<string, { modifiedTime: number; texts: string[] }>();

/** Hard-coded texts of a component file; none when it cannot be read. */
const scanComponent = async (filePath: string): Promise<string[]> => {
  try {
    const { mtimeMs: modifiedTime } = await stat(filePath);
    const cached = scanCache.get(filePath);

    if (cached?.modifiedTime === modifiedTime) return cached.texts;

    const fileText = await readFile(filePath, 'utf8');
    const texts = (
      await detectUnextractedContent({
        uri: Uri.file(filePath),
        getText: () => fileText,
      })
    ).map(({ text }) => text);

    scanCache.set(filePath, { modifiedTime, texts });

    return texts;
  } catch {
    // Deleted or unparsable file
    return [];
  }
};

/** Forgets the scans, which depend on the configuration and dictionaries. */
export const clearComponentScans = (): void => scanCache.clear();

/** Components of a project with texts `intlayer extract` would move. */
const findUnextractedComponents = async (
  projectDir: string
): Promise<ComponentNode[]> => {
  const filePaths = buildExtractableFilesList(
    await getCachedConfig(projectDir)
  ).filter((filePath) =>
    EXTRACTABLE_EXTENSIONS.has(extname(filePath).toLowerCase())
  );
  const components: ComponentNode[] = [];

  // One at a time: parsing blocks the extension host, reading lets it breathe
  for (const filePath of filePaths) {
    const texts = await scanComponent(filePath);

    if (texts.length > 0) {
      components.push({ type: 'component', projectDir, filePath, texts });
    }
  }

  return components.sort(
    (first, second) =>
      second.texts.length - first.texts.length ||
      first.filePath.localeCompare(second.filePath)
  );
};

/** The components whose texts are still hard-coded, most texts first. */
export class NotExtractedProvider implements TreeDataProvider<ComponentNode> {
  private readonly changeEmitter = new EventEmitter<undefined>();
  private readonly scanEmitter = new EventEmitter<ComponentNode[]>();

  readonly onDidChangeTreeData: Event<undefined> = this.changeEmitter.event;
  /** Fired with the components found by each scan. */
  readonly onDidScan: Event<ComponentNode[]> = this.scanEmitter.event;

  constructor(
    private readonly explorer: DictionaryTreeDataProvider,
    private readonly withProgress: (
      scan: () => Promise<ComponentNode[]>
    ) => Thenable<ComponentNode[]>
  ) {}

  refresh(): void {
    this.changeEmitter.fire(undefined);
  }

  async getChildren(element?: ComponentNode): Promise<ComponentNode[]> {
    if (element) return [];

    const components = await this.withProgress(async () => {
      const projectDirs = await this.explorer.getProjectDirs();

      return (
        await Promise.all(projectDirs.map(findUnextractedComponents))
      ).flat();
    });

    this.scanEmitter.fire(components);

    return components;
  }

  getTreeItem({ filePath, projectDir, texts }: ComponentNode): TreeItem {
    const uri = Uri.file(filePath);
    const item = new TreeItem(basename(filePath));
    const hiddenCount = texts.length - MAX_PREVIEWED_TEXTS;

    item.id = `component:${projectDir}::${filePath}`;
    item.contextValue = 'intlayer.component';
    item.resourceUri = uri;
    item.description = `${texts.length} · ${dirname(relative(projectDir, filePath))}`;
    item.tooltip = [
      `Hard-coded texts: ${texts.length}`,
      '',
      ...texts.slice(0, MAX_PREVIEWED_TEXTS),
      ...(hiddenCount > 0 ? [`+${hiddenCount}`] : []),
    ].join('\n');
    item.command = {
      command: 'vscode.open',
      title: 'Open Component',
      arguments: [uri],
    };

    return item;
  }
}
