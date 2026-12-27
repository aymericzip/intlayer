import { describe, expect, it } from 'bun:test';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  canMoveContentNode,
  getKeyPathId,
  isBranchSegment,
  moveContentNode,
  parseKeyPathId,
} from './moveContentNode';

/** Key path of fields (strings), array items (numbers) and `$locale`s. */
const toKeyPath = (...keys: (string | number)[]): KeyPath[] =>
  keys.map((key) => {
    if (typeof key === 'number') return { type: NodeTypes.ARRAY, key };
    if (key.startsWith('$')) {
      return { type: NodeTypes.TRANSLATION, key: key.slice(1) } as KeyPath;
    }
    return { type: NodeTypes.OBJECT, key };
  });

const content = {
  title: 'Title',
  card: { label: 'Label', title: 'Card title' },
  tags: ['a', 'b', { name: 'c' }],
} as unknown as ContentNode;

const move = (
  sourceKeyPath: KeyPath[],
  parentKeyPath: KeyPath[],
  index: number
) => moveContentNode(content, { sourceKeyPath, parentKeyPath, index });

describe('moveContentNode', () => {
  it('reorders fields, and leaves the original untouched', () => {
    const moved = move(toKeyPath('title'), [], 1);

    expect(Object.keys(moved?.content as object)).toEqual([
      'card',
      'title',
      'tags',
    ]);
    expect(moved?.content).toEqual(content);
    expect(Object.keys(content as object)[0]).toBe('title');
  });

  it('reorders array items', () => {
    const moved = move(toKeyPath('tags', 0), toKeyPath('tags'), 1);

    expect(moved?.content).toMatchObject({ tags: ['b', 'a', { name: 'c' }] });
    expect(moved?.keyPath).toEqual(toKeyPath('tags', 1));
  });

  it('moves a field to its grandparent', () => {
    const moved = move(toKeyPath('card', 'label'), [], 2);

    expect(Object.entries(moved?.content as object)).toEqual([
      ['title', 'Title'],
      ['card', { title: 'Card title' }],
      ['label', 'Label'],
      ['tags', ['a', 'b', { name: 'c' }]],
    ]);
  });

  it('numbers a key the new parent already has', () => {
    const moved = move(toKeyPath('title'), toKeyPath('card'), Infinity);

    expect(moved?.keyPath).toEqual(toKeyPath('card', 'title (1)'));
    expect(moved?.content).toMatchObject({
      card: { title: 'Card title', 'title (1)': 'Title' },
    });
  });

  it('turns a field into an item, and an item into a field', () => {
    expect(
      move(toKeyPath('title'), toKeyPath('tags'), 0)?.content
    ).toMatchObject({ tags: ['Title', 'a', 'b', { name: 'c' }] });
    expect(move(toKeyPath('tags', 0), [], 0)?.keyPath).toEqual(
      toKeyPath('item')
    );
  });

  it('follows the indexes shifted by the move', () => {
    const moved = move(toKeyPath('tags', 0), toKeyPath('tags', 2), 1);

    expect(moved?.content).toMatchObject({
      tags: ['b', { name: 'c', item: 'a' }],
    });
    expect(moved?.keyPath).toEqual(toKeyPath('tags', 1, 'item'));
  });

  it('refuses a node inside itself, and a parent that holds a value', () => {
    expect(move(toKeyPath('card'), toKeyPath('card'), 0)).toBeUndefined();
    expect(move(toKeyPath('card'), toKeyPath('title'), 0)).toBeUndefined();
    expect(move(toKeyPath('unknown'), [], 0)).toBeUndefined();
  });
});

describe('canMoveContentNode', () => {
  it('keeps a node in its language', () => {
    const source = toKeyPath('hero', '$fr', 'label');

    expect(canMoveContentNode(source, toKeyPath('hero', '$fr'))).toBe(true);
    expect(canMoveContentNode(source, toKeyPath('hero', '$en'))).toBe(false);
    expect(canMoveContentNode(source, [])).toBe(false);
  });

  it('crosses array items, unless they stand for all of them', () => {
    const source = toKeyPath('tags', 2, 'name');

    expect(canMoveContentNode(source, [])).toBe(true);
    expect(canMoveContentNode(source, [], isBranchSegment)).toBe(false);
  });
});

describe('getKeyPathId', () => {
  it('is read back', () => {
    const keyPath: KeyPath[] = [
      ...toKeyPath('tags', 2, '$fr'),
      { type: NodeTypes.MARKDOWN },
    ];

    expect(parseKeyPathId(getKeyPathId(keyPath))).toEqual(keyPath);
  });
});
