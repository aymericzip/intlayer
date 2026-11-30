// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createExtractedTranslator } from './extractedTranslator';

describe('createExtractedTranslator', () => {
  const t = createExtractedTranslator('en');

  it('formats the source message with its values', () => {
    expect(t('Hello {name}!', { name: 'Ann' })).toBe('Hello Ann!');
    expect(
      t('{count, plural, one {# item} other {# items}}', { count: 3 })
    ).toBe('3 items');
    expect(
      t({ message: 'Hi {name}', values: { name: 'Bob' }, description: 'x' })
    ).toBe('Hi Bob');
  });

  it('maps tags through renderers in rich() and markup()', () => {
    expect(
      renderToStaticMarkup(
        <>
          {t.rich('Read <link>the {doc}</link>', {
            doc: 'guide',
            link: (chunks) => <a href="/guide">{chunks}</a>,
          })}
        </>
      )
    ).toBe('Read <a href="/guide">the guide</a>');
    expect(
      t.markup('Read <b>{doc}</b>', {
        doc: 'guide',
        b: (chunks: string) => `<strong>${chunks}</strong>`,
      })
    ).toBe('Read <strong>guide</strong>');
  });

  it('reports every message as available', () => {
    expect(t.has('Anything')).toBe(true);
  });
});
