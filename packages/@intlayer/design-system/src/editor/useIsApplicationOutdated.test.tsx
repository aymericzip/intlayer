import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { renderHook } from '@testing-library/react';
import { useIsApplicationOutdated } from './useIsApplicationOutdated';

const editorState = vi.hoisted(() => ({
  enabled: true,
  localeDictionaries: {} as Record<string, { content: unknown }>,
}));

vi.mock('./EditorEnabledContext', () => ({
  useEditorEnabled: () => ({ enabled: editorState.enabled }),
}));

vi.mock('./DictionariesRecordContext', () => ({
  useDictionariesRecord: () => ({
    localeDictionaries: editorState.localeDictionaries,
  }),
}));

const v9Dictionaries = {
  about: { content: { title: 'About' } },
  home: {
    content: { title: { nodeType: 'translation', translation: { en: 'Hi' } } },
  },
};

const isOutdated = () =>
  renderHook(() => useIsApplicationOutdated()).result.current;

beforeEach(() => {
  editorState.enabled = true;
  editorState.localeDictionaries = {};
});

describe('useIsApplicationOutdated', () => {
  it('detects an application sending v9 content', () => {
    editorState.localeDictionaries = v9Dictionaries;

    expect(isOutdated()).toBe(true);
  });

  it('accepts v10 content, and an application without dictionaries', () => {
    expect(isOutdated()).toBe(false);

    editorState.localeDictionaries = {
      home: { content: { title: { $t: { en: 'Hi' } }, nodeType: 'custom' } },
    };

    expect(isOutdated()).toBe(false);
  });

  it('ignores the dictionaries of a disconnected application', () => {
    editorState.enabled = false;
    editorState.localeDictionaries = v9Dictionaries;

    expect(isOutdated()).toBe(false);
  });
});
