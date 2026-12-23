// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

import { getIntlayerClient } from './installIntlayer';
import { useDictionary } from './useDictionary';

const dictionary = {
  key: 'on-change',
  content: {
    title: {
      $t: { en: 'Hello', fr: 'Bonjour' },
    },
  },
} as const;

describe('onChange', () => {
  it('returns the content with an unsubscribe for its callback', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    const titles: string[] = [];

    const content = useDictionary(dictionary).onChange((nextContent) =>
      titles.push(String(nextContent.title))
    );

    expect(String(content.title)).toBe('Hello');

    client.setLocale('fr');
    content.unsubscribe();
    client.setLocale('en');

    expect(titles).toEqual(['Bonjour']);
  });

  it('keeps the subscriptions of other calls', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    const first = vi.fn();
    const second = vi.fn();
    const content = useDictionary(dictionary);

    content.onChange(first).unsubscribe();
    const subscribed = content.onChange(second);
    client.setLocale('fr');
    subscribed.unsubscribe();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('keeps following the locale after a read pinned to a locale', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    const titles: string[] = [];

    // Both reads resolve to the same cached content
    const content = useDictionary(dictionary);
    useDictionary(dictionary, 'en');

    const subscribed = content.onChange((nextContent) =>
      titles.push(String(nextContent.title))
    );
    client.setLocale('fr');
    subscribed.unsubscribe();

    expect(titles).toEqual(['Bonjour']);
    expect(Object.keys(content)).toEqual(['title']);
  });
});
