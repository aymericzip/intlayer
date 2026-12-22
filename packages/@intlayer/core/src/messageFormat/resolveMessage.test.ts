import { describe, expect, it } from 'bun:test';
import { enu, gender, insert, plural } from '../transpiler';
import { getIntlayerNodePrototype } from '../utils/intlayerNodePrototype';
import { i18nextToIntlayerFormatter } from './i18next';
import { icuToIntlayerFormatter } from './ICU';
import {
  createMessageResolver,
  interpolateMessage,
  type MessageArgumentFormatters,
  parseTaggedMessage,
  restoreTagMarkup,
  shieldTagMarkup,
  resolveMessage,
  resolveMessageNode,
  resolveMessageNodeToString,
} from './resolveMessage';

describe('interpolateMessage', () => {
  it('never reads the placeholders held by a value', () => {
    const values = { name: '{secret} {{secret}}', secret: 'hidden' };

    expect(interpolateMessage('Hello {{name}}', values)).toBe(
      'Hello {secret} {{secret}}'
    );
    expect(interpolateMessage('Hello {name}', values)).toBe(
      'Hello {secret} {{secret}}'
    );
  });

  it('stays linear on unclosed placeholders followed by many spaces', () => {
    const spaces = ' '.repeat(3000);
    const startTime = performance.now();

    interpolateMessage('Hello {{name}}', { name: `{a,b,${spaces}` });
    interpolateMessage(`{{${spaces}`);
    interpolateMessage(`{{a,b,${spaces}`);

    expect(performance.now() - startTime).toBeLessThan(500);
  });

  it('should interpolate double-brace insertions', () => {
    expect(interpolateMessage('Hello {{name}}!', { name: 'John' })).toBe(
      'Hello John!'
    );
  });

  it('should tolerate whitespace inside braces', () => {
    expect(interpolateMessage('Hello {{ name }}!', { name: 'John' })).toBe(
      'Hello John!'
    );
  });

  it('should resolve dotted paths', () => {
    expect(
      interpolateMessage('Hello {{user.name}}!', { user: { name: 'John' } })
    ).toBe('Hello John!');
  });

  it('should interpolate single-brace ICU arguments', () => {
    expect(interpolateMessage('Hello {name}!', { name: 'John' })).toBe(
      'Hello John!'
    );
  });

  it('should keep unresolved placeholders untouched', () => {
    expect(interpolateMessage('Hello {{name}}!', {})).toBe('Hello {{name}}!');
    expect(interpolateMessage('Hello {name}!', {})).toBe('Hello {name}!');
  });

  it('should format i18next-style double-brace arguments', () => {
    expect(
      interpolateMessage('{{ratio, number, percent}}', { ratio: 0.5 }, 'en')
    ).toBe('50%');
    expect(
      interpolateMessage('Total {{price, number}}', { price: 1234.5 }, 'en')
    ).toBe('Total 1,234.5');
  });

  it('should format ICU number arguments', () => {
    expect(
      interpolateMessage('Total: {value, number}', { value: 1234.5 }, 'en')
    ).toBe('Total: 1,234.5');
  });

  it('should format ICU percent style', () => {
    expect(
      interpolateMessage('Rate: {value, number, percent}', { value: 0.5 }, 'en')
    ).toBe('Rate: 50%');
  });
});

describe('resolveMessageNode', () => {
  it('should resolve insertion nodes', () => {
    expect(
      resolveMessageNode(insert('Hi {{name}}'), { name: 'Ana' }, 'en')
    ).toBe('Hi Ana');
  });

  it('should resolve plural nodes with CLDR categories', () => {
    const node = plural({
      one: '{{count}} item',
      other: '{{count}} items',
    });
    expect(resolveMessageNode(node, { count: 1 }, 'en')).toBe('1 item');
    expect(resolveMessageNode(node, { count: 4 }, 'en')).toBe('4 items');
  });

  it('should resolve enumeration nodes with numeric selector', () => {
    const node = enu({
      '0': 'none',
      '1': 'one item',
      fallback: '{{count}} items',
    });
    expect(resolveMessageNode(node, { count: 0 }, 'en')).toBe('none');
    expect(resolveMessageNode(node, { count: 5 }, 'en')).toBe('5 items');
  });

  it('should resolve gender nodes', () => {
    const node = gender({
      male: 'He',
      female: 'She',
      fallback: 'They',
    });
    expect(resolveMessageNode(node, { gender: 'female' }, 'en')).toBe('She');
    expect(resolveMessageNode(node, {}, 'en')).toBe('They');
  });

  it('should invoke interpreter-produced function nodes', () => {
    const functionNode = (values: Record<string, unknown>) =>
      `Hello ${values.name}`;
    expect(resolveMessageNode(functionNode, { name: 'John' }, 'en')).toBe(
      'Hello John'
    );
  });
});

describe('resolveMessage', () => {
  it('should resolve ICU plural messages', () => {
    expect(
      resolveMessage(
        '{count, plural, one {# item} other {# items}}',
        { count: 3 },
        'en',
        'icu'
      )
    ).toBe('3 items');
  });

  it('should resolve ICU message with combined interpolation and pluralization', () => {
    const message =
      'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.';

    expect(
      resolveMessage(message, { name: 'Aymeric', count: 3 }, 'en', 'icu')
    ).toBe('Hello Aymeric, you have 3 unread messages.');

    expect(
      resolveMessage(message, { name: 'Aymeric', count: 1 }, 'en', 'icu')
    ).toBe('Hello Aymeric, you have 1 unread message.');
  });

  it('should resolve a gender-like select on its own variable', () => {
    const message = '{g, select, male {He} other {They}}';
    expect(resolveMessage(message, { g: 'male' }, 'en', 'icu')).toBe('He');
    expect(resolveMessage(message, { g: 'x' }, 'en', 'icu')).toBe('They');
  });

  it('should resolve a plural on a non-default variable', () => {
    const message = '{n, plural, one {an item} other {items}}';
    expect(resolveMessage(message, { n: 1 }, 'en', 'icu')).toBe('an item');
    expect(resolveMessage(message, { n: 3 }, 'en', 'icu')).toBe('items');
  });

  it('should check `=N` before the CLDR category', () => {
    const message = '{n, plural, =1 {one exact} one {one cat} other {# cats}}';
    expect(resolveMessage(message, { n: 1 }, 'en', 'icu')).toBe('one exact');
    expect(resolveMessage(message, { n: 2 }, 'en', 'icu')).toBe('2 cats');
    // Russian `one` also covers 21
    expect(
      resolveMessage(
        '{n, plural, =1 {exact} one {# one} other {# other}}',
        { n: 21 },
        'ru',
        'icu'
      )
    ).toBe('21 one');
  });

  it('should resolve ICU plural with exact matches', () => {
    expect(
      resolveMessage(
        '{count, plural, =0 {no items} one {# item} other {# items}}',
        { count: 0 },
        'en',
        'icu'
      )
    ).toBe('no items');
  });

  it('should resolve ICU selectordinal messages', () => {
    const message =
      '{position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}';
    expect(resolveMessage(message, { position: 1 }, 'en', 'icu')).toBe('1st');
    expect(resolveMessage(message, { position: 2 }, 'en', 'icu')).toBe('2nd');
    expect(resolveMessage(message, { position: 3 }, 'en', 'icu')).toBe('3rd');
    expect(resolveMessage(message, { position: 4 }, 'en', 'icu')).toBe('4th');
    expect(resolveMessage(message, { position: 11 }, 'en', 'icu')).toBe('11th');
    expect(resolveMessage(message, { position: 21 }, 'en', 'icu')).toBe('21st');
  });

  it('should resolve ICU selectordinal exact matches first', () => {
    const message =
      '{position, selectordinal, =1 {first!} two {#nd} other {#th}}';
    expect(resolveMessage(message, { position: 1 }, 'en', 'icu')).toBe(
      'first!'
    );
    expect(resolveMessage(message, { position: 2 }, 'en', 'icu')).toBe('2nd');
  });

  it('should resolve ICU select messages', () => {
    expect(
      resolveMessage(
        '{gender, select, male {He} female {She} other {They}}',
        { gender: 'male' },
        'en',
        'icu'
      )
    ).toBe('He');
  });

  it('should resolve i18next interpolation', () => {
    expect(
      resolveMessage('Hello {{name}}!', { name: 'John' }, 'en', 'i18next')
    ).toBe('Hello John!');
  });

  it('should print single braces as text in i18next messages', () => {
    const values = { count: 2, name: 'John', price: 3 };

    for (const message of [
      '{count, plural, one {# item} other {# items}}',
      'Hello {name}',
      'Price: {price, number}',
    ]) {
      expect(resolveMessage(message, values, 'en', 'i18next')).toBe(message);
    }
    expect(
      resolveMessage('{name}: {{count}} items', values, 'en', 'i18next')
    ).toBe('{name}: 2 items');
  });

  it('should resolve spaced and unescaped i18next interpolation', () => {
    const values = { name: '&lt;b&gt;', '-name': '<b>' };

    expect(resolveMessage('{{ name }}', values, 'en', 'i18next')).toBe(
      '&lt;b&gt;'
    );
    expect(resolveMessage('{{- name}}', values, 'en', 'i18next')).toBe('<b>');
  });

  it('should resolve vue-i18n named interpolation', () => {
    expect(
      resolveMessage('Hello {name}!', { name: 'John' }, 'en', 'vue-i18n')
    ).toBe('Hello John!');
  });

  it('should resolve vue-i18n pipe plurals', () => {
    expect(resolveMessage('car | cars', { count: 1 }, 'en', 'vue-i18n')).toBe(
      'car'
    );
    expect(resolveMessage('car | cars', { count: 2 }, 'en', 'vue-i18n')).toBe(
      'cars'
    );
  });

  it('should return plain strings unchanged when no syntax matches', () => {
    expect(resolveMessage('Just text', {}, 'en', 'icu')).toBe('Just text');
  });
});

describe('ICU plurals with an exact count', () => {
  const clicks = icuToIntlayerFormatter(
    '{count, plural, =0 {No clicks} one {# клик} few {# клика} many {# кликов} other {# клика}}'
  );
  const arabicClicks = icuToIntlayerFormatter(
    '{count, plural, =0 {لا نقرات} one {نقرة واحدة} two {نقرتان} few {# نقرات} many {# نقرة} other {# نقرة}}'
  );

  it.each([
    [0, 'No clicks'],
    [1, '1 клик'],
    [3, '3 клика'],
    [5, '5 кликов'],
    [21, '21 клик'],
    [22, '22 клика'],
  ])('picks the Russian form of %i by its CLDR category', (count, expected) => {
    expect(resolveMessageNodeToString(clicks, { count }, 'ru')).toBe(expected);
  });

  it.each([
    [0, 'لا نقرات'],
    [1, 'نقرة واحدة'],
    [2, 'نقرتان'],
    [5, '5 نقرات'],
    [11, '11 نقرة'],
    [100, '100 نقرة'],
  ])('picks the Arabic form of %i by its CLDR category', (count, expected) => {
    expect(resolveMessageNodeToString(arabicClicks, { count }, 'ar')).toBe(
      expected
    );
  });
});

describe('resolveMessageNodeToString', () => {
  it('interpolates a framework node standing for a string', () => {
    const frameworkNode = Object.setPrototypeOf(
      { value: 'Clicked {{count}} times' },
      getIntlayerNodePrototype('Clicked {{count}} times')
    );
    const enumerationResult = () => frameworkNode;

    expect(resolveMessageNodeToString(enumerationResult, { count: 3 })).toBe(
      'Clicked 3 times'
    );
  });

  it('should interpolate plain strings without a parser', () => {
    expect(
      resolveMessageNodeToString('Hello {{name}} / {name}', { name: 'John' })
    ).toBe('Hello John / John');
  });

  it('should invoke interpreter callables with the values', () => {
    const insertion = (values: { name: string }) => `Hello ${values.name}`;

    expect(resolveMessageNodeToString(insertion, { name: 'John' })).toBe(
      'Hello John'
    );
  });

  it('should resolve build-converted nodes', () => {
    expect(
      resolveMessageNodeToString(
        plural({ one: '{{count}} item', other: '{{count}} items' }),
        { count: 2 },
        'en'
      )
    ).toBe('2 items');
  });

  it('should coerce non-string results', () => {
    expect(resolveMessageNodeToString(42)).toBe('42');
    expect(resolveMessageNodeToString(undefined)).toBe('');
  });

  it('should resolve transformed ICU composite node array to string', () => {
    const message = icuToIntlayerFormatter(
      'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.'
    );

    expect(
      resolveMessageNodeToString(message, { name: 'Aymeric', count: 3 }, 'en')
    ).toBe('Hello Aymeric, you have 3 unread messages.');
    expect(
      resolveMessageNodeToString(message, { name: 'Aymeric', count: 1 }, 'en')
    ).toBe('Hello Aymeric, you have 1 unread message.');
  });
});

describe('createMessageResolver', () => {
  it('should resolve strings through the bound converter', () => {
    const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);

    expect(
      resolveIcuMessage(
        '{count, plural, one {# item} other {# items}}',
        { count: 3 },
        'en'
      )
    ).toBe('3 items');
  });

  it('should resolve combined ICU interpolation and pluralization through bound converter', () => {
    const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);
    const message =
      'Hello {name}, you have {count, plural, one {# unread message} other {# unread messages}}.';

    expect(
      resolveIcuMessage(message, { name: 'Aymeric', count: 3 }, 'en')
    ).toBe('Hello Aymeric, you have 3 unread messages.');
    expect(
      resolveIcuMessage(message, { name: 'Aymeric', count: 1 }, 'en')
    ).toBe('Hello Aymeric, you have 1 unread message.');
  });

  it('should match resolveMessage for the same dialect', () => {
    const resolveI18nextMessage = createMessageResolver(
      i18nextToIntlayerFormatter
    );
    const message = 'Hello {{name}}, you have {{count}} messages';
    const values = { name: 'John', count: 2 };

    expect(resolveI18nextMessage(message, values, 'en')).toBe(
      resolveMessage(message, values, 'en', 'i18next')
    );
  });

  it('should pass already-converted nodes straight to the resolver', () => {
    const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);

    expect(
      resolveIcuMessage(insert('Hello {{name}}'), { name: 'John' }, 'en')
    ).toBe('Hello John');
  });

  it('should default values and locale', () => {
    const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);

    expect(resolveIcuMessage('Just text')).toBe('Just text');
  });
});

describe('parseTaggedMessage', () => {
  it('should tokenize tags with text around them', () => {
    expect(parseTaggedMessage('Visit <link>the docs</link> now')).toEqual([
      'Visit ',
      { tag: 'link', children: ['the docs'] },
      ' now',
    ]);
  });

  it('should tokenize numbered tags', () => {
    expect(parseTaggedMessage('hello <1>world</1>')).toEqual([
      'hello ',
      { tag: '1', children: ['world'] },
    ]);
  });

  it('should tokenize self-closing tags', () => {
    expect(parseTaggedMessage('line<br/>break')).toEqual([
      'line',
      { tag: 'br', children: [] },
      'break',
    ]);
  });

  it('should tokenize nested tags', () => {
    expect(parseTaggedMessage('<b>bold <i>italic</i></b>')).toEqual([
      { tag: 'b', children: ['bold ', { tag: 'i', children: ['italic'] }] },
    ]);
  });

  it('should nest tags of the same name', () => {
    expect(parseTaggedMessage('Hello <1>dear <1>John</1></1>!')).toEqual([
      'Hello ',
      { tag: '1', children: ['dear ', { tag: '1', children: ['John'] }] },
      '!',
    ]);
  });

  it('should drop attributes and accept self-closing tags with them', () => {
    expect(parseTaggedMessage('<a href="/x">go</a><br class="y"/>')).toEqual([
      { tag: 'a', children: ['go'] },
      { tag: 'br', children: [] },
    ]);
  });

  it('should keep unclosed and unmatched tags as text', () => {
    expect(parseTaggedMessage('a <b>c')).toEqual(['a <b>c']);
    expect(parseTaggedMessage('a </b> c')).toEqual(['a </b> c']);
    expect(parseTaggedMessage('<b>x <i>y</b> z')).toEqual([
      { tag: 'b', children: ['x <i>y'] },
      ' z',
    ]);
    expect(parseTaggedMessage('1 < 2 > 0')).toEqual(['1 < 2 > 0']);
  });

  it('should return a single text token for plain messages', () => {
    expect(parseTaggedMessage('plain text')).toEqual(['plain text']);
  });
});

describe('custom argument formatters', () => {
  const formatters: MessageArgumentFormatters = {
    currency: (value, { locale, style }) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: style ?? 'USD',
      }).format(Number(value)),
    upper: (value) => String(value).toUpperCase(),
  };

  it('formats an unknown argument type with the matching formatter', () => {
    expect(
      interpolateMessage(
        'Total: {price, currency, EUR}',
        { price: 12 },
        'en',
        formatters
      )
    ).toBe('Total: €12.00');
  });

  it('passes no style when the argument has none', () => {
    expect(
      interpolateMessage('Hi {name, upper}', { name: 'ada' }, 'en', formatters)
    ).toBe('Hi ADA');
  });

  it('never lets a custom formatter override a built-in type', () => {
    expect(
      interpolateMessage('{value, number}', { value: 1000 }, 'en', {
        number: () => 'overridden',
      })
    ).toBe('1,000');
  });

  it('falls back to the raw value when no formatter matches', () => {
    expect(
      interpolateMessage('{name, unknown}', { name: 'ada' }, 'en', formatters)
    ).toBe('ada');
  });

  it('reaches formatted arguments nested in converted ICU nodes', () => {
    const node = icuToIntlayerFormatter(
      '{count, plural, one {# item for {price, currency, EUR}} other {# items for {price, currency, EUR}}}'
    );

    expect(
      resolveMessageNodeToString(node, { count: 2, price: 5 }, 'en', formatters)
    ).toBe('2 items for €5.00');
  });

  it('is forwarded by createMessageResolver', () => {
    const resolveIcu = createMessageResolver(icuToIntlayerFormatter);

    expect(
      resolveIcu('Hi {name, upper}', { name: 'ada' }, 'en', formatters)
    ).toBe('Hi ADA');
  });
});

describe('shieldTagMarkup', () => {
  it('keeps interpolated markup out of the tag tree', () => {
    const name = shieldTagMarkup('<b>x</b> & <0>y</0>');
    const message = interpolateMessage('Hi {{name}}, <link>docs</link>', {
      name,
    });

    expect(parseTaggedMessage(message)).toEqual([
      'Hi <b>x</b> & <0>y</0>, ',
      { tag: 'link', children: ['docs'] },
    ]);
  });

  it('shields plain objects and arrays deeply, nothing else', () => {
    const date = new Date(0);
    const element = { $$typeof: Symbol.for('react.element'), props: {} };

    expect(
      shieldTagMarkup({ user: { name: '<i>' }, list: ['>'], count: 2 })
    ).toEqual({ user: { name: '\uE000i\uE001' }, list: ['\uE001'], count: 2 });
    expect(shieldTagMarkup(date)).toBe(date);
    expect(shieldTagMarkup(element)).toBe(element);
  });

  it('round-trips through restoreTagMarkup', () => {
    expect(restoreTagMarkup(shieldTagMarkup('a <b> c'))).toBe('a <b> c');
  });
});
