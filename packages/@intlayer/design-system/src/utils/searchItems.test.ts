import { describe, expect, test } from 'bun:test';
import { searchItems } from './searchItems';

type Country = { name: string; code: string };

const countries: Country[] = [
  { name: 'Niger', code: 'NE' },
  { name: 'Germany', code: 'DE' },
  { name: 'Côte d’Ivoire', code: 'CI' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'Nigeria', code: 'NG' },
];

const search = (query: string) =>
  searchItems(countries, query, ({ name, code }) => [name, code]).map(
    ({ code }) => code
  );

describe('searchItems', () => {
  test('returns every item without a query', () => {
    expect(search('  ')).toEqual(['NE', 'DE', 'CI', 'GB', 'NG']);
  });

  test('ignores case and accents', () => {
    expect(search('COTE')).toEqual(['CI']);
  });

  test('lists an exact match first', () => {
    expect(search('de')).toEqual(['DE']);
    expect(search('niger')).toEqual(['NE', 'NG']);
  });

  test('accepts one typo in a long word only', () => {
    expect(search('germny')).toEqual(['DE']);
    expect(search('grmny')).toEqual([]);
    expect(search('xe')).toEqual([]);
  });

  test('needs every word to match', () => {
    expect(search('king united')).toEqual(['GB']);
    expect(search('united states')).toEqual([]);
  });

  test('accepts each kind of typo', () => {
    // Replaced, extra and swapped characters
    expect(search('germeny')).toEqual(['DE']);
    expect(search('gerrmany')).toEqual(['DE']);
    expect(search('untied')).toEqual(['GB']);
  });

  test('ignores typos when the query matches as typed', () => {
    expect(searchItems(['chat', 'chart'], 'chat', (name) => [name])).toEqual([
      'chat',
    ]);
  });

  test('only accepts typos from the start of a word', () => {
    const names = ['Finland', 'Ireland', 'Switzerland'];

    expect(searchItems(names, 'irland', (name) => [name])).toEqual(['Ireland']);
  });
});
