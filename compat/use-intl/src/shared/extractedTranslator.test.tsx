// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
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

  it('renders rich() values as text and keeps markup() values raw', () => {
    const name = '<b>x</b><style>y</style>';

    // Expected outputs measured on use-intl 4.15
    expect(
      renderToStaticMarkup(
        <>
          {t.rich('Hi {name}, <bold>docs</bold>', {
            name,
            bold: (chunks) => <strong>{chunks}</strong>,
          })}
        </>
      )
    ).toBe(
      'Hi &lt;b&gt;x&lt;/b&gt;&lt;style&gt;y&lt;/style&gt;, <strong>docs</strong>'
    );
    expect(
      t.markup('Hi {name}, <bold>docs</bold>', {
        name: '<bold>evil</bold>',
        bold: (chunks: string) => `<strong>${chunks}</strong>`,
      })
    ).toBe('Hi <bold>evil</bold>, <strong>docs</strong>');
  });

  it('reports every message as available', () => {
    expect(t.has('Anything')).toBe(true);
  });
});
