import { describe, expect, it, vi } from 'bun:test';
import { renderHook } from '@testing-library/react';

const mockConfig = vi.hoisted(() => ({
  analytics: { enabled: false },
  auth: {},
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

// Exposes the variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (_dictionary: unknown, argument?: { variant?: string }) => ({
    variant: typeof argument === 'object' ? argument.variant : undefined,
  }),
}));

import { useDictionary } from './useDictionary';

const heroDictionary = { key: 'hero', content: {} };

describe('reactive selector (React)', () => {
  it('calls a function selector on each render', () => {
    const { result, rerender } = renderHook(
      ({ variant }: { variant: string }) =>
        useDictionary(heroDictionary as never, () => ({
          variant,
        })) as unknown as {
          variant: string;
        },
      { initialProps: { variant: 'default' } }
    );

    expect(result.current.variant).toBe('default');

    rerender({ variant: 'promo' });

    expect(result.current.variant).toBe('promo');
  });

  it('keeps reading a plain selector object', () => {
    const { result } = renderHook(
      () =>
        useDictionary(
          heroDictionary as never,
          {
            variant: 'holiday',
          } as never
        ) as unknown as { variant: string }
    );

    expect(result.current.variant).toBe('holiday');
  });
});
