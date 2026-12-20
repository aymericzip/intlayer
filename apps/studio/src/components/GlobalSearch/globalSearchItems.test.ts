import { describe, expect, it, vi } from 'bun:test';
import {
  filterGlobalSearchItems,
  type GlobalSearchItem,
} from './globalSearchItems';

vi.mock('@intlayer/design-system/command', () => ({
  getCommandScore: (value: string, search: string, keywords: string[] = []) =>
    [value, ...keywords].some((candidate) =>
      candidate.toLowerCase().includes(search.toLowerCase())
    )
      ? 1
      : 0,
}));

const createItem = (
  id: string,
  group: GlobalSearchItem['group'],
  label: string,
  keywords?: string[]
): GlobalSearchItem => ({ id, group, label, keywords, onSelect: vi.fn() });

const items = [
  createItem('tag:one', 'tags', 'Marketing'),
  createItem('dictionary:one', 'dictionaries', 'homePage'),
  createItem('dictionary:two', 'dictionaries', 'footer'),
  createItem('page:overview', 'pages', 'Overview', ['home']),
];

describe('filterGlobalSearchItems', () => {
  it('orders groups with pages first and keeps every item for an empty search', () => {
    expect(filterGlobalSearchItems(items, '').map(({ id }) => id)).toEqual([
      'page:overview',
      'dictionary:one',
      'dictionary:two',
      'tag:one',
    ]);
  });

  it('matches labels and keywords', () => {
    expect(filterGlobalSearchItems(items, 'home').map(({ id }) => id)).toEqual([
      'page:overview',
      'dictionary:one',
    ]);
  });

  it('caps each group', () => {
    expect(
      filterGlobalSearchItems(items, '', 1).filter(
        ({ group }) => group === 'dictionaries'
      )
    ).toHaveLength(1);
  });

  it('lists items sharing an id once, before capping the group', () => {
    const siblings = [
      createItem('dictionary:one', 'dictionaries', 'homePage'),
      createItem('dictionary:one', 'dictionaries', 'homePage'),
      createItem('dictionary:two', 'dictionaries', 'footer'),
    ];

    expect(
      filterGlobalSearchItems(siblings, '', 2).map(({ id }) => id)
    ).toEqual(['dictionary:one', 'dictionary:two']);
  });

  it('returns nothing when nothing matches', () => {
    expect(filterGlobalSearchItems(items, 'zzz')).toEqual([]);
  });
});
