import { describe, expect, it, vi } from 'bun:test';
import { isRef, nextTick, ref, toDisplayString } from 'vue';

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

import { useDictionary } from './useDictionary';

const homeDictionary = {
  key: 'home',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Hello', fr: 'Bonjour' },
    },
  },
};

describe('leaf proxy', () => {
  it('gives the same leaf until the content changes', async () => {
    const locale = ref<'en' | 'fr'>('en');
    const content = useDictionary(homeDictionary as never, locale) as any;
    const englishTitle = content.title;

    // Same props for the children of a component re-rendering for another reason
    expect(content.title).toBe(englishTitle);
    expect(toDisplayString(englishTitle)).toBe('Hello');

    locale.value = 'fr';
    await nextTick();

    expect(content.title).not.toBe(englishTitle);
    expect(toDisplayString(content.title)).toBe('Bonjour');
    // A leaf kept by a child component follows the locale
    expect(toDisplayString(englishTitle)).toBe('Bonjour');
  });

  it('is a ref serving the members of its value', () => {
    const { title } = useDictionary(homeDictionary as never, 'en') as any;

    expect(isRef(title)).toBe(true);
    expect(title.raw).toBe('Hello');
    expect(title.toUpperCase()).toBe('HELLO');
    expect(`${title}`).toBe('Hello');
    expect('value' in title).toBe(false);
    expect(Object.getPrototypeOf(title)).toBe(Object.prototype);
  });
});
