import { describe, expect, it } from 'bun:test';
import { convertV9YamlContent } from './convertV9YamlContent';

describe('convertV9YamlContent', () => {
  it('rewrites the block nodes line by line, comments kept', () => {
    const source = `# Home page
key: home
content:
  title:
    nodeType: translation
    translation:
      en: Hi # English
      fr: Salut
  count:
    nodeType: plural
    plural:
      other: Items
    variable: n
  greeting:
    nodeType: insertion
    insertion: "Hi {{name}}"
    fields:
      - name
  footer:
    nodeType: nested
    nested:
      dictionaryKey: footer
      path: links
  $price: "10"
  list:
    - nodeType: translation
      translation:
        en: a
    - plain
`;

    const result = convertV9YamlContent(source)!;

    expect(result.isReformatted).toBe(false);
    expect(result.errors).toEqual([]);
    expect(result.fileContent).toBe(`# Home page
key: home
content:
  title:
    $t:
      en: Hi # English
      fr: Salut
  count:
    $plural:
      other: Items
    $variable: n
  greeting:
    $insert: "Hi {{name}}"
  footer:
    $nest: "footer"
    $path: "links"
  $$price: "10"
  list:
    - $t:
        en: a
    - plain
`);
  });

  it('converts a content rule file as a whole', () => {
    const source = `nav:
  home:
    nodeType: translation
    translation:
      en: Home
`;

    expect(convertV9YamlContent(source)!.fileContent).toBe(`nav:
  home:
    $t:
      en: Home
`);
  });

  it('prints the file again to convert a node written in a flow mapping', () => {
    const result = convertV9YamlContent(`key: home
content:
  title: { nodeType: translation, translation: { en: Hi } }
`)!;

    expect(result.errors).toEqual([]);
    expect(result.isReformatted).toBe(true);
    expect(result.fileContent).toBe(
      'key: home\ncontent:\n  title:\n    $t:\n      en: Hi\n'
    );
  });

  it('ignores a file without v9 node', () => {
    expect(
      convertV9YamlContent(
        'key: home\ncontent:\n  title:\n    $t:\n      en: Hi\n'
      )
    ).toBeUndefined();
  });
  it('keeps a node nested deep in the content in place', () => {
    const result = convertV9YamlContent(
      [
        '# other dictionary',
        'key: other',
        'content:',
        '  a:',
        '    b:',
        '      nodeType: markdown',
        '      markdown: "# Hello" # title',
        '  $price: "1 €"',
      ].join('\n')
    );

    expect(result?.errors).toEqual([]);
    expect(result?.isReformatted).toBe(false);
    expect(result?.fileContent).toBe(
      [
        '# other dictionary',
        'key: other',
        'content:',
        '  a:',
        '    b:',
        '      $md: "# Hello" # title',
        '  $$price: "1 €"',
      ].join('\n')
    );
  });
});
