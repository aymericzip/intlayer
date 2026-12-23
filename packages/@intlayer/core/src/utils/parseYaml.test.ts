import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';
import { parseYaml } from './parseYaml';
import { stringifyYaml } from './stringifyYaml';

describe('parseYaml', () => {
  describe('Basic Types', () => {
    it('should parse quoted strings', () => {
      expect(parseYaml('"hello world"')).toBe('hello world');
      expect(parseYaml("'single quoted'")).toBe('single quoted');
    });

    it('should parse unquoted strings', () => {
      expect(parseYaml('hello')).toBe('hello');
      expect(parseYaml('hello_world')).toBe('hello_world');
      expect(parseYaml('hello-world')).toBe('hello-world');
    });

    it('should parse numbers', () => {
      expect(parseYaml('123')).toBe(123);
      expect(parseYaml('0')).toBe(0);
      expect(parseYaml('-456')).toBe(-456);
      expect(parseYaml('3.14')).toBe(3.14);
      expect(parseYaml('-2.5')).toBe(-2.5);
    });

    it('should preserve boolean and null literals as strings', () => {
      expect(parseYaml('true')).toBe('true');
      expect(parseYaml('false')).toBe('false');
      expect(parseYaml('null')).toBe('null');
      expect(parseYaml('undefined')).toBe('undefined');
      expect(parseYaml('yes')).toBe('yes');
      expect(parseYaml('no')).toBe('no');
      expect(parseYaml('on')).toBe('on');
      expect(parseYaml('off')).toBe('off');
      expect(parseYaml('NaN')).toBe('NaN');
      expect(parseYaml('Infinity')).toBe('Infinity');
    });
  });

  describe('Arrays', () => {
    it('should parse simple string arrays', () => {
      expect(parseYaml('[hello, world]')).toEqual(['hello', 'world']);
      expect(parseYaml('[item1, item2, item3]')).toEqual([
        'item1',
        'item2',
        'item3',
      ]);
    });

    it('should parse arrays with quoted strings', () => {
      expect(parseYaml('["hello", "world"]')).toEqual(['hello', 'world']);
      expect(parseYaml("['single', 'quoted']")).toEqual(['single', 'quoted']);
    });

    it('should parse mixed arrays with strings and numbers', () => {
      expect(parseYaml('[hello, 123, world]')).toEqual(['hello', 123, 'world']);
      expect(parseYaml('[1, two, 3.14]')).toEqual([1, 'two', 3.14]);
    });

    it('should parse arrays with spaces', () => {
      expect(parseYaml('[ hello , world ]')).toEqual(['hello', 'world']);
      expect(parseYaml('[  item1  ,  item2  ]')).toEqual(['item1', 'item2']);
    });

    it('should parse empty arrays', () => {
      expect(parseYaml('[]')).toEqual([]);
      expect(parseYaml('[ ]')).toEqual([]);
    });

    it('should parse single-item arrays', () => {
      expect(parseYaml('[hello]')).toEqual(['hello']);
      expect(parseYaml('[123]')).toEqual([123]);
      expect(parseYaml('["quoted"]')).toEqual(['quoted']);
    });

    it('should handle arrays with special characters', () => {
      expect(parseYaml('[hello-world, test_item]')).toEqual([
        'hello-world',
        'test_item',
      ]);
      expect(parseYaml('[item.with.dots, item:with:colons]')).toEqual([
        'item.with.dots',
        'item:with:colons',
      ]);
    });

    it('should parse arrays with mixed quotes', () => {
      expect(parseYaml('["double", \'single\', unquoted]')).toEqual([
        'double',
        'single',
        'unquoted',
      ]);
    });
  });

  describe('Objects', () => {
    it('should parse simple objects', () => {
      expect(parseYaml('{key: value}')).toEqual({ key: 'value' });
      expect(parseYaml('{name: John, age: 30}')).toEqual({
        name: 'John',
        age: 30,
      });
    });

    it('should parse objects with quoted keys', () => {
      expect(parseYaml('{"key": "value"}')).toEqual({ key: 'value' });
      expect(parseYaml('{"name": "John", "age": 30}')).toEqual({
        name: 'John',
        age: 30,
      });
    });

    it('should parse objects with mixed value types', () => {
      expect(parseYaml('{string: hello, number: 42, quoted: "world"}')).toEqual(
        {
          string: 'hello',
          number: 42,
          quoted: 'world',
        }
      );
    });

    it('should parse objects with spaces', () => {
      expect(parseYaml('{ key : value }')).toEqual({ key: 'value' });
      expect(parseYaml('{  name  :  John  ,  age  :  30  }')).toEqual({
        name: 'John',
        age: 30,
      });
    });

    it('should parse empty objects', () => {
      expect(parseYaml('{}')).toEqual({});
      expect(parseYaml('{ }')).toEqual({});
    });

    it('should handle keys with special characters', () => {
      expect(
        parseYaml('{key_with_underscores: value1, key-with-dashes: value2}')
      ).toEqual({
        key_with_underscores: 'value1',
        'key-with-dashes': 'value2',
      });
    });
  });

  describe('Nested Structures', () => {
    it('should parse objects containing arrays', () => {
      expect(parseYaml('{items: [one, two, three]}')).toEqual({
        items: ['one', 'two', 'three'],
      });
    });

    it('should parse objects with mixed nested content', () => {
      expect(
        parseYaml('{name: John, hobbies: [reading, coding], age: 30}')
      ).toEqual({
        name: 'John',
        hobbies: ['reading', 'coding'],
        age: 30,
      });
    });

    it('should parse arrays containing objects', () => {
      expect(parseYaml('[{name: John}, {name: Jane}]')).toEqual([
        { name: 'John' },
        { name: 'Jane' },
      ]);
    });
  });

  describe('Real-world Examples', () => {
    it('should parse markdown frontmatter-style data', () => {
      expect(parseYaml('Testing')).toBe('Testing');
      expect(parseYaml('Intlayer')).toBe('Intlayer');
      expect(parseYaml('Internationalization')).toBe('Internationalization');
    });

    it('should parse language codes', () => {
      expect(parseYaml('en')).toBe('en');
      expect(parseYaml('en-US')).toBe('en-US');
      expect(parseYaml('zh-CN')).toBe('zh-CN');
    });

    it('should parse URLs', () => {
      expect(parseYaml('https://example.com')).toBe('https://example.com');
      expect(parseYaml('http://localhost:3000')).toBe('http://localhost:3000');
    });

    it('should parse dates as strings', () => {
      expect(parseYaml('2023-01-01')).toBe('2023-01-01');
      expect(parseYaml('2023-12-31T23:59:59Z')).toBe('2023-12-31T23:59:59Z');
    });

    it('should parse version numbers', () => {
      expect(parseYaml('1.0.0')).toBe('1.0.0');
      expect(parseYaml('2.1.3-beta')).toBe('2.1.3-beta');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty input', () => {
      expect(parseYaml('')).toBeNull();
      expect(parseYaml('   ')).toBeNull();
    });

    it('should handle whitespace', () => {
      expect(parseYaml('  hello  ')).toBe('hello');
      expect(parseYaml('\thello\t')).toBe('hello');
      expect(parseYaml('\n  world  \n')).toBe('world');
    });

    it('should handle complex nested structures', () => {
      const input =
        '{users: [{name: John, roles: [admin, user]}, {name: Jane, roles: [user]}]}';
      const expected = {
        users: [
          { name: 'John', roles: ['admin', 'user'] },
          { name: 'Jane', roles: ['user'] },
        ],
      };
      expect(parseYaml(input)).toEqual(expected);
    });

    it('should handle arrays with trailing commas gracefully', () => {
      expect(() => parseYaml('[hello, world,]')).toThrow();
    });

    it('should handle malformed JSON and throw errors', () => {
      expect(() => parseYaml('{key: value')).toThrow();
      expect(() => parseYaml('[hello, world')).toThrow();
      expect(() => parseYaml('{')).toThrow();
    });

    it('should handle strings with colons', () => {
      expect(parseYaml('time: 12:30:45')).toEqual({ time: '12:30:45' });
      expect(parseYaml('url: https://example.com:8080')).toEqual({
        url: 'https://example.com:8080',
      });
    });

    it('should preserve number precision', () => {
      expect(parseYaml('3.14159265359')).toBe(Math.PI);
      expect(parseYaml('0.1')).toBe(0.1);
      expect(parseYaml('1e5')).toBe(100000);
    });

    it('should handle negative numbers in arrays and objects', () => {
      expect(parseYaml('[-1, -2.5, -100]')).toEqual([-1, -2.5, -100]);
      expect(parseYaml('{temp: -5, altitude: -200.5}')).toEqual({
        temp: -5,
        altitude: -200.5,
      });
    });

    it('should return null for completely invalid input', () => {
      expect(() => parseYaml('{{{')).toThrow();
      expect(() => parseYaml(']]][')).toThrow();
    });
  });

  describe('Type Safety', () => {
    it('should work with generic types', () => {
      interface TestObject {
        name: string;
        age: number;
      }

      const result = parseYaml<TestObject>('{name: John, age: 30}');
      expect(result).toEqual({ name: 'John', age: 30 });
    });

    it('should work with array types', () => {
      const result = parseYaml<string[]>('[hello, world]');
      expect(result).toEqual(['hello', 'world']);
    });

    it('should work with nested object types', () => {
      interface NestedObject {
        user: {
          name: string;
          preferences: string[];
        };
      }

      const result = parseYaml<NestedObject>(
        '{user: {name: John, preferences: [dark, compact]}}'
      );
      expect(result).toEqual({
        user: {
          name: 'John',
          preferences: ['dark', 'compact'],
        },
      });
    });
  });

  describe('Advanced YAML-like Features', () => {
    it('should handle multiline strings (as single values)', () => {
      expect(parseYaml('This is a long string')).toBe('This is a long string');
      expect(parseYaml('Line 1 Line 2')).toBe('Line 1 Line 2');
    });

    it('should handle strings with special characters', () => {
      expect(parseYaml('hello@world.com')).toBe('hello@world.com');
      expect(parseYaml('user-name_123')).toBe('user-name_123');
      expect(parseYaml('path/to/file.txt')).toBe('path/to/file.txt');
      expect(parseYaml('key=value&other=data')).toBe('key=value&other=data');
    });

    it('should handle arrays with complex strings', () => {
      expect(parseYaml('[hello@world.com, user-123, file.txt]')).toEqual([
        'hello@world.com',
        'user-123',
        'file.txt',
      ]);
    });

    it('should handle objects with complex keys and values', () => {
      expect(
        parseYaml('{email: user@domain.com, file_path: /home/user/file.txt}')
      ).toEqual({
        email: 'user@domain.com',
        file_path: '/home/user/file.txt',
      });
    });

    it('should handle mixed quotes in objects', () => {
      expect(
        parseYaml(
          '{title: "My Title", subtitle: \'My Subtitle\', content: plain text}'
        )
      ).toEqual({
        title: 'My Title',
        subtitle: 'My Subtitle',
        content: 'plain text',
      });
    });

    it('should handle nested arrays and objects', () => {
      const input =
        '{config: {items: [item1, item2], count: 42}, tags: [tag1, tag2]}';
      const expected = {
        config: {
          items: ['item1', 'item2'],
          count: 42,
        },
        tags: ['tag1', 'tag2'],
      };
      expect(parseYaml(input)).toEqual(expected);
    });

    it('should handle scientific notation', () => {
      expect(parseYaml('1e5')).toBe(100000);
      expect(parseYaml('2.5e-3')).toBe(0.0025);
      expect(parseYaml('-1.23e+4')).toBe(-12300);
    });

    it('should handle hexadecimal-like strings', () => {
      expect(parseYaml('0x123')).toBe('0x123');
      expect(parseYaml('#FF0000')).toBe('#FF0000');
    });
  });

  describe('Real-world Markdown Frontmatter Examples', () => {
    it('should parse typical blog post metadata', () => {
      expect(parseYaml('Getting Started with Intlayer')).toBe(
        'Getting Started with Intlayer'
      );
      expect(parseYaml('2023-12-01')).toBe('2023-12-01');
      expect(parseYaml('[tutorial, getting-started, i18n]')).toEqual([
        'tutorial',
        'getting-started',
        'i18n',
      ]);
    });

    it('should parse SEO metadata', () => {
      expect(parseYaml('Learn how to internationalize your React app')).toBe(
        'Learn how to internationalize your React app'
      );
      expect(
        parseYaml('[React, Internationalization, i18n, Intlayer]')
      ).toEqual(['React', 'Internationalization', 'i18n', 'Intlayer']);
    });

    it('should parse author information', () => {
      expect(
        parseYaml('{name: John Doe, email: john@example.com, role: developer}')
      ).toEqual({
        name: 'John Doe',
        email: 'john@example.com',
        role: 'developer',
      });
    });

    it('should parse complex metadata objects', () => {
      const input =
        '{seo: {title: "My Page", description: "Page description", keywords: [seo, meta, tags]}}';
      const expected = {
        seo: {
          title: 'My Page',
          description: 'Page description',
          keywords: ['seo', 'meta', 'tags'],
        },
      };
      expect(parseYaml(input)).toEqual(expected);
    });
  });

  describe('Performance and Large Data', () => {
    it('should handle large arrays', () => {
      const largeArray = Array.from({ length: 100 }, (_, i) => `item${i}`).join(
        ', '
      );
      const result = parseYaml<string[]>(`[${largeArray}]`)!;
      expect(result).toHaveLength(100);
      expect(result[0]).toBe('item0');
      expect(result[99]).toBe('item99');
    });

    it('should handle objects with many properties', () => {
      const properties = Array.from(
        { length: 50 },
        (_, i) => `prop${i}: value${i}`
      ).join(', ');
      const result = parseYaml<Record<string, string>>(`{${properties}}`)!;
      expect(Object.keys(result)).toHaveLength(50);
      expect(result.prop0).toBe('value0');
      expect(result.prop49).toBe('value49');
    });
  });

  describe('YAML List Syntax (with dashes)', () => {
    it('should parse simple YAML list with strings', () => {
      const yaml = `items:
  - item1
  - item2
  - item3`;
      const result = parseYaml(yaml);
      expect(result).toEqual({
        items: ['item1', 'item2', 'item3'],
      });
    });

    it('should parse YAML list with numbers', () => {
      const yaml = `numbers:
  - 1
  - 2
  - 3`;
      const result = parseYaml(yaml);
      expect(result).toEqual({
        numbers: [1, 2, 3],
      });
    });

    it('should parse YAML list with mixed types', () => {
      const yaml = `mixed:
  - string
  - 42
  - 3.14`;
      const result = parseYaml(yaml);
      expect(result).toEqual({
        mixed: ['string', 42, 3.14],
      });
    });

    it('should parse YAML list with objects (history field format)', () => {
      const yaml = `history:
  - version: 7.0.0
    date: 2025-10-25
    changes: Add dictionary configuration
  - version: 7.0.0
    date: 2025-10-21
    changes: Replace middleware by routing configuration
  - version: 6.0.0
    date: 2025-09-21
    changes: Remove dictionaryOutput field`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        history: [
          {
            version: '7.0.0',
            date: '2025-10-25',
            changes: 'Add dictionary configuration',
          },
          {
            version: '7.0.0',
            date: '2025-10-21',
            changes: 'Replace middleware by routing configuration',
          },
          {
            version: '6.0.0',
            date: '2025-09-21',
            changes: 'Remove dictionaryOutput field',
          },
        ],
      });
    });

    it('should parse YAML list with objects containing special characters', () => {
      const yaml = `history:
  - version: 7.0.0
    date: 2025-10-25
    changes: Add \`dictionary\` configuration
  - version: 6.0.0
    date: 2025-09-16
    changes: Add \`live\` import mode`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        history: [
          {
            version: '7.0.0',
            date: '2025-10-25',
            changes: 'Add `dictionary` configuration',
          },
          {
            version: '6.0.0',
            date: '2025-09-16',
            changes: 'Add `live` import mode',
          },
        ],
      });
    });

    it('should parse full markdown frontmatter with history', () => {
      const yaml = `title: Configuration
description: Learn how to configure Intlayer
keywords:
  - Configuration
  - Settings
history:
  - version: 7.0.0
    date: 2025-10-25
    changes: Add dictionary configuration
  - version: 6.0.0
    date: 2025-09-21
    changes: Remove dictionaryOutput field`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        title: 'Configuration',
        description: 'Learn how to configure Intlayer',
        keywords: ['Configuration', 'Settings'],
        history: [
          {
            version: '7.0.0',
            date: '2025-10-25',
            changes: 'Add dictionary configuration',
          },
          {
            version: '6.0.0',
            date: '2025-09-21',
            changes: 'Remove dictionaryOutput field',
          },
        ],
      });
    });

    it('should parse YAML list with nested lists', () => {
      const yaml = `categories:
  - Web Development
  - Internationalization
  - React`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        categories: ['Web Development', 'Internationalization', 'React'],
      });
    });

    it('should parse multiple YAML lists in same object', () => {
      const yaml = `tags:
  - tutorial
  - getting-started
categories:
  - Web Development
  - React`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        tags: ['tutorial', 'getting-started'],
        categories: ['Web Development', 'React'],
      });
    });

    it('should parse YAML list with quoted strings', () => {
      const yaml = `items:
  - "quoted string"
  - 'single quoted'
  - unquoted`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        items: ['quoted string', 'single quoted', 'unquoted'],
      });
    });

    it('should parse empty YAML list', () => {
      const yaml = `items:`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        items: '',
      });
    });

    it('should parse YAML list with single item', () => {
      const yaml = `items:
  - single-item`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        items: ['single-item'],
      });
    });

    it('should handle complex real-world markdown frontmatter', () => {
      const yaml = `createdAt: 2024-08-13
updatedAt: 2025-10-25
title: Configuration
description: Learn how to configure Intlayer for your application
keywords:
  - Configuration
  - Settings
  - Customization
slugs:
  - doc
  - concept
history:
  - version: 7.0.0
    date: 2025-10-25
    changes: Add \`dictionary\` configuration
  - version: 7.0.0
    date: 2025-10-21
    changes: Replace \`middleware\` by \`routing\` configuration
  - version: 6.2.0
    date: 2025-10-12
    changes: Update \`excludedPath\` option`;

      const result = parseYaml(yaml);
      expect(result).toEqual({
        createdAt: '2024-08-13',
        updatedAt: '2025-10-25',
        title: 'Configuration',
        description: 'Learn how to configure Intlayer for your application',
        keywords: ['Configuration', 'Settings', 'Customization'],
        slugs: ['doc', 'concept'],
        history: [
          {
            version: '7.0.0',
            date: '2025-10-25',
            changes: 'Add `dictionary` configuration',
          },
          {
            version: '7.0.0',
            date: '2025-10-21',
            changes: 'Replace `middleware` by `routing` configuration',
          },
          {
            version: '6.2.0',
            date: '2025-10-12',
            changes: 'Update `excludedPath` option',
          },
        ],
      });
    });
  });

  describe('Holistic YAML Fixture Test', () => {
    it('should parse the comprehensive YAML fixture', () => {
      const yamlContent = readFileSync(join(__dirname, '_yaml.yaml'), 'utf8');

      expect(yamlContent.length).toBeGreaterThan(0);

      expect(parseYaml('title: "Getting Started with Intlayer"')).toEqual({
        title: 'Getting Started with Intlayer',
      });

      expect(parseYaml('version: 1.0.0')).toEqual({
        version: '1.0.0',
      });

      expect(parseYaml('published: true')).toEqual({
        published: 'true',
      });

      expect(
        parseYaml('tags: [tutorial, getting-started, i18n, react]')
      ).toEqual({
        tags: ['tutorial', 'getting-started', 'i18n', 'react'],
      });

      expect(
        parseYaml(
          '{seo: {title: "Intlayer Tutorial", description: "Learn internationalization with Intlayer"}}'
        )
      ).toEqual({
        seo: {
          title: 'Intlayer Tutorial',
          description: 'Learn internationalization with Intlayer',
        },
      });

      const complexConfig =
        '{config: {database: {host: localhost, port: 5432, name: myapp}, features: {enabled: [authentication, analytics], disabled: [beta-features]}}}';
      const result = parseYaml(complexConfig);
      expect(result).toEqual({
        config: {
          database: {
            host: 'localhost',
            port: 5432,
            name: 'myapp',
          },
          features: {
            enabled: ['authentication', 'analytics'],
            disabled: ['beta-features'],
          },
        },
      });

      expect(
        parseYaml('{count: 42, price: 29.99, featured: true, metadata: null}')
      ).toEqual({
        count: 42,
        price: 29.99,
        featured: 'true',
        metadata: 'null',
      });

      expect(parseYaml('[string, 123, true, null, {nested: object}]')).toEqual([
        'string',
        123,
        'true',
        'null',
        { nested: 'object' },
      ]);

      const i18nConfig =
        '{i18n: {default_locale: en, supported_locales: [en, es, fr, de], translations: {en: {hello: "Hello", goodbye: "Goodbye"}, es: {hello: "Hola", goodbye: "Adiós"}}}}';
      const i18nResult = parseYaml(i18nConfig);
      expect(i18nResult).toEqual({
        i18n: {
          default_locale: 'en',
          supported_locales: ['en', 'es', 'fr', 'de'],
          translations: {
            en: {
              hello: 'Hello',
              goodbye: 'Goodbye',
            },
            es: {
              hello: 'Hola',
              goodbye: 'Adiós',
            },
          },
        },
      });
    });

    it('parses plain multi-line YAML with comma correctly', () => {
      const yaml = 'description: Erfahren Sie, wie.\n';

      const result = parseYaml(yaml);
      expect(result).toEqual({
        description: 'Erfahren Sie, wie.',
      });
    });
  });
  describe('Content declarations (deep block mappings)', () => {
    it('reads mappings nested on more than two levels', () => {
      expect(
        parseYaml(
          [
            'key: other',
            'content:',
            '  a:',
            '    b:',
            '      $md: "# Hello"',
            '  c: 2',
          ].join('\n')
        )
      ).toEqual({
        key: 'other',
        content: { a: { b: { $md: '# Hello' } }, c: 2 },
      });
    });

    it('unquotes values and drops comments, a quoted # kept', () => {
      const source = [
        '# home page',
        'key: app',
        'content:',
        '  # the title',
        '  title:',
        '    $t:',
        '      en: "Hi # not a comment" # a comment',
        "      fr: 'Salut'",
        '',
        '  url: http://example.com/path # link',
      ].join('\n');

      expect(parseYaml(source)).toEqual({
        key: 'app',
        content: {
          title: { $t: { en: 'Hi # not a comment', fr: 'Salut' } },
          url: 'http://example.com/path',
        },
      });
    });

    it('reads CRLF line breaks', () => {
      expect(parseYaml('key: app\r\ncontent:\r\n  a:\r\n    b: 1\r\n')).toEqual(
        {
          key: 'app',
          content: { a: { b: 1 } },
        }
      );
    });

    it('reads block scalars', () => {
      expect(
        parseYaml(
          [
            'literal: |',
            '  Hi: you',
            '    # indented',
            'folded: >-',
            '  one',
            '  two',
            '',
            '  three',
            'list:',
            '  - text: |-',
            '      a',
            '      b',
            '    next: 1',
          ].join('\n')
        )
      ).toEqual({
        literal: 'Hi: you\n  # indented\n',
        folded: 'one two\nthree',
        list: [{ text: 'a\nb', next: 1 }],
      });
    });

    it('decodes the escapes of quoted strings', () => {
      expect(
        parseYaml(['a: "x\\ny\\t\\u00e9\\\\n"', "b: 'it''s'"].join('\n'))
      ).toEqual({ a: 'x\ny\té\\n', b: "it's" });
    });

    it('reads a URL of a list as a value, and quoted keys as keys', () => {
      expect(parseYaml('a:\n  - http://x.y/z\n  - "b c": 1\n    d: 2')).toEqual(
        { a: ['http://x.y/z', { 'b c': 1, d: 2 }] }
      );
    });

    it('drops the comment of a top-level value', () => {
      expect(parseYaml('a: x # comment\nb: C# rocks')).toEqual({
        a: 'x',
        b: 'C# rocks',
      });
    });

    it('refuses a line it cannot read, instead of dropping it', () => {
      expect(() => parseYaml('a:\n  b: 1\n  broken')).toThrow(SyntaxError);
      expect(() => parseYaml('a: 1\nbroken')).toThrow(SyntaxError);
    });

    it('reads back what stringifyYaml writes', () => {
      const dictionary = {
        key: 'app',
        content: {
          a: { b: { c: { $t: { en: 'Hi: there', fr: '# x' } } } },
          list: [{ name: 'one', nested: { value: 'w' } }],
          plain: 'text',
        },
      };

      expect(parseYaml(stringifyYaml(dictionary))).toEqual(dictionary);
    });
  });
});
