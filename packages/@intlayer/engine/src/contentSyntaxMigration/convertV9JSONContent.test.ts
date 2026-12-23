import { describe, expect, it } from 'bun:test';
import { convertV9JSONContent } from './convertV9JSONContent';

/** JSONC source read as data: line comments (not `https://`) removed. */
const parseJSONC = (source: string): unknown =>
  JSON.parse(source.replace(/(^|[\s,{[])\/\/.*$/gm, '$1'));

describe('convertV9JSONContent', () => {
  it('converts every node type of a declaration, comments and entities kept', () => {
    const source = `{
  "$schema": "https://intlayer.org/schema.json",
  // Home page
  "key": "home",
  "content": {
    "title": {
      // Shown in the header
      "nodeType": "translation",
      "translation": {
        "en": "Hi&nbsp;there", // English
        "fr": "Salut"
      }
    },
    "count": { "nodeType": "plural", "plural": { "other": "Items" }, "variable": "n" },
    "greeting": { "nodeType": "insertion", "insertion": "Hi {{name}}", "fields": ["name"] },
    "footer": { "nodeType": "nested", "nested": { "dictionaryKey": "footer", "path": "links" } },
    "$price": "10",
    "list": [{ "nodeType": "translation", "translation": { "en": "a" } }]
  }
}
`;

    const result = convertV9JSONContent(source)!;

    expect(result.isReformatted).toBe(false);
    expect(result.errors).toEqual([]);
    expect(result.fileContent).toContain('// Home page');
    expect(result.fileContent).toContain('// Shown in the header');
    expect(result.fileContent).toContain('"en": "Hi&nbsp;there", // English');
    expect(result.fileContent).not.toContain('nodeType');
    expect(parseJSONC(result.fileContent)).toEqual({
      $schema: 'https://intlayer.org/schema.json',
      key: 'home',
      content: {
        title: { $t: { en: 'Hi&nbsp;there', fr: 'Salut' } },
        count: { $plural: { other: 'Items' }, $variable: 'n' },
        // `fields` is computed: never written
        greeting: { $insert: 'Hi {{name}}' },
        footer: { $nest: 'footer', $path: 'links' },
        $$price: '10',
        list: [{ $t: { en: 'a' } }],
      },
    });
  });

  it('keeps the key order of the declaration', () => {
    const source = `{
  "key": "home",
  "content": {
    "b": { "nodeType": "translation", "translation": { "en": "B" } },
    "a": "A"
  },
  "title": "Home"
}`;

    const result = convertV9JSONContent(source)!;

    expect(Object.keys(parseJSONC(result.fileContent) as object)).toEqual([
      'key',
      'content',
      'title',
    ]);
    expect(
      Object.keys(
        (parseJSONC(result.fileContent) as { content: object }).content
      )
    ).toEqual(['b', 'a']);
  });

  it('keeps the quoting of JSON5 keys', () => {
    const source = `{
  key: "home",
  content: {
    title: { nodeType: "translation", translation: { en: "Hi", }, },
  },
}`;

    const result = convertV9JSONContent(source)!;

    expect(result.fileContent).toContain('$t: { en: "Hi", }');
    expect(result.fileContent).toContain('key: "home"');
  });

  it('converts a content rule file as a whole', () => {
    const source = `{
  "Index": { "title": "Home" },
  "LocaleSwitcher": {
    "label": { "nodeType": "enumeration", "enumeration": { "de": "German", "other": "Unknown" } }
  }
}`;

    const result = convertV9JSONContent(source)!;

    expect(JSON.parse(result.fileContent)).toEqual({
      Index: { title: 'Home' },
      LocaleSwitcher: { label: { $enu: { de: 'German', other: 'Unknown' } } },
    });
  });

  it('leaves the $schema of a declaration as written', () => {
    const source = `{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": { "title": { "nodeType": "translation", "translation": { "en": "Hi" } } }
}`;

    expect(convertV9JSONContent(source)!.fileContent).toContain(
      '"$schema": "https://intlayer.org/schema.json"'
    );
  });

  it('converts the v9 nodes left in a file already partly converted', () => {
    const source = `{
  "key": "home",
  "content": {
    "title": { "$t": { "en": { "nodeType": "markdown", "markdown": "# Hi" } } }
  }
}`;

    expect(
      JSON.parse(convertV9JSONContent(source)!.fileContent).content
    ).toEqual({ title: { $t: { en: { $md: '# Hi' } } } });
  });

  it('reports a node it cannot convert and leaves it as written', () => {
    const source = `{
  "key": "home",
  "content": {
    "title": { "nodeType": "translation", "translation": { "en": "Hi" } },
    "broken": { "nodeType": "notANode", "value": 1 }
  }
}`;

    const result = convertV9JSONContent(source)!;

    expect(result.errors.map(({ path }) => path)).toEqual(['content.broken']);
    expect(JSON.parse(result.fileContent).content.broken).toEqual({
      nodeType: 'notANode',
      value: 1,
    });
  });

  it.each([
    [
      'a file without v9 node',
      '{ "key": "home", "content": { "title": { "$t": { "en": "Hi" } } } }',
    ],
    ['a file that is not data', 'export default { nodeType: "translation" }'],
    [
      'a schema describing nodeType',
      '{ "properties": { "nodeType": { "type": "string" } } }',
    ],
  ])('ignores %s', (_label, source) => {
    expect(convertV9JSONContent(source)).toBeUndefined();
  });
});
