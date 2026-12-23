import { describe, expect, it } from 'bun:test';
import {
  enu,
  gender,
  html,
  type InsertionContent,
  insert,
  plural,
  select,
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

    it('should keep the spelling of `{{…}}` interpolation', () => {
      for (const message of [
        'Hello {{- name}}',
        'Hello {{-name}}!',
        'Hello {{ name }}!',
        'Price: {{ price, number }}',
      ]) {
        expect(i18nextToIntlayerFormatter(message)).toEqual(insert(message));
      }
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

    it('should keep ICU blocks as text, as plain i18next does', () => {
      for (const message of [
        '{count, plural, one {one item} other {# items}}',
        '{count, plural, =0 {no items} one {one item} other {# items}}',
        '{gender, select, male {He} female {She} other {They}}',
        'Price: {price, number}',
      ]) {
        expect(i18nextToIntlayerFormatter(message)).toBe(message);
      }
    });

    it('should keep plural and context suffixed keys as keys', () => {
      const content = {
        item_one: '{{count}} item',
        item_other: '{{count}} items',
        friend_male: 'His friend',
        friend: 'Their friend',
      };

      expect(i18nextToIntlayerFormatter(content)).toEqual({
        item_one: insert('{{count}} item'),
        item_other: insert('{{count}} items'),
        friend_male: 'His friend',
        friend: 'Their friend',
      });
    });

    it('should keep an unclosed `{{` as text', () => {
      expect(i18nextToIntlayerFormatter('Hello {{name')).toBe('Hello {{name');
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

  describe('intlayerToI18nextFormatter suffixed keys', () => {
    it('should write a plural as `key_<category>` keys', () => {
      expect(
        intlayerToI18nextFormatter({
          title: 'Inbox',
          unread: plural({
            one: insert('{{count}} unread message'),
            other: insert('{{count}} unread messages'),
          }),
        })
      ).toEqual({
        title: 'Inbox',
        unread_one: '{{count}} unread message',
        unread_other: '{{count}} unread messages',
      });
    });

    it('should write an exact `=0` branch as `key_zero`', () => {
      expect(
        intlayerToI18nextFormatter({
          unread: plural<string | InsertionContent>({
            '=0': 'No messages',
            zero: 'Never used: `=0` wins',
            one: insert('{{count}} unread message'),
            other: insert('{{count}} unread messages'),
          }),
        })
      ).toEqual({
        unread_zero: 'No messages',
        unread_one: '{{count}} unread message',
        unread_other: '{{count}} unread messages',
      });
    });

    it('should write a plural with another exact count as ICU', () => {
      expect(
        intlayerToI18nextFormatter({
          unread: plural({ '=1': 'One message', other: 'Messages' }),
        })
      ).toEqual({
        unread: '{count, plural, =1 {One message} other {Messages}}',
      });
    });

    it('should write gender and select as context keys, fallback on the key', () => {
      expect(
        intlayerToI18nextFormatter({
          friend: gender({
            male: 'His friend',
            female: 'Her friend',
            fallback: 'Their friend',
          }),
          place: select({ cart: 'your cart', fallback: 'your list' }, 'kind'),
        })
      ).toEqual({
        friend_male: 'His friend',
        friend_female: 'Her friend',
        friend: 'Their friend',
        place_cart: 'your cart',
        place: 'your list',
      });
    });

    it('should write a plural inside a context as `key_<context>_<category>`', () => {
      expect(
        intlayerToI18nextFormatter({
          friend: gender<unknown>({
            male: plural({
              one: insert('{{count}} male friend'),
              other: insert('{{count}} male friends'),
            }),
            female: 'A female friend',
            fallback: 'A friend',
          }),
        })
      ).toEqual({
        friend_male_one: '{{count}} male friend',
        friend_male_other: '{{count}} male friends',
        friend_female: 'A female friend',
        friend: 'A friend',
      });
    });

    it('should expand nodes in nested objects', () => {
      expect(
        intlayerToI18nextFormatter({
          inbox: { unread: plural({ one: 'One', other: 'Many' }) },
        })
      ).toEqual({ inbox: { unread_one: 'One', unread_other: 'Many' } });
    });

    it('should keep ICU when there is no suffix form', () => {
      expect(
        intlayerToI18nextFormatter({
          // Enumerations select on exact values
          items: enu({ '0': 'No items', fallback: '{{count}} items' }),
          // i18next plural suffixes only read `count`
          pages: plural({ one: 'One page', other: 'Pages' }, { variable: 'n' }),
          // `unread_one` already exists
          unread: plural({ one: 'One', other: 'Many' }),
          unread_one: 'Explicit',
        })
      ).toEqual({
        items: '{count, plural, =0 {No items} other {# items}}',
        pages: '{n, plural, one {One page} other {Pages}}',
        unread: '{count, plural, one {One} other {Many}}',
        unread_one: 'Explicit',
      });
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
            spacedGreeting: 'Hello, {{ name }}!',
            unescapedGreeting: 'Hello, {{- name}}!',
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

    it('should keep the items of an array holding variables apart', () => {
      const input = { list: ['First', insert('Hello {{name}}')] };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ list: ['First', 'Hello {{name}}'] });
    });

    it('should store the Markdown source as a string', () => {
      const input = {
        body: { nodeType: 'markdown', markdown: '**Hi** {{name}}' },
      };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ body: '**Hi** {{name}}' });
    });

    it('should write a nested reference as an i18next one', () => {
      const input = {
        label: {
          nodeType: 'nested',
          nested: { dictionaryKey: 'common', path: 'button.save' },
        },
      };
      const result = intlayerToI18nextFormatter(input as any);
      expect(result).toEqual({ label: '$t(common:button.save)' });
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
