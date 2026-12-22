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

// Exposes the variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (_dictionary: unknown, argument?: { variant?: string }) => ({
    variant: typeof argument === 'object' ? argument.variant : undefined,
  }),
}));

import { getIntlayerClient } from './installIntlayer';
import { useDictionary } from './useDictionary';

const heroDictionary = { key: 'hero', content: {} };

describe('reactive selector (vanilla)', () => {
  it('calls a function selector again on each read', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    let variant = 'default';
    const variants: string[] = [];

    const content = useDictionary(heroDictionary as never, () => ({
      variant,
    })).onChange((nextContent: { variant: string }) =>
      variants.push(nextContent.variant)
    ) as unknown as { variant: string; unsubscribe: () => void };

    expect(content.variant).toBe('default');

    variant = 'promo';
    client.setLocale('fr');
    content.unsubscribe();

    expect(variants).toEqual(['promo']);
  });

  it('keeps reading a plain selector object', () => {
    const content = useDictionary(
      heroDictionary as never,
      {
        variant: 'holiday',
      } as never
    ) as unknown as { variant: string };

    expect(content.variant).toBe('holiday');
  });
});
