import { describe, expectTypeOf, it } from 'bun:test';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type { useDictionary } from '../src/client/useDictionary';
import type { useDictionaryDynamic } from '../src/client/useDictionaryDynamic';
import type { useIntlayer } from '../src/client/useIntlayer';

type Selector = { variant: 'promo' };

describe('read hook signatures (Vanilla)', () => {
  it('take the locale or selector as a value or a function returning it', () => {
    expectTypeOf<
      Parameters<typeof useIntlayer<string, Selector>>[1]
    >().toEqualTypeOf<MaybeGetter<Selector> | undefined>();
    expectTypeOf<
      Parameters<typeof useDictionary<Dictionary, Selector>>[1]
    >().toEqualTypeOf<MaybeGetter<Selector> | undefined>();
    expectTypeOf<
      Parameters<typeof useDictionaryDynamic<Dictionary, string, Selector>>[2]
    >().toEqualTypeOf<MaybeGetter<Selector> | undefined>();
  });
});
