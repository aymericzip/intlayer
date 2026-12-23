import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { act, renderHook } from '@testing-library/react';
import { useDictionarySave } from './useDictionarySave';

const editorState = vi.hoisted(() => ({
  editedContent: { value: {} as Record<string, unknown> },
  restoreEditedContent: vi.fn(),
  setLocaleDictionary: vi.fn(),
  pushDictionaries: vi.fn(),
}));

vi.mock('@editor/index', () => ({
  useDictionariesRecordActions: () => editorState,
  useEditedContentActions: () => editorState,
  useEditorStateManager: () => editorState,
}));

vi.mock('@api/index', () => ({
  usePushDictionaries: () => ({
    mutateAsync: editorState.pushDictionaries,
    isPending: false,
  }),
  useWriteDictionary: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

const dictionary = {
  key: 'home',
  localId: 'home',
  content: 'first edit',
} as unknown as Dictionary;

describe('useDictionarySave', () => {
  beforeEach(() => {
    editorState.editedContent.value = { home: { content: 'first edit' } };
    editorState.restoreEditedContent.mockReset();
    editorState.pushDictionaries.mockReset();
  });

  it('drops the edits once saved', async () => {
    editorState.pushDictionaries.mockResolvedValue({});
    const { result } = renderHook(() => useDictionarySave());

    await act(() => result.current.saveDictionary(dictionary, 'remote'));

    expect(editorState.restoreEditedContent).toHaveBeenCalledWith('home');
  });

  it('keeps the edits made while the save was running', async () => {
    editorState.pushDictionaries.mockImplementation(async () => {
      editorState.editedContent.value = { home: { content: 'second edit' } };
      return {};
    });
    const { result } = renderHook(() => useDictionarySave());

    await act(() => result.current.saveDictionary(dictionary, 'remote'));

    expect(editorState.restoreEditedContent).not.toHaveBeenCalled();
  });
});
