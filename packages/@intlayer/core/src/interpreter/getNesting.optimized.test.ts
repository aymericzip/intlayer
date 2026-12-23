import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { DictionaryKeys } from '@intlayer/types/module_augmentation';
import type { NodeProps } from './getContent';
import { getNesting } from './getNesting.optimized';

/** `nest()` as an optimized build resolves it. */
const resolve = (
  dictionaryKey: string,
  nestedDictionaries: Record<string, Dictionary>
) => {
  const props: NodeProps = {
    dictionaryKey: 'parent',
    keyPath: [],
    nestedDictionaries,
    // Resolves nested nodes the way `INTLAYER_OPTIMIZED_NESTING` does
    plugins: [
      {
        id: 'nested-plugin',
        canHandle: (node) => Boolean(node?.$nest),
        transform: (node, nodeProps) =>
          getNesting(node.$nest, node.$path as never, nodeProps),
      },
    ],
  };

  return getNesting(
    dictionaryKey as DictionaryKeys,
    undefined,
    props
  ) as unknown as Record<string, any>;
};

const first: Dictionary = {
  key: 'first',
  content: { title: 'First', second: { $nest: 'second' } },
};
const second: Dictionary = {
  key: 'second',
  content: { title: 'Second', first: { $nest: 'first' } },
};

describe('getNesting in an optimized build', () => {
  it('unwinds dictionaries nesting each other', () => {
    const content = resolve('first', { first, second });

    expect(content.second.title).toBe('Second');
    expect(content.second.first.title).toBe('First');
    expect(content.second.first.second.title).toBe('Second');
  });

  it('unwinds a cycle of dictionaries carrying their own attachments', () => {
    const content = resolve('first', {
      first: { ...first, nestedDictionaries: { second } },
      second: { ...second, nestedDictionaries: { first } },
    });

    expect(content.second.first.title).toBe('First');
  });

  it('reads the dictionaries only the target brings', () => {
    const content = resolve('first', {
      first: { ...first, nestedDictionaries: { second } },
    });

    expect(content.second.title).toBe('Second');
  });
});
