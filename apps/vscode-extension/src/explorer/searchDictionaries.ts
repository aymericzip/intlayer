import { type QuickPickItem, window } from 'vscode';
import { getCachedDictionary } from '../utils/intlayerCache';
import {
  collectContentTexts,
  type ContentText,
  getMatchExcerpt,
} from './contentTexts';
import type {
  DictionaryNode,
  DictionaryTreeDataProvider,
} from './dictionaryExplorer';
import { type FieldLocation, openField } from './openField';

/** Results shown at once: further typing narrows them. */
const MAX_RESULTS = 100;

const SEARCH_DEBOUNCE_DELAY = 100;

type SearchItem = QuickPickItem & { location: FieldLocation };

type IndexedText = ContentText & FieldLocation;

/** Every text of the dictionaries, with the file declaring it. */
const indexTexts = async (nodes: DictionaryNode[]): Promise<IndexedText[]> => {
  const texts = await Promise.all(
    nodes.map(async (node) =>
      ((await getCachedDictionary(node.jsonPath)) ?? []).flatMap((dictionary) =>
        collectContentTexts(dictionary).map((contentText) => ({
          ...contentText,
          node,
          filePath: dictionary.filePath,
        }))
      )
    )
  );

  return texts.flat();
};

const createDictionaryItem = (node: DictionaryNode): SearchItem => ({
  label: `$(book) ${node.key}`,
  description: node.filePaths[0] ?? 'remote',
  // Results are already filtered, on whole texts rather than on excerpts
  alwaysShow: true,
  location: { node, fieldPath: [], filePath: node.filePaths[0] },
});

/** Dictionaries matching by key, then the fields matching by path or text. */
const searchItems = (
  query: string,
  nodes: DictionaryNode[],
  texts: IndexedText[]
): SearchItem[] => {
  const loweredQuery = query.trim().toLowerCase();
  const items = nodes
    .filter(({ key }) => key.toLowerCase().includes(loweredQuery))
    .slice(0, MAX_RESULTS)
    .map(createDictionaryItem);

  if (!loweredQuery) return items;

  for (const { fieldPath, filePath, locale, node, text } of texts) {
    if (items.length >= MAX_RESULTS) break;

    const excerpt = getMatchExcerpt(text, loweredQuery);

    if (!excerpt) continue;

    items.push({
      label: [node.key, ...fieldPath].join('.'),
      description: locale,
      detail: excerpt,
      alwaysShow: true,
      location: { node, fieldPath, filePath },
    });
  }

  return items;
};

/** Finds a dictionary by key, or a field by the text the app displays. */
export const searchDictionaries = async (
  treeDataProvider: DictionaryTreeDataProvider
): Promise<void> => {
  const quickPick = window.createQuickPick<SearchItem>();
  let searchTimeout: NodeJS.Timeout | undefined;

  quickPick.placeholder = 'Search a dictionary key, or a text of your app';
  quickPick.busy = true;
  quickPick.onDidHide(() => {
    clearTimeout(searchTimeout);
    quickPick.dispose();
  });
  quickPick.onDidAccept(() => {
    const [item] = quickPick.selectedItems;

    quickPick.hide();

    if (item) void openField(item.location);
  });
  quickPick.show();

  const nodes = (await treeDataProvider.getProjects()).flatMap(
    ({ dictionaries }) => dictionaries
  );
  const texts = await indexTexts(nodes);
  const updateItems = () => {
    quickPick.items = searchItems(quickPick.value, nodes, texts);
  };

  quickPick.onDidChangeValue(() => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(updateItems, SEARCH_DEBOUNCE_DELAY);
  });
  updateItems();
  quickPick.busy = false;
};
