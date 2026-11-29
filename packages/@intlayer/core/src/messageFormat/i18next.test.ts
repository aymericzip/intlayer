import { describe, expect, it } from 'vitest';
import {
  type EnumerationContentState,
  enu,
  gender,
  html,
  insert,
  plural,
} from '../transpiler';
import {
  i18nextToIntlayerFormatter,
  intlayerToI18nextFormatter,
} from './i18next';

describe('i18next', () => {
  describe('i18nextToIntlayerFormatter', () => {
    it('should transform interpolation', () => {
      expect(i18nextToIntlayerFormatter('Hello {{name}}')).toEqual(
        insert('Hello {{name}}')
      );
    });

    it('should normalize unescaped interpolation to `{{-name}}`', () => {
      expect(i18nextToIntlayerFormatter('Hello {{- name}}')).toEqual(
        insert('Hello {{-name}}')
      );
      expect(i18nextToIntlayerFormatter('Hello {{-name}}!')).toEqual(
        insert('Hello {{-name}}!')
      );
    });

    it('should keep single-brace text literal, as i18next does', () => {
      for (const message of [
        'Hello {name}',
        'Press {Ctrl+K} to search',
        'Item {0}',
        'Set { x }',
        'A } B',
        'A { B',
        'Empty {}',
      ]) {
        expect(i18nextToIntlayerFormatter(message)).toBe(message);
      }
    });

    it('should keep literal braces next to i18next variables', () => {
      expect(i18nextToIntlayerFormatter('Press {Ctrl+K}, {{name}}')).toEqual(
        insert('Press {Ctrl+K}, {{name}}')
      );
    });

    it('should keep `$t(key, options)` nesting intact', () => {
      const message = 'You have $t(inbox.unread, {"count": {{count}} }).';

      expect(i18nextToIntlayerFormatter(message)).toEqual(insert(message));
    });

    it('should read bare ICU arguments inside plural options', () => {
      expect(
        i18nextToIntlayerFormatter(
          '{count, plural, one {{name} has one item} other {{name} has # items}}'
        )
      ).toEqual(
        plural({
          one: insert('{{name}} has one item'),
          other: insert('{{name}} has {{count}} items'),
        })
      );
    });

    it('should transform HTML content', () => {
      expect(
        i18nextToIntlayerFormatter('Hello <strong>World</strong>')
      ).toEqual(html('Hello <strong>World</strong>'));
    });

    it('should transform Trans component content', () => {
      expect(i18nextToIntlayerFormatter('Hello <1>{{name}}</1>')).toEqual(
        html('Hello <1>{{name}}</1>')
      );
    });

    it('should transform plural using PLURAL node', () => {
      expect(
        i18nextToIntlayerFormatter(
          '{count, plural, one {one item} other {# items}}'
        )
      ).toEqual(
        plural({
          one: 'one item',
          other: '{{count}} items',
        })
      );
    });

    it('should transform plural using ENUMERATION node when exact match is present', () => {
      expect(
        i18nextToIntlayerFormatter(
          '{count, plural, =0 {no items} one {one item} other {# items}}'
        )
      ).toEqual(
        enu({
          0: 'no items',
          '1': 'one item',
          fallback: '{{count}} items',
          __intlayer_icu_var: 'count',
        } as EnumerationContentState<any>)
      );
    });

    it('should transform complex plural', () => {
      expect(
        i18nextToIntlayerFormatter(
          '{count, plural, =0 {no items} one {one item} two {two items} few {few items} many {many items} other {# items}}'
        )
      ).toEqual(
        enu({
          0: 'no items',
          '1': 'one item',
          '2': 'two items',
          '<=3': 'few items',
          '>=4': 'many items',
          fallback: '{{count}} items',
          __intlayer_icu_var: 'count',
        } as EnumerationContentState<any>)
      );
    });

    it('should transform gender', () => {
      expect(
        i18nextToIntlayerFormatter(
          '{gender, select, male {He} female {She} other {They}}'
        )
      ).toEqual(
        gender({
          male: 'He',
          female: 'She',
          fallback: 'They',
        })
      );
    });
  });

  describe('intlayerToI18nextFormatter', () => {
    it('should transform insertion', () => {
      expect(intlayerToI18nextFormatter(insert('Hello {{name}}'))).toEqual(
        'Hello {{name}}'
      );
    });

    it('should transform html', () => {
      expect(
        intlayerToI18nextFormatter(html('Hello <strong>World</strong>'))
      ).toEqual('Hello <strong>World</strong>');
    });

    it('should transform enumeration', () => {
      expect(
        intlayerToI18nextFormatter(
          enu({
            '0': 'no items',
            '1': 'one item',
            fallback: '{{count}} items',
          })
        )
      ).toEqual('{count, plural, =0 {no items} =1 {one item} other {# items}}');
    });

    it('should transform complex enumeration', () => {
      expect(
        intlayerToI18nextFormatter(
          enu({
            '0': 'no items',
            '1': 'one item',
            '2': 'two items',
            '<=3': 'few items',
            '>=4': 'many items',
            fallback: '{{count}} items',
          })
        )
      ).toEqual(
        '{count, plural, =0 {no items} =1 {one item} =2 {two items} few {few items} many {many items} other {# items}}'
      );
    });

    it('should transform plural (CLDR)', () => {
      expect(
        intlayerToI18nextFormatter(
          plural({
            one: 'one item',
            other: '{{count}} items',
          })
        )
      ).toEqual('{count, plural, one {one item} other {# items}}');
    });

    it('should transform plural with multiple CLDR categories', () => {
      const result = intlayerToI18nextFormatter(
        plural({
          one: '{{count}} вакансия',
          few: '{{count}} вакансии',
          many: '{{count}} вакансий',
          other: '{{count}} вакансий',
        })
      );
      expect(result).toContain('{count, plural,');
      expect(result).toContain('one {# вакансия}');
      expect(result).toContain('few {# вакансии}');
      expect(result).toContain('many {# вакансий}');
    });
  });

  describe('i18next Roundtrip', () => {
    it('should maintain consistency after roundtrip transformation', () => {
      const original = {
        i18nextExamples: {
          gender: {
            welcome:
              '{gender, select, male {Welcome, sir!} female {Welcome, madam!} other {Welcome!}}',
            invitation:
              '{gender, select, male {He is invited} female {She is invited} other {They are invited}}',
            possession:
              '{gender, select, male {His account} female {Her account} other {Their account}}',
          },
          insert: {
            greeting: 'Hello, {{name}}!',
            shortcut: 'Press {Ctrl+K} to search',
            strayBrace: 'A } B',
            nesting: 'You have $t(inbox.unread, {"count": {{count}} }).',
            formattedNumber: 'Price: {price, number, currency}',
            formattedDate: 'Today is {date, date, long}',
            formattedTime: 'Current time: {time, time, short}',
            percentage: 'Progress: {progress, number, percent}',
            complex:
              'User {{name}} has {count, plural, =0 {no} =1 {one} other {#}} {itemType, select, message {message} notification {notification} other {item}}{count, plural, =0 {} =1 {} other {s}}',
          },
          combined: {
            userMessages:
              '{gender, select, male {He has} female {She has} other {They have}} {count, plural, =0 {no messages} =1 {one message} other {# messages}}',
            itemCount:
              'You have {count, plural, =0 {no items} =1 {one item} other {# items}} in your {category, select, cart {cart} wishlist {wishlist} other {list}}',
            notification:
              '{{userName}} {gender, select, male {shared} female {shared} other {shared}} {itemCount, plural, =0 {nothing} =1 {an item} other {# items}} with you on {date, date, medium}',
          },
          numberFormatting: {
            currency: 'Total: {amount, number, currency}',
            decimal: 'Value: {value, number}',
            percent: 'Completion: {percentage, number, percent}',
            compact: 'Views: {views, number, compactShort}',
          },
          dateTimeFormatting: {
            dateShort: '{date, date, short}',
            dateMedium: '{date, date, medium}',
            dateLong: '{date, date, long}',
            dateFull: '{date, date, full}',
            timeShort: '{time, time, short}',
            timeMedium: '{time, time, medium}',
            timeLong: '{time, time, long}',
            dateTime: '{datetime, date, medium} at {datetime, time, short}',
          },
        },
      };

      const toIntlayer = i18nextToIntlayerFormatter(original as any);
      const backToI18next = intlayerToI18nextFormatter(toIntlayer as any);

      // Helper to normalize the output for comparison if needed,
      // but ideally they should be identical
      expect(backToI18next).toEqual(original);
    });
  });

  describe('Structural Arrays Processing', () => {
    it('should strictly preserve structural arrays of primitive strings', () => {
      const input = { types: ['daily', 'weekly', 'monthly'] };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ types: ['daily', 'weekly', 'monthly'] });
    });

    it('should strictly preserve structural arrays of objects', () => {
      const input = { steps: [{ id: 1 }, { id: 2 }] };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ steps: [{ id: 1 }, { id: 2 }] });
    });

    it('should map and concatenate arrays representing composite i18next strings', () => {
      const input = { message: ['Hello ', insert('{{name}}')] };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ message: 'Hello {{name}}' });
    });

    it('should preserve arrays of already formatted i18next strings', () => {
      const input = {
        items: ['{count, plural, =0 {none} other {#}}', 'Hello {{name}}'],
      };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({
        items: ['{count, plural, =0 {none} other {#}}', 'Hello {{name}}'],
      });
    });
  });
});
