import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
    liveContent: { enabled: false },
  };
  return { ...config, default: config };
});

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

const flagEntry = vi.hoisted(() => ({
  values: { 'cta-copy': 'urgent' } as Record<string, unknown>,
  definitions: {
    'cta-copy': { content: { dictionaries: ['cta'] } },
  } as Record<string, unknown>,
}));

// The entry core imports (this package does not depend on it directly)
vi.mock('../../../@intlayer/entry/dist/esm/flags.mjs', () => ({
  getFlags: () => flagEntry.values,
  getFlagDefinitions: () => flagEntry.definitions,
}));

import { getFlagStore } from '@intlayer/core/flags';
import { useDictionary } from './useDictionary';

const ctaGroup = {
  key: 'cta',
  qualifierTypes: ['variant'],
  content: {
    default: { title: 'Checkout' },
    urgent: { title: 'Checkout now' },
  },
} as unknown as QualifiedDictionaryGroup;

afterEach(() => {
  getFlagStore().setValues({ 'cta-copy': 'urgent' });
});

describe('content driven by a feature flag (vanilla)', () => {
  it('serves the variant of the flag value, and follows its changes', () => {
    const titles: string[] = [];
    const content = useDictionary(ctaGroup as any).onChange((nextContent) =>
      titles.push(String(nextContent.title))
    );

    expect(String((content as any).title)).toBe('Checkout now');

    getFlagStore().setValues({ 'cta-copy': 'default' });

    expect(titles.at(-1)).toBe('Checkout');
  });

  it('lets a call-site variant win', () => {
    const content = useDictionary(ctaGroup as any, { variant: 'default' });

    expect(String((content as any).title)).toBe('Checkout');
  });
});
