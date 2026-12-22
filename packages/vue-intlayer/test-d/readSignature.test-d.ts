import { describe, expectTypeOf, it } from 'bun:test';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type { Ref } from 'vue';
import type { useDictionary } from '../src/client/useDictionary';
import type { useDictionaryDynamic } from '../src/client/useDictionaryDynamic';
import type { useIntlayer } from '../src/client/useIntlayer';

type Selector = { variant: 'promo' };

type IntlayerArgument = Parameters<typeof useIntlayer<string, Selector>>[1];
type DictionaryArgument = Parameters<
  typeof useDictionary<Dictionary, Selector>
>[1];
type DynamicArgument = Parameters<
  typeof useDictionaryDynamic<Dictionary, string, Selector>
>[2];

describe('read hook signatures (Vue)', () => {
  it('take the shared value-or-function argument, plus a Vue ref', () => {
    expectTypeOf<MaybeGetter<Selector>>().toExtend<IntlayerArgument>();
    expectTypeOf<Ref<Selector>>().toExtend<IntlayerArgument>();
    expectTypeOf<MaybeGetter<Selector>>().toExtend<DictionaryArgument>();
    expectTypeOf<Ref<Selector>>().toExtend<DictionaryArgument>();
    expectTypeOf<MaybeGetter<Selector>>().toExtend<DynamicArgument>();
    expectTypeOf<Ref<Selector>>().toExtend<DynamicArgument>();
  });
});
