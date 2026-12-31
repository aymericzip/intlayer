/** Items asked per request while reading a whole list. */
const EXPORT_PAGE_SIZE = 100;

/** Choices made in the export dialog. */
export type ExportRequest = {
  /** Keep the search and the filters of the page. */
  isFiltered: boolean;
  /** Most items to export, every one when left out. */
  limit?: number;
  /** Aborted once the dialog is closed. */
  signal: AbortSignal;
};

/** Page of a list, as answered by the paginated routes. */
type ItemPage<Item> = { data: Item[] | null; total_pages: number | null };

/**
 * Reads a paginated list until its end, or until the limit.
 *
 * @param fetchPage - Reads one page, the first one being 1.
 * @param request - Limit and signal of the export.
 */
export const fetchAllPages = async <Item>(
  fetchPage: (page: number, pageSize: number) => Promise<ItemPage<Item>>,
  {
    limit = Number.POSITIVE_INFINITY,
    signal,
  }: Omit<ExportRequest, 'isFiltered'>
): Promise<Item[]> => {
  const pageSize = Math.min(EXPORT_PAGE_SIZE, limit);
  const items: Item[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && items.length < limit && !signal.aborted) {
    const response = await fetchPage(page, pageSize);

    items.push(...(response.data ?? []));
    totalPages = response.total_pages ?? 1;
    page += 1;
  }

  return items.slice(0, limit);
};

/**
 * Reads a list paginated with cursors until its end, or until the limit.
 *
 * @param fetchPage - Reads the page a cursor starts, the first one without it.
 * @param request - Limit and signal of the export.
 */
export const fetchAllCursors = async <Item>(
  fetchPage: (
    cursor: string | undefined,
    pageSize: number
  ) => Promise<{ items: Item[]; cursor: string | null }>,
  {
    limit = Number.POSITIVE_INFINITY,
    signal,
  }: Omit<ExportRequest, 'isFiltered'>
): Promise<Item[]> => {
  const pageSize = Math.min(EXPORT_PAGE_SIZE, limit);
  const items: Item[] = [];
  let cursor: string | null | undefined;

  do {
    const page = await fetchPage(cursor ?? undefined, pageSize);

    items.push(...page.items);
    cursor = page.cursor;
  } while (cursor && items.length < limit && !signal.aborted);

  return items.slice(0, limit);
};
