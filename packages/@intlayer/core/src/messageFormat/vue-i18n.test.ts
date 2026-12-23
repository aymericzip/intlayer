import { describe, expect, it } from 'bun:test';
import { enu, insert, plural } from '../transpiler';
import {
  intlayerToVueI18nFormatter,
  vueI18nToIntlayerFormatter,
} from './vue-i18n';

describe('vue-i18n', () => {
  describe('vueI18nToIntlayerFormatter', () => {
    it('should transform simple string', () => {
      expect(vueI18nToIntlayerFormatter('Hello World')).toEqual('Hello World');
    });

    it('should transform interpolation', () => {
      expect(vueI18nToIntlayerFormatter('Hello {name}')).toEqual(
        insert('Hello {{name}}')
      );
    });

    it('should transform choice messages (2 choices) positionally', () => {
      // vue-i18n's choice rule is positional, not CLDR — an enumeration
      // preserves `1 | other` semantics in every locale.
      expect(vueI18nToIntlayerFormatter('car | cars')).toEqual(
        enu({
          '1': 'car',
          fallback: 'cars',
        })
      );
    });

    it('should transform choice messages (3 choices) positionally', () => {
      // 0 | 1 | other — exact-count semantics, locale-independent.
      // Fallback part has {count} which becomes insertion node.
      expect(
        vueI18nToIntlayerFormatter('no apples | one apple | {count} apples')
      ).toEqual(
        enu<string | ReturnType<typeof insert>>({
          '0': 'no apples',
          '1': 'one apple',
          fallback: insert('{{count}} apples'),
        })
      );
    });

    it('should handle escaped pipe', () => {
      expect(vueI18nToIntlayerFormatter('Start \\| End')).toEqual(
        'Start | End'
      );
    });
  });

  describe('intlayerToVueI18nFormatter', () => {
    it('should transform insertion', () => {
      expect(intlayerToVueI18nFormatter(insert('Hello {{name}}'))).toEqual(
        'Hello {name}'
      );
    });

    it('should transform enumeration (2 choices)', () => {
      // We updated implementation to use ' | ' separator
      expect(
        intlayerToVueI18nFormatter(
          enu({
            '1': 'car',
            fallback: 'cars',
          })
        )
      ).toEqual('car | cars');
    });

    it('should transform enumeration (3 choices)', () => {
      expect(
        intlayerToVueI18nFormatter(
          enu({
            '0': 'no apples',
            '1': 'one apple',
            fallback: '{{count}} apples',
          })
        )
      ).toEqual('no apples | one apple | {count} apples');
    });

    it('should transform plural (2 CLDR choices)', () => {
      expect(
        intlayerToVueI18nFormatter(plural({ one: 'car', other: 'cars' }))
      ).toEqual('car | cars');
    });

    it('should keep the exact `=N` cases of an ICU plural', () => {
      expect(
        intlayerToVueI18nFormatter(
          plural({
            '=0': 'No items',
            one: '{{count}} item',
            other: '{{count}} items',
          })
        )
      ).toEqual('No items | {count} item | {count} items');

      expect(
        intlayerToVueI18nFormatter(
          plural({ '=0': 'none', '=1': 'single', one: 'one', other: 'many' })
        )
      ).toEqual('none | single | many');

      expect(
        intlayerToVueI18nFormatter(plural({ '=0': 'none', other: 'many' }))
      ).toEqual('none | many | many');
    });

    it('should transform plural (3 CLDR choices)', () => {
      expect(
        intlayerToVueI18nFormatter(
          plural({
            zero: 'no apples',
            one: 'one apple',
            other: '{{count}} apples',
          })
        )
      ).toEqual('no apples | one apple | {count} apples');
    });

    it('should transform enumeration with gaps (0, 2, fallback)', () => {
      // 0 -> no items
      // 1 -> (empty)
      // 2 -> pair
      // fallback -> many
      expect(
        intlayerToVueI18nFormatter(
          enu({
            '0': 'none',
            '2': 'pair',
            fallback: 'many',
          })
        )
      ).toEqual('none | | pair | many');
    });
  });

  describe('VueI18n Roundtrip', () => {
    it('should maintain consistency after roundtrip transformation', () => {
      const original = {
        vueExamples: {
          simple: 'Hello World',
          interpolation: 'Hello {name}',
          plural2: 'car | cars',
          plural3: 'no apples | one apple | {count} apples',
          pluralComplex: 'zero | one | two | three | many',
        },
      };

      const toIntlayer = vueI18nToIntlayerFormatter(original as any);
      const backToVue = intlayerToVueI18nFormatter(toIntlayer as any);

      expect(backToVue).toEqual(original);
    });
  });

  describe('Structural Arrays Processing', () => {
    it('should strictly preserve structural arrays of primitive strings', () => {
      const input = { types: ['daily', 'weekly', 'monthly'] };
      const result = intlayerToVueI18nFormatter(input as any);
      expect(result).toEqual({ types: ['daily', 'weekly', 'monthly'] });
    });

    it('should strictly preserve structural arrays of objects', () => {
      const input = { steps: [{ id: 1 }, { id: 2 }] };
      const result = intlayerToVueI18nFormatter(input as any);
      expect(result).toEqual({ steps: [{ id: 1 }, { id: 2 }] });
    });

    it('should keep the items of an array holding variables apart', () => {
      const input = { list: ['First', insert('Hello {{name}}')] };
      const result = intlayerToVueI18nFormatter(input as any);
      expect(result).toEqual({ list: ['First', 'Hello {name}'] });
    });

    it('should store the Markdown source as a string', () => {
      const input = {
        body: { nodeType: 'markdown', markdown: '**Hi** {{name}}' },
      };
      const result = intlayerToVueI18nFormatter(input as any);
      expect(result).toEqual({ body: '**Hi** {name}' });
    });

    it('should preserve arrays of already formatted vue-i18n strings', () => {
      const input = { items: ['car | cars', 'Hello {name}'] };
      const result = intlayerToVueI18nFormatter(input as any);
      expect(result).toEqual({ items: ['car | cars', 'Hello {name}'] });
    });
  });
});
