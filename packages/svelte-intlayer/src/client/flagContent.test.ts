import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import { get } from 'svelte/store';

vi.mock('@intlayer/config/built', () => {
  const internationalization = { defaultLocale: 'en', locales: ['en', 'fr'] };
  const routing = {
    storage: { cookies: [], localStorage: [], sessionStorage: [] },
  };
  const liveContent = { enabled: false };
  return {
    internationalization,
    routing,
    liveContent,
    default: { internationalization, routing, liveContent },
  };
});

vi.mock('./intlayerContext', () => ({
  getIntlayerContext: () => undefined,
}));

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

const flagEntry = vi.hoisted(() => ({
  values: { 'cta-copy': 'default' } as Record<string, unknown>,
  definitions: {
    'cta-copy': {
      content: { dictionaries: ['cta'] },
      // Every visitor of the page gets `urgent`; the server render, `default`
      rules: [{ kind: 'rollout', percentage: 100, value: 'urgent' }],
    },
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

const flushMicrotasks = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  getFlagStore().setValues({ 'cta-copy': 'default' });
});

describe('content driven by a feature flag (Svelte)', () => {
  it('hydrates with the server variant, then serves the visitor one', async () => {
    const titles: string[] = [];
    const unsubscribe = useDictionary(ctaGroup as any).subscribe((content) =>
      titles.push(String((content as any).title))
    );

    // Same as the server render, which knows no visitor
    expect(titles).toEqual(['Checkout']);

    await flushMicrotasks();

    expect(titles.at(-1)).toBe('Checkout now');
    unsubscribe();
  });

  it('never subscribes a dictionary no flag drives', () => {
    const store = useDictionary({
      key: 'other',
      content: { title: 'Other' },
    } as any);

    expect(String((get(store) as any).title)).toBe('Other');
  });
});
