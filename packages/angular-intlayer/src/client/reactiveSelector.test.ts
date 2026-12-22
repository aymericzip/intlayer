import { describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import type { Dictionary } from '@intlayer/types/dictionary';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [] },
  analytics: { enabled: false },
  auth: {},
  editor: { enabled: false },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// Exposes the locale and variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (
    _dictionary: unknown,
    argument?: { locale?: string; variant?: string } | string
  ) =>
    typeof argument === 'object'
      ? { locale: argument.locale, variant: argument.variant }
      : { locale: argument, variant: undefined },
}));

import { INTLAYER_TOKEN } from './intlayerToken';
import { useDictionary } from './useDictionary';

const heroDictionary = { key: 'hero', content: {} } as unknown as Dictionary;

const createInjector = () =>
  Injector.create({
    providers: [
      { provide: INTLAYER_TOKEN, useValue: { locale: signal('en') } },
    ],
  });

type ReadResult = { locale?: string; variant?: string };

describe('reactive selector (Angular)', () => {
  it('calls a function selector inside the computed, tracking its signals', () => {
    const variant = signal('default');
    const content = runInInjectionContext(createInjector(), () =>
      useDictionary(heroDictionary, () => ({ variant: variant() }))
    );

    expect((content() as ReadResult).variant).toBe('default');

    variant.set('promo');

    expect((content() as ReadResult).variant).toBe('promo');
  });

  it('follows a locale returned by a function', () => {
    const locale = signal('fr');
    const content = runInInjectionContext(createInjector(), () =>
      useDictionary(heroDictionary, () => locale())
    );

    expect((content() as ReadResult).locale).toBe('fr');

    locale.set('en');

    expect((content() as ReadResult).locale).toBe('en');
  });

  it('keeps reading a plain selector object', () => {
    const content = runInInjectionContext(createInjector(), () =>
      useDictionary(heroDictionary, { variant: 'holiday' })
    );

    expect((content() as ReadResult).variant).toBe('holiday');
  });
});
