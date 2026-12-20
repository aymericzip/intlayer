import { describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  internationalization: { locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
  routing: { mode: 'prefix-no-default' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { createLocalize } from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { createLocalizedPropsView } from './createLocalizedPropsView';

const routing = {
  locales: ['en', 'fr', 'es'],
  defaultLocale: 'en',
  mode: 'prefix-no-default',
} as const satisfies Parameters<ReturnType<typeof createLocalize>>[1];

describe('createLocalizedPropsView', () => {
  it('reads the props at each access', () => {
    const render = vi.fn((props: Record<string, unknown>) => props);
    let currentLocale: LocalesValues = 'fr';
    const localize = createLocalize({
      useLocaleGetter: () => () => currentLocale,
      viewObject: createLocalizedPropsView,
    });
    const source = { to: '/about', title: 'About' };

    const props = localize(render, {
      ...routing,
      locales: [...routing.locales],
    })(source) as Record<string, unknown>;

    expect(props.to).toBe('/fr/about');

    source.to = '/contact';
    currentLocale = 'es';

    expect(props.to).toBe('/es/contact');
    expect(props.title).toBe('About');
    expect({ ...props }).toEqual({ title: 'About', to: '/es/contact' });
  });

  it('hides the `locale` override', () => {
    const localize = createLocalize({
      useLocaleGetter: () => () => 'fr',
      viewObject: createLocalizedPropsView,
    });

    const props = localize((value: Record<string, unknown>) => value, {
      ...routing,
      locales: [...routing.locales],
    })({ to: '/about', locale: 'es' });

    expect(props.to).toBe('/es/about');
    expect('locale' in props).toBe(false);
  });
});
