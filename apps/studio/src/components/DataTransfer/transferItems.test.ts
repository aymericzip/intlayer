import { describe, expect, it, vi } from 'bun:test';
import { fetchAllCursors, fetchAllPages } from './exportItems';
import { parseImport, saveItems } from './importItems';

const { signal } = new AbortController();

/** Paginated route over the numbers from 1 to `count`. */
const createPages = (count: number) =>
  vi.fn(async (page: number, pageSize: number) => ({
    data: Array.from({ length: count }, (_, index) => index + 1).slice(
      (page - 1) * pageSize,
      page * pageSize
    ),
    total_pages: Math.ceil(count / pageSize),
  }));

describe('fetchAllPages', () => {
  it('reads every page', async () => {
    const fetchPage = createPages(250);
    const items = await fetchAllPages(fetchPage, { signal });

    expect(items).toHaveLength(250);
    expect(new Set(items).size).toBe(250);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it('stops at the limit', async () => {
    const fetchPage = createPages(1000);

    expect(await fetchAllPages(fetchPage, { limit: 3, signal })).toEqual([
      1, 2, 3,
    ]);
    expect(fetchPage.mock.calls).toEqual([[1, 3]]);
    expect(
      await fetchAllPages(createPages(1000), { limit: 150, signal })
    ).toHaveLength(150);
  });

  it('stops once the dialog is closed', async () => {
    const controller = new AbortController();
    const fetchPage = vi.fn(async () => {
      controller.abort();

      return { data: ['item'], total_pages: 5 };
    });

    await fetchAllPages(fetchPage, { signal: controller.signal });

    expect(fetchPage).toHaveBeenCalledTimes(1);
  });
});

describe('fetchAllCursors', () => {
  const fetchPage = async (cursor: string | undefined) =>
    cursor
      ? { items: ['third'], cursor: null }
      : { items: ['first', 'second'], cursor: 'next' };

  it('follows the cursors, until the limit', async () => {
    expect(await fetchAllCursors(fetchPage, { signal })).toEqual([
      'first',
      'second',
      'third',
    ]);
    expect(await fetchAllCursors(fetchPage, { limit: 1, signal })).toEqual([
      'first',
    ]);
  });
});

describe('parseImport', () => {
  const parseKey = ({ key }: Record<string, unknown>) =>
    typeof key === 'string' ? key : undefined;

  it('counts the entries left out', () => {
    expect(
      parseImport('[{ "key": "home" }, { "key": 1 }, null, "text"]', parseKey)
    ).toEqual({ items: ['home'], ignoredCount: 3 });
  });

  it('accepts a single item', () => {
    expect(parseImport('{ "key": "home" }', parseKey).items).toEqual(['home']);
  });

  it('refuses a file that is not JSON', () => {
    expect(() => parseImport('key,home', parseKey)).toThrow(SyntaxError);
  });
});

describe('saveItems', () => {
  it('goes on after a failure, with the message of the API', async () => {
    const report = await saveItems(
      ['first', 'second', 'third'],
      (name) => name,
      async (name) => {
        if (name === 'second') {
          throw new Error(JSON.stringify({ message: 'Already exists' }));
        }
      }
    );

    expect(report).toEqual({
      savedCount: 2,
      failures: [{ name: 'second', message: 'Already exists' }],
    });
  });
});
