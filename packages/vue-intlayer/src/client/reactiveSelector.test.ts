import { describe, expect, it, vi } from 'bun:test';
import { nextTick, reactive, ref } from 'vue';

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

// Exposes the locale and variant each read resolves
vi.mock('../getDictionary', () => ({
  getDictionary: (
    _dictionary: unknown,
    argument?: { locale?: string; variant?: string } | string
  ) =>
    typeof argument === 'object'
      ? { locale: argument.locale ?? '', variant: argument.variant ?? '' }
      : { locale: argument ?? '', variant: '' },
}));

import { useDictionary } from './useDictionary';

const heroDictionary = { key: 'hero', content: {} };

type ReadResult = { locale: { value: string }; variant: { value: string } };

describe('reactive selector (Vue)', () => {
  it('calls a function selector in the watcher, tracking what it reads', async () => {
    const variant = ref('default');
    const content = useDictionary(heroDictionary as never, () => ({
      variant: variant.value,
    })) as unknown as ReadResult;

    expect(content.variant.value).toBe('default');

    variant.value = 'promo';
    await nextTick();

    expect(content.variant.value).toBe('promo');
  });

  it('tracks the fields of a reactive() object returned by a function', async () => {
    const selector = reactive({ variant: 'default' });
    const content = useDictionary(heroDictionary as never, () => ({
      ...selector,
    })) as unknown as ReadResult;

    selector.variant = 'holiday';
    await nextTick();

    expect(content.variant.value).toBe('holiday');
  });

  it('keeps accepting a ref and a plain selector object', async () => {
    const locale = ref('fr');
    const fromRef = useDictionary(
      heroDictionary as never,
      locale as never
    ) as unknown as ReadResult;
    const fromObject = useDictionary(
      heroDictionary as never,
      {
        variant: 'promo',
      } as never
    ) as unknown as ReadResult;

    expect(fromRef.locale.value).toBe('fr');
    expect(fromObject.variant.value).toBe('promo');

    locale.value = 'en';
    await nextTick();

    expect(fromRef.locale.value).toBe('en');
  });
});
