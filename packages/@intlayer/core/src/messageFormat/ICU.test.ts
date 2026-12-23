import { describe, expect, it } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';
import { enu, gender, html, insert, plural, select } from '../transpiler';
import { icuToIntlayerFormatter, intlayerToICUFormatter } from './ICU';
import { resolveMessageNode } from './resolveMessage';

describe('ICU Formatter', () => {
  describe('icuToIntlayerFormatter', () => {
    it('should transform simple string', () => {
      const result = icuToIntlayerFormatter('Hello World');
      expect(result).toBe('Hello World');
    });

    it('should transform interpolation', () => {
      const result = icuToIntlayerFormatter('Hello {name}');
      expect(result).toEqual({
        nodeType: NodeTypes.INSERTION,
        insertion: 'Hello {{name}}',
        fields: ['name'],
      });
    });

    it('should transform HTML content', () => {
      const result = icuToIntlayerFormatter('Hello <strong>World</strong>');
      expect(result).toEqual(html('Hello <strong>World</strong>'));
    });

    it('should transform HTML content with attributes', () => {
      const result = icuToIntlayerFormatter(
        'Hello <a href="https://example.com">World</a>'
      );
      expect(result).toEqual(
        html('Hello <a href="https://example.com">World</a>')
      );
    });

    it('should transform HTML content with interpolation', () => {
      const result = icuToIntlayerFormatter('Hello <strong>{name}</strong>');
      // Should handle mixed content or just treat as HTML if it contains tags?
      // Current implementation in ICU.ts:
      // if (/<[a-zA-Z0-9-]+[^>]*>/.test(node)) return html(node);
      // It returns html() which will be parsed at runtime.
      // But wait, {name} inside html() is NOT standard intlayer interpolation {{name}}.
      // The html() transpiler parses tags. Interpolation inside HTML strings in Intlayer
      // is usually done via props or children if using React.
      // However, if we just want to convert ICU string to Intlayer HTML node, we keep the string as is.
      // But ICU interpolation uses single braces {name}. Intlayer uses {{name}}.
      // If we return html('Hello <strong>{name}</strong>'), runtime might not interpolate {name}.
      // But let's check what we expect.
      // If the input is ICU, {name} means variable.
      // If we convert to Intlayer HTML, should we convert {name} to {{name}}?
      // The current implementation of `icuToIntlayerPlugin` converts {name} to {{name}} ONLY if it goes through `insert` path or `icuNodesToIntlayer` logic.
      // My added code:
      // if (/<[a-zA-Z0-9-]+[^>]*>/.test(str)) { return html(str); }
      // This returns the string AS IS inside html().
      // So 'Hello <strong>{name}</strong>' becomes html('Hello <strong>{name}</strong>').
      // Is this correct?
      // Intlayer HTML renderer might expect {{name}} for interpolation if it supports it?
      // Actually, Intlayer HTML allows string content.
      // If we want to support interpolation inside HTML, we might need to convert {name} to {{name}}.
      // But wait, the `icuNodesToIntlayer` function processes nodes first.
      // If `parseICU` works, it splits 'Hello <strong>{name}</strong>' into ['Hello <strong>', {type: 'argument', name: 'name'}, '</strong>'].
      // Then `icuNodesToIntlayer` iterates over these nodes.
      // It constructs `str` by appending parts.
      // If node is string: str += node ('Hello <strong>')
      // If node is argument: str += {{name}} ('Hello <strong>{{name}}')
      // Then str += '</strong>'
      // Result: 'Hello <strong>{{name}}</strong>'
      // THEN checks for regex: /<[a-zA-Z0-9-]+[^>]*>/.test(str) -> true
      // Returns html('Hello <strong>{{name}}</strong>')
      // This seems correct! Intlayer uses double braces.

      expect(result).toEqual(html('Hello <strong>{{name}}</strong>'));
    });

    it('should transform complex HTML/Rich Text content', () => {
      const input =
        'The macronutrients below are from either trusted sources or from the label itself, some micronutrients are assumed from similiar ingredients.<br/>You can check some of the sources here <nccdb>NCCDB</nccdb>, <usda>USDA SR28</usda>, <cnf>CNF 2015</cnf>, <ifcdb>IFCDB</ifcdb>, <nevo>NEVO</nevo>, <cofid>CoFID</cofid>, <nuttab>NUTTAB</nuttab>, if you cannot find the product in there then all the information is either estimated or community provided.';

      const result = icuToIntlayerFormatter(input);
      expect(result).toEqual(html(input));
    });

    it('should transform plural using PLURAL node', () => {
      const result = icuToIntlayerFormatter(
        '{count, plural, one {One item} other {# items}}'
      );

      expect(result).toEqual({
        nodeType: NodeTypes.PLURAL,
        plural: {
          one: 'One item',
          other: '{{count}} items',
        },
      });
    });

    it('should keep exact `=N` keys in a plural node', () => {
      const result = icuToIntlayerFormatter(
        '{count, plural, =0 {No items} =1 {One item} other {# items}}'
      );

      expect<unknown>(result).toEqual(
        plural({
          '=0': 'No items',
          '=1': 'One item',
          other: '{{count}} items',
        })
      );
    });

    it('should keep the CLDR categories next to an exact `=N` key', () => {
      const result = icuToIntlayerFormatter(
        '{count, plural, =0 {No items} one {One item} two {Two items} few {Few items} many {Many items} other {# items}}'
      );

      expect<unknown>(result).toEqual(
        plural({
          '=0': 'No items',
          one: 'One item',
          two: 'Two items',
          few: 'Few items',
          many: 'Many items',
          other: '{{count}} items',
        })
      );
    });

    it('should transform select/gender', () => {
      const result = icuToIntlayerFormatter(
        '{gender, select, male {He} female {She} other {They}}'
      );

      expect(result).toEqual({
        nodeType: NodeTypes.GENDER,
        gender: {
          male: 'He',
          female: 'She',
          fallback: 'They',
        },
      });
    });

    it('should transform a non-gender select into a select node', () => {
      const result = icuToIntlayerFormatter(
        '{publishType, select, draft {draft} published {published} other {Unknown}}'
      );

      expect(result).toEqual({
        nodeType: NodeTypes.SELECT,
        select: {
          draft: 'draft',
          published: 'published',
          fallback: 'Unknown',
        },
        variable: 'publishType',
      });
    });

    it('should transform nested complex structures', () => {
      const input =
        '{gender, select, male {He has {count, plural, =0 {no cars} other {# cars}}} other {They have {count, plural, =0 {no cars} other {# cars}}}}';
      const result = icuToIntlayerFormatter(input);

      expect<unknown>(result).toEqual({
        nodeType: NodeTypes.GENDER,
        gender: {
          male: [
            'He has ',
            plural({ '=0': 'no cars', other: '{{count}} cars' }),
          ],
          fallback: [
            'They have ',
            plural({ '=0': 'no cars', other: '{{count}} cars' }),
          ],
        },
      });
    });

    it('should transform combined interpolation and pluralization message', () => {
      const input =
        'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.';
      const result = icuToIntlayerFormatter(input);

      expect(result).toEqual([
        'Hello ',
        {
          nodeType: NodeTypes.INSERTION,
          insertion: '{{name}}',
          fields: ['name'],
        },
        ', you have ',
        {
          nodeType: NodeTypes.PLURAL,
          plural: {
            one: '{{count}} unread message',
            other: '{{count}} unread messages',
          },
        },
        '.',
      ]);
    });
  });

  describe('intlayerToICUFormatter', () => {
    it('should transform HTML content', () => {
      const result = intlayerToICUFormatter(
        html('Hello <strong>World</strong>')
      );
      expect(result).toBe('Hello <strong>World</strong>');
    });

    it('should transform interpolation', () => {
      const result = intlayerToICUFormatter(insert('Hello {{name}}'));
      expect(result).toBe('Hello {name}');
    });

    it('should transform enumeration (using default var n)', () => {
      const input = enu({
        '0': 'No items',
        '1': 'One item',
        fallback: '{{n}} items',
      });

      const result = intlayerToICUFormatter(input);
      expect(result).toContain('{n, plural,');
      expect(result).toContain('=0 {No items}');
      expect(result).toContain('=1 {One item}');
      expect(result).toContain('other {# items}');
    });

    it('should transform complex enumeration', () => {
      const input = enu({
        '0': 'No items',
        '1': 'One item',
        '2': 'Two items',
        '<=3': 'Few items',
        '>=4': 'Many items',
        fallback: '{{n}} items',
      });

      const result = intlayerToICUFormatter(input);
      expect(result).toContain('{n, plural,');
      expect(result).toContain('=0 {No items}');
      expect(result).toContain('=1 {One item}');
      expect(result).toContain('=2 {Two items}');
      expect(result).toContain('few {Few items}');
      expect(result).toContain('many {Many items}');
      expect(result).toContain('other {# items}');
    });

    it('should transform gender', () => {
      const input = gender({
        male: 'He',
        female: 'She',
        fallback: 'They',
      });

      const result = intlayerToICUFormatter(input);
      expect(result).toContain('{gender, select,');
      expect(result).toContain('male {He}');
      expect(result).toContain('female {She}');
      expect(result).toContain('other {They}');
    });

    it('should transform select', () => {
      const input = select(
        {
          draft: 'draft',
          published: 'published',
          fallback: 'Unknown',
        },
        'publishType'
      );

      const result = intlayerToICUFormatter(input);
      expect(result).toBe(
        '{publishType, select, draft {draft} published {published} other {Unknown}}'
      );
    });

    it('should default the select variable name when none is declared', () => {
      const input = select({ draft: 'draft', fallback: 'Unknown' });

      const result = intlayerToICUFormatter(input);
      expect(result).toBe('{value, select, draft {draft} other {Unknown}}');
    });

    it('should round-trip a non-gender select', () => {
      const original =
        '{publishType, select, draft {draft} published {published} other {Unknown}}';

      const result = intlayerToICUFormatter(
        icuToIntlayerFormatter(original) as any
      );

      expect(result).toBe(original);
    });

    it('should transform plural (CLDR)', () => {
      const input = plural({
        one: 'One item',
        other: '{{count}} items',
      });
      const result = intlayerToICUFormatter(input);
      expect(result).toBe('{count, plural, one {One item} other {# items}}');
    });

    it('should transform plural with multiple CLDR categories', () => {
      const input = plural({
        one: '{{count}} вакансия',
        few: '{{count}} вакансии',
        many: '{{count}} вакансий',
        other: '{{count}} вакансий',
      });
      const result = intlayerToICUFormatter(input);
      expect(result).toContain('{count, plural,');
      expect(result).toContain('one {# вакансия}');
      expect(result).toContain('few {# вакансии}');
      expect(result).toContain('many {# вакансий}');
      expect(result).toContain('other {# вакансий}');
    });

    it('should handle nested structures', () => {
      const input = gender({
        male: enu({
          '0': 'He has no cars',
          fallback: 'He has many cars',
        }),
        female: enu({
          '0': 'She has no cars',
          fallback: 'She has many cars',
        }),
        fallback: enu({
          '0': 'They have no cars',
          fallback: 'They have many cars',
        }),
      });

      const result = intlayerToICUFormatter(input);
      expect(result).toContain('{gender, select,');
      // The array should be joined - ICU format uses single braces {var}, not double braces {{var}}
      expect(result).toContain(
        'male {{n, plural, =0 {He has no cars} other {He has many cars}}}'
      );
      expect(result).toContain(
        'female {{n, plural, =0 {She has no cars} other {She has many cars}}}'
      );
    });

    it('should transform combined interpolation and pluralization array back to ICU', () => {
      const input = [
        'Hello ',
        insert('{{name}}'),
        ', you have ',
        plural({
          one: '{{count}} unread message',
          other: '{{count}} unread messages',
        }),
        '.',
      ];
      const result = intlayerToICUFormatter(input as any);

      expect(result).toBe(
        'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.'
      );
    });
  });

  describe('ICU Roundtrip', () => {
    it('should maintain consistency after roundtrip transformation', () => {
      const original = {
        ICUExamples: {
          gender: {
            welcome:
              '{gender, select, male {Welcome, sir!} female {Welcome, madam!} other {Welcome!}}',
            invitation:
              '{gender, select, male {He is invited} female {She is invited} other {They are invited}}',
            possession:
              '{gender, select, male {His account} female {Her account} other {Their account}}',
          },
          insert: {
            greeting: 'Hello, {name}!',
            formattedNumber: 'Price: {price, number, currency}',
            formattedDate: 'Today is {date, date, long}',
            formattedTime: 'Current time: {time, time, short}',
            percentage: 'Progress: {progress, number, percent}',
            complex:
              'User {name} has {count, plural, =0 {no} =1 {one} other {#}} {itemType, select, message {message} notification {notification} other {item}}{count, plural, =0 {} =1 {} other {s}}',
          },
          combined: {
            userMessages:
              '{gender, select, male {He has} female {She has} other {They have}} {count, plural, =0 {no messages} =1 {one message} other {# messages}}',
            itemCount:
              'You have {count, plural, =0 {no items} =1 {one item} other {# items}} in your {category, select, cart {cart} wishlist {wishlist} other {list}}',
            notification:
              '{userName} {gender, select, male {shared} female {shared} other {shared}} {itemCount, plural, =0 {nothing} =1 {an item} other {# items}} with you on {date, date, medium}',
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

      const toIntlayer = icuToIntlayerFormatter(original as any);
      const backToICU = intlayerToICUFormatter(toIntlayer as any);

      expect(backToICU).toEqual(original);
    });

    it('should round-trip selectordinal messages', () => {
      const original = {
        ranking:
          '{position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}',
        exactOrdinal:
          '{position, selectordinal, =1 {first!} two {#nd} other {#th}}',
      };

      const toIntlayer = icuToIntlayerFormatter(original as any);
      const backToICU = intlayerToICUFormatter(toIntlayer as any);

      expect(backToICU).toEqual(original);
    });

    it('should round-trip combined interpolation and pluralization message', () => {
      const original =
        'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.';
      const toIntlayer = icuToIntlayerFormatter(original);
      const backToICU = intlayerToICUFormatter(toIntlayer as any);

      expect(backToICU).toBe(original);
    });

    it('should round-trip ICU formatted dictionary content', () => {
      const original = {
        key: 'my-dictionary',
        format: 'icu',
        content: {
          message:
            'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.',
        },
      };

      const toIntlayer = icuToIntlayerFormatter(original as any);
      const backToICU = intlayerToICUFormatter(toIntlayer as any);

      expect(backToICU).toEqual(original);
    });
  });

  describe('Structural Arrays Processing', () => {
    it('should strictly preserve structural arrays of primitive strings', () => {
      const input = { types: ['daily', 'weekly', 'monthly'] };
      const result = intlayerToICUFormatter(input as any);
      expect(result).toEqual({ types: ['daily', 'weekly', 'monthly'] });
    });

    it('should strictly preserve structural arrays of objects', () => {
      const input = { steps: [{ id: 1 }, { id: 2 }] };
      const result = intlayerToICUFormatter(input as any);
      expect(result).toEqual({ steps: [{ id: 1 }, { id: 2 }] });
    });

    it('should keep the items of an array holding variables apart', () => {
      const input = { list: ['First', insert('Hello {{name}}')] };
      const result = intlayerToICUFormatter(input as any);
      expect(result).toEqual({ list: ['First', 'Hello {name}'] });
    });

    it('should store the Markdown source as a string', () => {
      const input = {
        body: { nodeType: 'markdown', markdown: '**Hi** {{name}}' },
      };
      const result = intlayerToICUFormatter(input as any);
      expect(result).toEqual({ body: '**Hi** {name}' });
    });

    it('should preserve arrays of already formatted ICU strings', () => {
      const input = {
        items: ['{count, plural, =0 {none} other {#}}', 'Hello {name}'],
      };
      const result = intlayerToICUFormatter(input as any);
      expect(result).toEqual({
        items: ['{count, plural, =0 {none} other {#}}', 'Hello {name}'],
      });
    });
  });

  describe('lossless round-trip', () => {
    const roundTrip = (message: string) =>
      intlayerToICUFormatter(icuToIntlayerFormatter(message) as any);

    it.each([
      // select on a non-`gender` variable with gender-like keys
      '{g, select, male {He} other {They}}',
      // gender select with an omitted branch
      '{gender, select, male {He} other {They}}',
      // plural without `#` keeps its variable, nested select keeps its own
      '{n, plural, one {{g, select, male {his} other {their}} item} other {items}}',
      // explicit `=1` and CLDR `one` are distinct
      '{n, plural, =1 {one exact} one {one cat} other {# cats}}',
      // exact keys and CLDR categories survive together
      '{count, plural, =0 {none} one {# item} few {# items} many {# items} other {# item}}',
      '{count, plural, =2 {a pair} two {two} other {# things}}',
      // quoted literal braces (each brace is quoted on its own)
      "'{'literal'}' {x}",
      "'{'only'}'",
      // interpolation inside rich-text tags
      '<b>{x}</b>',
    ])('should round-trip %s', (message) => {
      expect(roundTrip(message)).toBe(message);
    });

    it('should re-quote literal braces quoted as a whole', () => {
      const backToIcu = roundTrip("'{literal}' {x}");
      expect(backToIcu).toBe("'{'literal'}' {x}");
      expect(icuToIntlayerFormatter(backToIcu as string)).toEqual(
        insert('{literal} {{x}}')
      );
    });

    it('should keep plain apostrophes literal', () => {
      expect(icuToIntlayerFormatter("It's John's {x}")).toEqual(
        insert("It's John's {{x}}")
      );
    });

    it('should keep a literal apostrophe before a quoted brace', () => {
      expect(intlayerToICUFormatter(insert("'{{x}}"))).toBe("''{x}");
    });

    it('should convert a non-gender-variable select into a select node', () => {
      expect(
        icuToIntlayerFormatter('{g, select, male {He} other {They}}')
      ).toEqual(select({ male: 'He', fallback: 'They' }, 'g'));
    });

    it('reads the # of a select nested in a plural case', () => {
      const message =
        '{count, plural, one {# item} other {{gender, select, male {# items of him} other {# items}}}}';
      const content = icuToIntlayerFormatter(message);

      expect(
        resolveMessageNode(content, { count: 3, gender: 'male' }, 'en')
      ).toBe('3 items of him');
      expect(intlayerToICUFormatter(content)).toBe(message);
    });

    it('keeps the outer variable of a plural nested in a plural case', () => {
      const message =
        '{total, plural, other {{done, plural, other {# of {total}}}}}';

      expect(roundTrip(message)).toBe(message);
    });
  });
});
