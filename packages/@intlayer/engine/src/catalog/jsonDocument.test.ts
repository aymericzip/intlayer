import { describe, expect, it } from 'bun:test';
import { editJSONDocument, parseJSONDocument } from './jsonDocument';

describe('parseJSONDocument', () => {
  it('reads JSON, JSONC and JSON5', () => {
    expect(
      parseJSONDocument(`\uFEFF// header
{
  "quoted": "a\\n\\u00e9\\"", /* block */
  'single': 'it\\'s',
  unquoted: [1, -2.5, .5, 0xFF, true, null,],
}`)
    ).toEqual({
      quoted: 'a\né"',
      single: "it's",
      unquoted: [1, -2.5, 0.5, 255, true, null],
    });
  });

  it('reports the position of a syntax error', () => {
    expect(() => parseJSONDocument('{\n  "a": 1\n  "b": 2\n}')).toThrow(
      'Expected `,` or `}` at line 3, column 3'
    );
    expect(() => parseJSONDocument('')).toThrow('Unexpected end of file');
    expect(() => parseJSONDocument('{"a": 1} x')).toThrow('Unexpected `x`');
  });
});

describe('editJSONDocument', () => {
  const source = `{
    // Title of the page
    "title": "Home", // keep me
    "10": "ten",
    "2": "two",
    "tags": ["a", "b"],
    "nested": { "x": 1, "y": 2 }
}`;

  it('keeps an unchanged document as it is', () => {
    expect(editJSONDocument(source, parseJSONDocument(source))).toBe(source);
  });

  it('only rewrites the values that changed', () => {
    const value = parseJSONDocument(source) as Record<string, unknown>;

    expect(
      editJSONDocument(source, {
        ...value,
        title: 'Accueil',
        tags: ['a', 'c'],
      })
    ).toBe(source.replace('"Home"', '"Accueil"').replace('"b"', '"c"'));
  });

  it('adds keys with the indentation of the document', () => {
    const value = parseJSONDocument(source) as Record<string, unknown>;

    expect(
      editJSONDocument(source, {
        ...value,
        nested: { x: 1, y: 2, z: 3 },
        footer: { links: ['a'] },
      })
    ).toBe(
      source.replace(
        '{ "x": 1, "y": 2 }\n',
        `{ "x": 1, "y": 2, "z": 3 },
    "footer": {
        "links": [
            "a"
        ]
    }
`
      )
    );
  });

  it('removes keys with their comma', () => {
    const document = '{\n  "a": 1,\n  "b": 2,\n  "c": 3\n}\n';

    expect(editJSONDocument(document, { a: 1, b: 2 })).toBe(
      '{\n  "a": 1,\n  "b": 2\n}\n'
    );
    expect(editJSONDocument(document, { c: 3 })).toBe('{\n  "c": 3\n}\n');
    expect(editJSONDocument(document, { a: 1 })).toBe('{\n  "a": 1\n}\n');
    expect(editJSONDocument(document, { a: 1, c: 3 })).toBe(
      '{\n  "a": 1,\n  "c": 3\n}\n'
    );
    expect(editJSONDocument(document, { a: 1, d: 4 })).toBe(
      '{\n  "a": 1,\n  "d": 4\n}\n'
    );
    expect(editJSONDocument(document, {})).toBe('{}\n');
  });

  it('keeps trailing commas, line endings and minified documents', () => {
    expect(editJSONDocument('{\n  a: 1,\n}', { a: 1, b: 2 })).toBe(
      '{\n  a: 1,\n  "b": 2,\n}'
    );
    expect(editJSONDocument('{\n  a: 1,\n  b: 2,\n}', { a: 1 })).toBe(
      '{\n  a: 1,\n}'
    );
    expect(editJSONDocument('{\r\n\t"a": 1\r\n}', { a: 1, b: { c: 1 } })).toBe(
      '{\r\n\t"a": 1,\r\n\t"b": {\r\n\t\t"c": 1\r\n\t}\r\n}'
    );
    expect(editJSONDocument('{"a":1}', { a: 1, b: { c: 2 } })).toBe(
      '{"a":1,"b":{"c":2}}'
    );
  });

  it('fills an empty document', () => {
    expect(editJSONDocument('{}\n', { a: { b: 1 } })).toBe(
      '{\n  "a": {\n    "b": 1\n  }\n}\n'
    );
  });

  it('always holds the expected value', () => {
    const values: unknown[] = [
      {},
      { a: 1 },
      { a: { b: [1, 2, { c: 'x' }] }, d: null },
      { d: 'z', a: { b: [1, { c: 'y' }], e: {} } },
      { a: 'text', f: [], g: [[1], [2]] },
    ];

    for (const value of values) {
      for (const nextValue of values) {
        for (const indentation of [0, 2, '\t'] as const) {
          const document = JSON.stringify(value, null, indentation);

          expect(JSON.parse(editJSONDocument(document, nextValue))).toEqual(
            nextValue
          );
        }
      }
    }
  });
});
