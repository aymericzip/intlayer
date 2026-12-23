import { describe, expect, it } from 'bun:test';
import { REDACTED_SECRET, replaceSecrets } from '@intlayer/engine/utils';
import {
  extractTranslatableContent,
  reinsertTranslatedContent,
} from './extractTranslatableContent';

const redact = (text: string) => replaceSecrets(text, () => REDACTED_SECRET);

describe('replaceSecrets', () => {
  it.each([
    ['AWS', `AKIA${'2E0A'.repeat(4)}`],
    ['GitHub', `ghp_${'a1B2'.repeat(9)}`],
    ['OpenAI', `sk-proj-${'a1B2'.repeat(6)}`],
    ['Stripe', `sk_live_${'a1B2'.repeat(6)}`],
    ['Google', `AIza${'a1B2c'.repeat(7)}`],
    ['Slack', `xoxb-1234567890-0987654321-${'a1B2'.repeat(3)}`],
    ['hex', 'a8f5'.repeat(8)],
  ])('redacts %s credentials', (_kind, secret) => {
    expect(redact(`const value = "${secret}";`)).toEqual({
      text: `const value = "${REDACTED_SECRET}";`,
      secretCount: 1,
    });
  });

  it('redacts private key blocks', () => {
    const privateKey =
      '-----BEGIN RSA PRIVATE KEY-----\nMIIEow\n-----END RSA PRIVATE KEY-----';

    expect(redact(`const key = \`${privateKey}\`;`).text).toBe(
      `const key = \`${REDACTED_SECRET}\`;`
    );
  });

  it('redacts only the password of a connection string', () => {
    expect(redact('mongodb://admin:hunter2@db.example.com/app').text).toBe(
      `mongodb://admin:${REDACTED_SECRET}@db.example.com/app`
    );
  });

  it('keeps readable identifiers mixing letters and digits', () => {
    const text = [
      'className="text-gray-500 grid-cols-12 md:space-y-4"',
      'href="/blog/en/i18n_using_next-i18next"',
      'id="effect1_foregroundBlur_1065_8"',
      'const password = "Password"; // v1.2.3 utf8 h264',
    ].join('\n');

    expect(redact(text)).toEqual({ text, secretCount: 0 });
  });
});

describe('secrets in translatable content', () => {
  const stripeTestKey = `sk_test_${'a1B2'.repeat(6)}`;
  const stripeLiveKey = `sk_live_${'a1B2'.repeat(6)}`;

  it('masks secrets as placeholders and restores them after translation', () => {
    const content = {
      hint: `Use the key ${stripeTestKey} for {name}`,
    };

    const { extractedContent, translatableDictionary } =
      extractTranslatableContent(content);

    expect(translatableDictionary).toEqual({
      1: 'Use the key <2> for <1>',
    });

    expect(
      reinsertTranslatedContent(content, extractedContent, {
        1: 'Utilisez la clé <2> pour <1>',
      })
    ).toEqual({
      hint: `Utilisez la clé ${stripeTestKey} pour {name}`,
    });
  });

  it('does not send strings made only of a secret', () => {
    expect(
      extractTranslatableContent({ token: stripeLiveKey })
        .translatableDictionary
    ).toEqual({});
  });
});
