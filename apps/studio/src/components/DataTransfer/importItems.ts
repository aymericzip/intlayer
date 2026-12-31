/** What an import did, shown at its end. */
export type ImportReport = {
  /** Items added, updated or already up to date. */
  savedCount: number;
  failures: { name: string; message: string }[];
};

/** Items read from a file. */
export type ParsedImport<Item> = {
  items: Item[];
  /** Entries that do not have the expected shape. */
  ignoredCount: number;
};

/** Object of a JSON file. */
export type JsonObject = Record<string, unknown>;

const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Text of a JSON field, `undefined` when it holds anything else. */
export const readText = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

/**
 * Reads the items of a JSON file: an array, or a single item.
 *
 * @param fileContent - Text of the file.
 * @param parseItem - Reads one entry, `undefined` when it is not valid.
 * @throws SyntaxError when the file is not JSON.
 */
export const parseImport = <Item>(
  fileContent: string,
  parseItem: (entry: JsonObject) => Item | undefined
): ParsedImport<Item> => {
  const entries = [JSON.parse(fileContent) as unknown].flat();
  const items = entries.flatMap((entry) => {
    const item = isJsonObject(entry) ? parseItem(entry) : undefined;

    return item === undefined ? [] : [item];
  });

  return { items, ignoredCount: entries.length - items.length };
};

/** Message of a failed request: the API client throws the error as JSON. */
const getErrorMessage = (error: unknown): string => {
  const message = error instanceof Error ? error.message : String(error);

  try {
    const parsedError: unknown = JSON.parse(message);

    return (
      (isJsonObject(parsedError) && readText(parsedError.message)) || message
    );
  } catch {
    return message;
  }
};

/**
 * Saves items one by one. A failure does not stop the next ones.
 *
 * @param items - Items to save.
 * @param getName - Name shown when the item fails.
 * @param saveItem - Adds or updates one item.
 */
export const saveItems = async <Item>(
  items: Item[],
  getName: (item: Item) => string,
  saveItem: (item: Item) => Promise<unknown>
): Promise<ImportReport> => {
  const report: ImportReport = { savedCount: 0, failures: [] };

  for (const item of items) {
    try {
      await saveItem(item);
      report.savedCount += 1;
    } catch (error) {
      report.failures.push({
        name: getName(item),
        message: getErrorMessage(error),
      });
    }
  }

  return report;
};
