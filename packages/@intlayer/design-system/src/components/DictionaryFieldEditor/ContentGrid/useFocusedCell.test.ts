import { describe, expect, it, vi } from 'bun:test';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import { act, renderHook } from '@testing-library/react';
import type { ContentRow } from './flattenContentRows';
import { useFocusedCell } from './useFocusedCell';

const SHARED_CELL_KEY = '*';

// Their dependencies load esbuild, which refuses to run under jsdom
vi.mock('./flattenContentRows', () => ({ SHARED_CELL_KEY: '*' }));
vi.mock('@intlayer/core/utils', () => ({
  isSameKeyPath: (first: KeyPath[], second: KeyPath[]) =>
    JSON.stringify(first) === JSON.stringify(second),
}));

/** Builds new row objects, as every edit does. */
const buildRows = (content: Record<string, string>): ContentRow[] =>
  Object.entries(content).map(([key, value]) => {
    const keyPath: KeyPath[] = [{ type: NodeTypes.OBJECT, key }];

    return {
      id: key,
      label: key,
      parentId: undefined,
      depth: 0,
      kind: 'leaf',
      typeChain: [NodeTypes.TEXT],
      leafKind: 'text',
      wrappers: [],
      isLocalized: false,
      rootKeyPath: keyPath,
      rootNode: value,
      cells: { [SHARED_CELL_KEY]: { keyPath, value, isMissing: false } },
      childIds: [],
    };
  });

const titleKeyPath: KeyPath[] = [{ type: NodeTypes.OBJECT, key: 'title' }];

type HookProps = {
  rows: ContentRow[];
  focusedKeyPath?: KeyPath[];
};

const renderFocusedCell = (initialProps: HookProps) =>
  renderHook(
    ({ rows, focusedKeyPath }: HookProps) =>
      useFocusedCell(rows, focusedKeyPath),
    { initialProps }
  );

describe('useFocusedCell', () => {
  it('keeps the opened cell when an edit rebuilds the rows', () => {
    const { result, rerender } = renderFocusedCell({
      rows: buildRows({ body: '' }),
    });

    act(() => result.current.openCell('body', SHARED_CELL_KEY));
    rerender({ rows: buildRows({ body: 't' }) });

    expect(result.current.focusedCell).toEqual({
      rowId: 'body',
      cellKey: SHARED_CELL_KEY,
    });
  });

  it('keeps the user choice over the focused key path across edits', () => {
    const { result, rerender } = renderFocusedCell({
      rows: buildRows({ title: 'a', body: '' }),
      focusedKeyPath: titleKeyPath,
    });
    expect(result.current.focusedCell?.rowId).toBe('title');

    act(() => result.current.openCell('body', SHARED_CELL_KEY));
    rerender({
      rows: buildRows({ title: 'a', body: 't' }),
      focusedKeyPath: titleKeyPath,
    });
    expect(result.current.focusedCell?.rowId).toBe('body');

    act(() => result.current.closeCell());
    rerender({
      rows: buildRows({ title: 'b', body: 't' }),
      focusedKeyPath: titleKeyPath,
    });
    expect(result.current.focusedCell).toBeUndefined();
  });

  it('follows the focused key path, even when its row comes later', () => {
    const { result, rerender } = renderFocusedCell({
      rows: buildRows({ body: 'a' }),
      focusedKeyPath: titleKeyPath,
    });
    expect(result.current.focusedCell).toBeUndefined();

    const rows = buildRows({ body: 'a', title: 'b' });
    rerender({ rows, focusedKeyPath: titleKeyPath });
    expect(result.current.focusedCell?.rowId).toBe('title');

    rerender({ rows, focusedKeyPath: [] });
    expect(result.current.focusedCell).toBeUndefined();
  });
});
