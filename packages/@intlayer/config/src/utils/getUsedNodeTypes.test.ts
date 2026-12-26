import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  ENUMERATION,
  INSERTION,
  MARKDOWN,
  NESTED,
  PLURAL,
  REACT_NODE,
  TRANSLATION,
} from '@intlayer/types/nodeType';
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
      $t: {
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

  it('detects the type of every `$` node, nested ones included', () => {
    const dictionary = createDictionary({
      title: { $t: { en: { $insert: 'Hi {{name}}', $fields: ['name'] } } },
      count: { $plural: { other: 'Items' }, $variable: 'count' },
      body: { $md: '# Title', $tags: [] },
      footer: { $nest: 'footer', $path: 'links' },
    });

    expect(getUsedNodeTypes([dictionary]).sort()).toEqual(
      [INSERTION, MARKDOWN, NESTED, PLURAL, TRANSLATION].sort()
    );
    expect(getUnusedNodeTypes([dictionary])).toContain(ENUMERATION);
  });

  it('ignores the v9 `nodeType` shape and escaped `$$` fields', () => {
    const dictionary = createDictionary({
      title: { nodeType: 'translation', translation: { en: 'Hi' } },
      $$price: { $$t: 'Not a node' },
    });

    expect(getUsedNodeTypes([dictionary])).toEqual([]);
  });

  it('keeps the nodes an enabled compiler may still extract', () => {
    const dictionary = createDictionary({ title: 'Hello' });

    expect(getUnusedNodeTypes([dictionary])).toContain(INSERTION);

    const unusedNodeTypes = getUnusedNodeTypes([dictionary], {
      compiler: { enabled: true } as IntlayerConfig['compiler'],
    });

    expect(unusedNodeTypes).not.toContain(INSERTION);
    expect(unusedNodeTypes).not.toContain(TRANSLATION);
    expect(unusedNodeTypes).toContain(ENUMERATION);
  });
});
