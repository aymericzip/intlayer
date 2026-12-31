import { afterEach, describe, expect, it, mock } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { type FC, useState } from 'react';
import {
  getSortableItemProps,
  getSortableListProps,
  moveToIndex,
  SORTABLE_HANDLE_PROPS,
  type SortableMove,
  useSortable,
} from './index';

afterEach(cleanup);

const SortableList: FC = () => {
  const [items, setItems] = useState(['first', 'second', 'third']);
  const { sortableRef } = useSortable({
    onMove: ({ itemId, index }) => {
      setItems((current) => moveToIndex(current, itemId, index));
      return itemId;
    },
  });

  return (
    <ul ref={sortableRef} {...getSortableListProps('list')}>
      {items.map((item) => (
        <li key={item} {...getSortableItemProps(item)}>
          <button type="button" {...SORTABLE_HANDLE_PROPS}>
            {item}
          </button>
        </li>
      ))}
    </ul>
  );
};

const getOrder = () =>
  screen.getAllByRole('button').map((button) => button.textContent);

describe('useSortable', () => {
  it('moves the item with Alt and the arrows, and keeps the focus on it', () => {
    render(<SortableList />);

    fireEvent.keyDown(screen.getByText('first'), {
      key: 'ArrowDown',
      altKey: true,
    });

    expect(getOrder()).toEqual(['second', 'first', 'third']);
    expect(document.activeElement?.textContent).toBe('first');
  });

  it('leaves the arrows alone without Alt', () => {
    render(<SortableList />);

    fireEvent.keyDown(screen.getByText('first'), { key: 'ArrowDown' });

    expect(getOrder()).toEqual(['first', 'second', 'third']);
  });

  it('stops at the ends of the list', () => {
    render(<SortableList />);

    fireEvent.keyDown(screen.getByText('third'), {
      key: 'ArrowDown',
      altKey: true,
    });

    expect(getOrder()).toEqual(['first', 'second', 'third']);
  });

  it('leaves the horizontal arrows of a tree to other shortcuts', () => {
    const handleKeyDown = mock();
    const SortableTree: FC = () => {
      const { sortableRef } = useSortable({
        isTree: true,
        isLevelKeyDisabled: true,
        onMove: () => undefined,
      });

      return (
        <ul ref={sortableRef} {...getSortableListProps('root')}>
          <li {...getSortableItemProps('leaf')} {...SORTABLE_HANDLE_PROPS}>
            <button type="button">leaf</button>
          </li>
        </ul>
      );
    };
    render(<SortableTree />);
    window.addEventListener('keydown', handleKeyDown);

    const isDefaultKept = fireEvent.keyDown(screen.getByText('leaf'), {
      key: 'ArrowLeft',
      altKey: true,
    });
    window.removeEventListener('keydown', handleKeyDown);

    expect(isDefaultKept).toBe(true);
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
  });

  it('moves a tree item into the one before, then back out', () => {
    const moves: SortableMove[] = [];
    const SortableTree: FC = () => {
      const { sortableRef } = useSortable({
        isTree: true,
        onMove: (move) => {
          moves.push(move);
          return undefined;
        },
      });

      return (
        <ul ref={sortableRef} {...getSortableListProps('root')}>
          <li {...getSortableItemProps('group', { isContainer: true })}>
            <button type="button" {...SORTABLE_HANDLE_PROPS}>
              group
            </button>
            <ul {...getSortableListProps('group')}>
              <li {...getSortableItemProps('child')}>
                <button type="button" {...SORTABLE_HANDLE_PROPS}>
                  child
                </button>
              </li>
            </ul>
          </li>
          <li {...getSortableItemProps('leaf')}>
            <button type="button" {...SORTABLE_HANDLE_PROPS}>
              leaf
            </button>
          </li>
        </ul>
      );
    };
    render(<SortableTree />);

    fireEvent.keyDown(screen.getByText('leaf'), {
      key: 'ArrowRight',
      altKey: true,
    });
    fireEvent.keyDown(screen.getByText('child'), {
      key: 'ArrowLeft',
      altKey: true,
    });

    expect(moves).toEqual([
      {
        itemId: 'leaf',
        fromListId: 'root',
        toListId: 'group',
        // jsdom has no layout, so the group counts as closed
        index: Number.POSITIVE_INFINITY,
      },
      { itemId: 'child', fromListId: 'group', toListId: 'root', index: 1 },
    ]);
  });
});
