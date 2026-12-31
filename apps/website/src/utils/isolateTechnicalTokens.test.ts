import { describe, expect, it } from 'bun:test';
import { isolateTechnicalTokens } from './isolateTechnicalTokens';

describe('isolateTechnicalTokens', () => {
  it('leaves left-to-right locales untouched', () => {
    expect(isolateTechnicalTokens('@intlayer/cli', 'en')).toBe('@intlayer/cli');
  });

  it('isolates a text without right-to-left letters as a whole', () => {
    expect(isolateTechnicalTokens('gettext (.po)', 'ar')).toBe(
      '\u2068gettext (.po)\u2069'
    );
  });

  it.each([
    '@intlayer/next-intl',
    '@intlayer/*',
    '.content.ts',
    '.intlayer/flag/flags.json',
    '/signup',
    'track()',
    "'>5'",
    "id('author')",
    '<MyButton />',
  ])('isolates %s inside arabic text', (token) => {
    expect(isolateTechnicalTokens(`استخدم ${token}.`, 'ar')).toBe(
      `استخدم \u2068${token}\u2069.`
    );
  });

  it('keeps plain words, versions and slashes between words', () => {
    const text = 'إعداد Next.js 16 واختبارات A/B وتكامل CI/CD';

    expect(isolateTechnicalTokens(text, 'ar')).toBe(text);
  });

  it('does not isolate the same text twice', () => {
    const isolated = isolateTechnicalTokens('ملفات .content.ts', 'ar');

    expect(isolateTechnicalTokens(isolated, 'ar')).toBe(isolated);
  });
});
