import { describe, expect, it } from 'bun:test';
import {
  enu,
  gender,
  type InsertionContent,
  insert,
  select,
} from '../../transpiler';
import { deepTransformNode } from './deepTransform';
import {
  enumerationPlugin,
  genderPlugin,
  insertionPlugin,
  type NodeProps,
  type Plugins,
  selectPlugin,
} from './plugins';

const nodeProps: NodeProps = {
  dictionaryKey: 'test',
  keyPath: [],
};

const transform = (node: unknown, plugins = [selectPlugin]) =>
  deepTransformNode(node, { ...nodeProps, plugins });

describe('selectPlugin', () => {
  const publishStatus = select({
    draft: 'This post is a draft',
    published: 'This post is live',
    scheduled: 'This post is scheduled',
    fallback: 'Unknown status',
  });

  it('should resolve a declared case from a string selector', () => {
    const resolve = transform(publishStatus);

    expect(resolve('draft')).toBe('This post is a draft');
    expect(resolve('scheduled')).toBe('This post is scheduled');
  });

  it('should resolve a declared case from an object selector', () => {
    const resolve = transform(publishStatus);

    expect(resolve({ value: 'published' })).toBe('This post is live');
  });

  it('should resolve the fallback for an unknown case', () => {
    const resolve = transform(publishStatus);

    expect(resolve('Archived')).toBe('Unknown status');
  });

  it('should keep the variable name declared on the node', () => {
    expect(select({ a: 'A' }, 'publishType').$variable).toBe('publishType');
  });
});

describe('enumerationPlugin', () => {
  it('should resolve numeric quantities', () => {
    const resolve = transform(
      enu({ '0': 'No items', '1': 'One item', '>1': 'Many items' }),
      [enumerationPlugin]
    );

    expect(resolve(0)).toBe('No items');
    expect(resolve(5)).toBe('Many items');
    expect(resolve({ count: 1 })).toBe('One item');
  });
});

/**
 * Some renderers (Svelte components, Angular proxies) turn text into callable
 * nodes exposing `.value`. Object selectors must return such a node as is,
 * not call it with the selector values.
 */
describe('callable rendered nodes', () => {
  const renderedNode = Object.assign(() => 'called', { value: 'Many items' });
  const callableNodePlugin: Plugins = {
    id: 'callable-node-plugin',
    canHandle: (node) => typeof node === 'string',
    transform: () => renderedNode,
  };

  it('should return the node for an enumeration object selector', () => {
    const resolve = transform(enu({ '>1': 'Many items' }), [
      enumerationPlugin,
      callableNodePlugin,
    ]);

    expect(resolve({ count: 5 })).toBe(renderedNode);
  });

  it('should return the node for a select object selector', () => {
    const resolve = transform(select({ a: 'A', fallback: 'F' }), [
      selectPlugin,
      callableNodePlugin,
    ]);

    expect(resolve({ value: 'a' })).toBe(renderedNode);
  });
});

describe('callables read from a message', () => {
  it('selects on the variable the select was read from', () => {
    const resolve = transform(
      select({ draft: 'Draft', fallback: 'Other' }, 'status')
    );

    expect(resolve({ status: 'draft' } as never)).toBe('Draft');
    expect(resolve({ status: 'live' } as never)).toBe('Other');
    expect(resolve('draft')).toBe('Draft');
  });

  it('reads the gender from the values of the message', () => {
    const resolve = transform(
      gender<string | InsertionContent>({
        male: 'He',
        female: insert('She {{name}}'),
        fallback: 'They',
      }),
      [genderPlugin, insertionPlugin]
    );

    expect(resolve('male')).toBe('He');
    expect(resolve({ gender: 'female', name: 'Ada' } as never)).toBe('She Ada');
    expect(resolve({ gender: 'other' } as never)).toBe('They');
  });

  it('passes the values to a case awaiting them', () => {
    const resolve = transform(
      select(
        { draft: insert('Draft by {{author}}'), fallback: 'Other' },
        'status'
      ),
      [selectPlugin, insertionPlugin]
    );

    expect(resolve({ status: 'draft', author: 'Ada' } as never)).toBe(
      'Draft by Ada'
    );
  });
});
