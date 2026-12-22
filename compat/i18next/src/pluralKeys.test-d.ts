import { describe, expectTypeOf, it } from 'bun:test';
import type { ScopedTFunction, TypedTFunction } from './typedTranslation';

declare module 'intlayer' {
  interface __DictionaryRegistry {
    'plural-keys': {
      key: 'plural-keys';
      content: {
        title: 'Inbox';
        messages_zero: 'No messages';
        messages_one: 'One message';
        messages_other: 'Messages';
        place_ordinal_one: 'st';
        place_ordinal_other: 'th';
        cart: { items_one: 'One item'; items_other: 'Items' };
      };
    };
  }
}

describe('plural keys typing', () => {
  it('accepts the base key of plural-suffixed keys, as i18next does', () => {
    const translate = {} as TypedTFunction<'plural-keys'>;

    expectTypeOf(translate('messages', { count: 2 })).toEqualTypeOf<string>();
    expectTypeOf(
      translate('place', { count: 1, ordinal: true })
    ).toEqualTypeOf<string>();
    expectTypeOf(translate('cart.items', { count: 3 })).toEqualTypeOf<string>();
  });

  it('keeps the suffixed keys and their literal types', () => {
    const translate = {} as TypedTFunction<'plural-keys'>;

    expectTypeOf(translate('messages_one')).toEqualTypeOf<'One message'>();
    expectTypeOf(translate('title')).toEqualTypeOf<'Inbox'>();
  });

  it('accepts a base key relative to a key prefix', () => {
    const translate = {} as ScopedTFunction<'plural-keys', 'cart'>;

    expectTypeOf(translate('items', { count: 1 })).toEqualTypeOf<string>();
  });

  it('still rejects a key that is no base of a plural key', () => {
    const translate = {} as TypedTFunction<'plural-keys'>;

    // @ts-expect-error — `title` has no plural forms, `titles` is not declared
    translate('titles');
    // @ts-expect-error — `messages_few` is not declared
    translate('messages_few');
  });
});
