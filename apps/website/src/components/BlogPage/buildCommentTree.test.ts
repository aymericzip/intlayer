import { describe, expect, it } from 'bun:test';
import { buildCommentTree, type ThreadableComment } from './buildCommentTree';

const comment = (id: string, parentId: string | null = null) =>
  ({ id, parentId }) satisfies ThreadableComment;

describe('buildCommentTree', () => {
  it('keeps top-level comments in input order', () => {
    const tree = buildCommentTree([comment('a'), comment('b')]);

    expect(tree.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(tree.every(({ replies }) => replies.length === 0)).toBe(true);
  });

  it('nests replies under their parent, at any depth', () => {
    const tree = buildCommentTree([
      comment('a'),
      comment('b', 'a'),
      comment('c', 'b'),
      comment('d', 'a'),
    ]);

    expect(tree).toHaveLength(1);
    expect(tree[0].replies.map(({ id }) => id)).toEqual(['b', 'd']);
    expect(tree[0].replies[0].replies.map(({ id }) => id)).toEqual(['c']);
  });

  it('drops a reply whose parent is missing, with its own replies', () => {
    const tree = buildCommentTree([
      comment('a'),
      comment('orphan', 'hidden'),
      comment('orphan-reply', 'orphan'),
    ]);

    expect(tree.map(({ id }) => id)).toEqual(['a']);
    expect(tree[0].replies).toEqual([]);
  });

  it('threads a reply listed before its parent', () => {
    const tree = buildCommentTree([comment('b', 'a'), comment('a')]);

    expect(tree.map(({ id }) => id)).toEqual(['a']);
    expect(tree[0].replies.map(({ id }) => id)).toEqual(['b']);
  });
});
