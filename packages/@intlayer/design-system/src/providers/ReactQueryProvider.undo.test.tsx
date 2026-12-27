import { afterEach, describe, expect, it, vi } from 'bun:test';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { FC } from 'react';

const restoreDeletedItem = vi.fn(async (_deletedItemId: string) => ({
  data: null,
  message: 'Deletion undone',
}));

vi.mock('react-intlayer/analytics', () => ({
  useTracker: () => ({ track: vi.fn() }),
}));
vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({ undo: 'Undo' }),
}));
vi.mock('../api/useIntlayerAPI', () => ({
  useDeletedItemAPI: () => ({ restoreDeletedItem }),
}));

import { Toaster } from '../components/Toaster';
import { ReactQueryProvider } from './ReactQueryProvider';

type DeletionProps = {
  deletedIds: string[];
  hasUndo?: boolean;
  loadTags: () => Promise<string>;
};

/** Deletes one element per request, as the lists of Studio do. */
const Deletion: FC<DeletionProps> = ({
  deletedIds,
  hasUndo = true,
  loadTags,
}) => {
  useQuery({ queryKey: ['tags'], queryFn: loadTags });

  const { mutateAsync } = useMutation({
    mutationKey: ['tags'],
    mutationFn: async (id: string) => ({
      message: 'Tag deleted',
      ...(hasUndo ? { undo: { id, expiresAt: '2026-01-01' } } : {}),
    }),
    meta: { invalidateQueries: [['tags']] },
  });

  return (
    <button
      type="button"
      onClick={() => Promise.all(deletedIds.map((id) => mutateAsync(id)))}
    >
      Delete
    </button>
  );
};

/** Renders the toaster outside of the provider, as the showcase does. */
const deleteElements = (props: Omit<DeletionProps, 'loadTags'>) => {
  const loadTags = vi.fn(async () => 'tags');

  render(
    <>
      <Toaster />
      <ReactQueryProvider>
        <Deletion {...props} loadTags={loadTags} />
      </ReactQueryProvider>
    </>
  );
  fireEvent.click(screen.getByText('Delete'));

  return loadTags;
};

describe('undo of a deletion', () => {
  afterEach(() => restoreDeletedItem.mockClear());

  it('restores the element and refreshes the queries of the deletion', async () => {
    const loadTags = deleteElements({ deletedIds: ['first'] });
    const undoButton = await screen.findByText('Undo');

    await waitFor(() => expect(loadTags).toHaveBeenCalledTimes(2));
    fireEvent.click(undoButton);

    await screen.findByText('Deletion undone');
    expect(restoreDeletedItem.mock.calls).toEqual([['first']]);
    await waitFor(() => expect(loadTags).toHaveBeenCalledTimes(3));
  });

  it('undoes a selection deleted row by row from one toast', async () => {
    // Beyond the grouping delay of the previous test
    const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 60_000);

    deleteElements({ deletedIds: ['a', 'b', 'c', 'd'] });

    await screen.findByText('Undo');
    expect(screen.getAllByText('Undo')).toHaveLength(1);
    fireEvent.click(screen.getByText('Undo'));

    await waitFor(() =>
      expect(restoreDeletedItem.mock.calls.flat()).toEqual(['a', 'b', 'c', 'd'])
    );
    dateSpy.mockRestore();
  });

  it('offers no undo when the deletion is final', async () => {
    const previousCount = screen.queryAllByText('Undo').length;

    deleteElements({ deletedIds: ['final'], hasUndo: false });

    await waitFor(() =>
      expect(screen.getAllByText('Tag deleted').length).toBeGreaterThan(0)
    );
    expect(screen.queryAllByText('Undo')).toHaveLength(previousCount);
  });
});
