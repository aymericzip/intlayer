import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { REACT_NODE, TRANSLATION } from '@intlayer/types/nodeType';
import { getUnusedNodeTypes, getUsedNodeTypes } from './getUsedNodeTypes';

const createDictionary = (content: unknown): Dictionary =>
  ({ key: 'app', content }) as Dictionary;

describe('getUsedNodeTypes', () => {
  it('detects a React element built in development', () => {
    const dictionary = createDictionary({
      title: { type: 'b', key: null, props: {}, _owner: null, _store: {} },
    });

    expect(getUsedNodeTypes([dictionary])).toContain(REACT_NODE);
  });

  it('detects a React element built in production, without `_store`', () => {
    const dictionary = createDictionary({
      nodeType: TRANSLATION,
      [TRANSLATION]: {
        // A fragment: its symbol `type` is lost once serialized
        en: { title: { key: null, ref: null, props: { children: 'Hello' } } },
      },
    });

    expect(getUsedNodeTypes([dictionary])).toContain(REACT_NODE);
    expect(getUnusedNodeTypes([dictionary])).not.toContain(REACT_NODE);
  });

  it('does not take plain content for a React element', () => {
    const dictionary = createDictionary({ key: 'value', title: 'Hello' });

    expect(getUnusedNodeTypes([dictionary])).toContain(REACT_NODE);
  });
});
