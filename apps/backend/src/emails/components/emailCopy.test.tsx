import { describe, expect, it } from 'bun:test';
import { render } from 'react-email';
import { createMagicLinkEmail, getMagicLinkSubject } from '../MagicLinkEmail';
import { renderCopy, resolveTransactionalCopy } from './emailCopy';

/** Rendered HTML without the text boundaries React inserts. */
const renderHtml = async (template: string, values = {}) =>
  (await render(<p>{renderCopy(template, values)}</p>)).replaceAll(
    '<!-- -->',
    ''
  );

describe('renderCopy', () => {
  it('renders bold text and placeholders, nested or not', async () => {
    expect(
      await renderHtml('Join **{team}** on **Intlayer**, {link}.', {
        team: 'Acme',
        link: <a href="https://intlayer.org">here</a>,
      })
    ).toContain(
      '<p>Join <strong>Acme</strong> on <strong>Intlayer</strong>, <a href="https://intlayer.org">here</a>.</p>'
    );
  });

  it('never interprets the markup of a value', async () => {
    expect(
      await renderHtml('Hello {username}', {
        username: '**bold** {team} <b>',
        team: 'Acme',
      })
    ).toContain('<p>Hello **bold** {team} &lt;b&gt;</p>');
  });

  it('keeps an unknown placeholder', async () => {
    expect(await renderHtml('Hello {unknown}')).toContain(
      '<p>Hello {unknown}</p>'
    );
  });
});

describe('transactional emails', () => {
  it('falls back to English without a translation', () => {
    expect(getMagicLinkSubject('sv')).toBe('Sign in to Intlayer');
  });

  it('completes the copy with the shared lines, unless overridden', () => {
    const shared = resolveTransactionalCopy<object>(
      { en: { subject: 'Subject' } } as Parameters<
        typeof resolveTransactionalCopy<object>
      >[0],
      'en'
    );

    expect(shared.preview).toBe('Subject');
    expect(shared.greeting).toBe('Hello {username},');
  });

  it('renders Hebrew right-to-left', async () => {
    const HebrewEmail = createMagicLinkEmail('he-IL');
    const html = await render(<HebrewEmail {...HebrewEmail.PreviewProps} />);

    expect(html).toContain('<html dir="rtl" lang="he">');
    expect(html).toContain('alanturing');
  });
});
