import { describe, expect, it } from 'bun:test';
import { insert, md, plural, t } from '@intlayer/core/transpiler';
import type { ContentNode } from '@intlayer/types/dictionary';
import { getInsertionScope, getMissingVariables } from './insertionScope';

const scopeOf = (node: unknown) => getInsertionScope(node as ContentNode);

describe('getInsertionScope', () => {
  it('gathers the variables of every locale, whatever the nesting', () => {
    const expected = {
      variables: ['name', 'city'],
      isEveryVariableRequired: true,
    };

    expect(
      scopeOf(insert(t({ en: 'Hi {{name}}', fr: 'Salut {{ city }}' } as never)))
    ).toEqual(expected);
    expect(
      scopeOf(
        t({ en: insert('Hi {{name}}'), fr: insert('Salut {{city}}') } as never)
      )
    ).toEqual(expected);
  });

  it('reads the insertions inside markdown', () => {
    expect(scopeOf(md(insert('# {{title}}') as never)).variables).toEqual([
      'title',
    ]);
  });

  it('ignores braces outside of an insertion', () => {
    expect(scopeOf(t({ en: 'Write {{name}}' } as never)).variables).toEqual([]);
  });

  it('does not require every variable in each plural form', () => {
    const scope = scopeOf(
      insert(plural({ one: 'One item', other: '{{count}} items' }) as never)
    );

    expect(scope).toEqual({
      variables: ['count'],
      isEveryVariableRequired: false,
    });
  });
});

describe('getMissingVariables', () => {
  it('lists the variables a text lost', () => {
    expect(getMissingVariables('Salut {{ name }}', ['name', 'city'])).toEqual([
      'city',
    ]);
  });

  it('reports nothing on an empty text', () => {
    expect(getMissingVariables(' ', ['name'])).toEqual([]);
  });
});
