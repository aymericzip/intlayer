import { describe, expect, it } from 'bun:test';
import { insert, md, plural, t } from '@intlayer/core/transpiler';
import type { ContentNode } from '@intlayer/types/dictionary';
import { getNodePreview } from './getNodePreview';

const previewOf = (node: unknown) => getNodePreview(node as ContentNode, 'fr');

describe('getNodePreview', () => {
  it('reads the locale through markdown and insertions', () => {
    expect(previewOf(t({ en: 'Hi', fr: 'Salut' } as never))).toBe('Salut');
    expect(previewOf(md(t({ fr: '# Titre\n\nTexte' } as never) as never))).toBe(
      '# Titre Texte'
    );
    expect(previewOf(t({ fr: insert('Salut {{name}}') } as never))).toBe(
      'Salut {{name}}'
    );
    expect(previewOf(12)).toBe('12');
  });

  it('is empty without a single value to show', () => {
    expect(previewOf(t({ en: 'Hi' } as never))).toBe('');
    expect(previewOf(plural({ one: 'a', other: 'b' } as never))).toBe('');
    expect(previewOf({ title: 'a' })).toBe('');
    expect(previewOf(undefined)).toBe('');
  });
});
