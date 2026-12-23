import { describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import type { Dictionary } from '@intlayer/types/dictionary';

vi.mock('@intlayer/config/built', () => {
  const config = {
    analytics: { enabled: false },
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    liveContent: { enabled: false },
    routing: { mode: 'prefix-no-default', storage: [] },
  };
  return { ...config, default: config };
});

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

import { INTLAYER_TOKEN } from './intlayerToken';
import { useDictionaryAsync } from './useDictionaryAsync';

const home = (title: string) =>
  ({ key: 'home', content: { title } }) as unknown as Dictionary;

describe('useDictionaryAsync (Angular)', () => {
  it('reads the loaded dictionary out of the injection context', async () => {
    const injector = Injector.create({
      providers: [
        { provide: INTLAYER_TOKEN, useValue: { locale: signal('fr') } },
      ],
    });

    const content = await runInInjectionContext(injector, () =>
      useDictionaryAsync({
        en: async () => home('Hello'),
        fr: async () => home('Bonjour'),
      })
    );

    expect(String(content().title)).toBe('Bonjour');
  });
});
