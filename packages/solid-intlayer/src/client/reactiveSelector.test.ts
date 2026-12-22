import { describe, expect, it, vi } from 'bun:test';
import * as Solid from 'solid-js';
import { createRoot, createSignal } from 'solid-js';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

vi.mock('./useLocaleStorage', () => ({
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

// Exposes the variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (_dictionary: unknown, argument?: { variant?: string }) => ({
    variant: typeof argument === 'object' ? argument.variant : undefined,
  }),
}));

const isSolidTwo = 'flush' in Solid;

/** Applies pending writes now: Solid 2 batches them until the next flush. */
const flushUpdates = (): void => {
  if (isSolidTwo) (Solid as unknown as { flush: () => void }).flush();
};

const heroDictionary = { key: 'hero', content: {} };

describe('reactive selector (Solid)', () => {
  it('calls a function selector in the memo, tracking its signals', async () => {
    const { useDictionary } = await import('./useDictionary');
    const [variant, setVariant] = createSignal('default');

    createRoot((dispose) => {
      const content = useDictionary(heroDictionary as never, () => ({
        variant: variant(),
      })) as unknown as { variant: string };

      expect(content.variant).toBe('default');

      setVariant('promo');
      flushUpdates();

      expect(content.variant).toBe('promo');
      dispose();
    });
  });

  it('keeps reading a plain selector object', async () => {
    const { useDictionary } = await import('./useDictionary');

    createRoot((dispose) => {
      const content = useDictionary(
        heroDictionary as never,
        {
          variant: 'holiday',
        } as never
      ) as unknown as { variant: string };

      expect(content.variant).toBe('holiday');
      dispose();
    });
  });
});
