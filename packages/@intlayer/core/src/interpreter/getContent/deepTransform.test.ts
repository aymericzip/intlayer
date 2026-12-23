import { describe, expect, it } from 'bun:test';
import type { KeyPath } from '@intlayer/types/keyPath';
import { t } from '../../transpiler';
import { deepTransformNode } from './deepTransform';
import { type NodeProps, type Plugins, translationPlugin } from './plugins';

const nodeProps: NodeProps = { dictionaryKey: 'test', keyPath: [] };

describe('deepTransformNode', () => {
  it('reads the `$$` escape of a field as the field starting with `$`', () => {
    const result = deepTransformNode(
      { $$price: t({ en: '10 €' }), title: 'Title' },
      { ...nodeProps, plugins: [translationPlugin('en')] }
    );

    expect(result).toEqual({ $price: '10 €', title: 'Title' });
  });

  it('keeps the escape when transforming a dictionary content', () => {
    const result = deepTransformNode(
      { $$price: t({ en: '10 €' }) },
      { ...nodeProps, keepEscapedFields: true, eager: true }
    );

    expect(result).toEqual({ $$price: { $t: { en: '10 €' } } });
  });

  it('keeps the escaped key in the key path', () => {
    const keyPaths: KeyPath[][] = [];
    const recorderPlugin: Plugins = {
      id: 'key-path-recorder',
      canHandle: (node) => typeof node === 'string',
      transform: (node, props) => {
        keyPaths.push(props.keyPath);
        return node;
      },
    };

    deepTransformNode(
      { $$price: '10 €' },
      { ...nodeProps, eager: true, plugins: [recorderPlugin] }
    );

    expect(keyPaths).toEqual([[{ type: 'object', key: '$$price' }]]);
  });
});
