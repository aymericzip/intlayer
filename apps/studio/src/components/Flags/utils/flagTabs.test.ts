import { expect, it } from 'bun:test';
import { getFlagTabs } from './flagTabs';

it('sorts the flags by what they drive', () => {
  expect(getFlagTabs({ kind: 'code' })).toEqual(['other']);
  expect(
    getFlagTabs({
      kind: 'content',
      content: { dictionaries: ['hero'], tables: [] },
    })
  ).toEqual(['dictionaries']);
  expect(
    getFlagTabs({
      kind: 'content',
      content: { dictionaries: ['hero'], tables: ['products'] },
    })
  ).toEqual(['tables', 'dictionaries']);
  expect(getFlagTabs({ kind: 'content' })).toEqual(['other']);
});
