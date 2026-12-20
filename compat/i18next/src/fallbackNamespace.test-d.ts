import { describe, expectTypeOf, it } from 'bun:test';
import type {
  FallbackNamespaceKeys,
  ScopedTFunction,
  TypedTFunction,
} from './typedTranslation';

declare module 'intlayer' {
  interface __DictionaryRegistry {
    app: { key: 'app'; content: { title: 'Dashboard' } };
    common: {
      key: 'common';
      content: { title: 'Common title'; actions: { save: 'Save' } };
    };
  }
}

declare module 'i18next' {
  interface CustomTypeOptions {
    fallbackNS: 'common';
  }
}

describe('fallbackNS typing', () => {
  it('reads the fallback dictionaries from CustomTypeOptions', () => {
    expectTypeOf<FallbackNamespaceKeys>().toEqualTypeOf<'common'>();
  });

  it('accepts a key only declared in the fallback dictionary', () => {
    const translate = {} as TypedTFunction<'app'>;

    expectTypeOf(translate('actions.save')).toEqualTypeOf<'Save'>();
  });

  it('resolves a key declared in both from the own dictionary', () => {
    const translate = {} as TypedTFunction<'app'>;

    expectTypeOf(translate('title')).toEqualTypeOf<'Dashboard'>();
  });

  it('accepts a fallback key relative to a key prefix', () => {
    const translate = {} as ScopedTFunction<'app', 'actions'>;

    expectTypeOf(translate('save')).toEqualTypeOf<'Save'>();
  });

  it('still rejects a key declared nowhere', () => {
    const translate = {} as TypedTFunction<'app'>;

    // @ts-expect-error — not declared in `app` nor in the `common` fallback
    translate('actions.delete');
  });
});
