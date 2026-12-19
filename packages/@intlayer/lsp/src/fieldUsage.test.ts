import { describe, expect, it } from 'bun:test';
import {
  ALL_FIELDS_USED,
  analyzeCompilerTextFieldUsages,
  analyzeFileFieldUsages,
  collectContentFieldSpans,
  findDynamicAccessParent,
  findUnreadContentFields,
  UNTRACKED_FIELDS,
} from './fieldUsage';
import { collectMessageUsages } from './usageAnalyzer';

describe('findDynamicAccessParent', () => {
  it('finds the parent read with a runtime key', () => {
    expect(findDynamicAccessParent('errors.noActiveTab', ['errors'])).toBe(
      'errors'
    );
  });

  it('covers every field for a runtime key on the content root', () => {
    expect(findDynamicAccessParent('title', [''])).toBe('');
  });

  it('prefers the closest parent', () => {
    expect(findDynamicAccessParent('a.b.c', ['', 'a', 'a.b'])).toBe('a.b');
  });

  it('ignores the field itself and same-prefix siblings', () => {
    expect(findDynamicAccessParent('errors', ['errors'])).toBeNull();
    expect(findDynamicAccessParent('errorsList.item', ['errors'])).toBeNull();
  });
});

const analyze = (text: string, dictionaryKey = 'home') =>
  analyzeFileFieldUsages(text, dictionaryKey, collectMessageUsages(text), []);

describe('analyzeFileFieldUsages', () => {
  it('records the fields read, parents included', () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const content = useIntlayer('home');",
      'const title = content.hero.title;',
    ].join('\n');

    const usage = analyze(text);

    expect([...usage!.keysUsed]).toEqual(['hero', 'hero.title']);
    expect(usage!.keyLocations.get('hero.title')).toEqual([
      { start: text.indexOf('title;'), end: text.indexOf('title;') + 5 },
    ]);
  });

  it('marks every field used when the content variable escapes', () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const content = useIntlayer('home');",
      'render(content);',
    ].join('\n');

    expect(analyze(text)!.keysUsed.has(ALL_FIELDS_USED)).toBe(true);
  });

  it('marks fields untracked when the result has no binding', () => {
    const text = [
      "import { getIntlayer } from 'intlayer';",
      "export default getIntlayer('home') as Section;",
    ].join('\n');

    expect(analyze(text)!.keysUsed.has(UNTRACKED_FIELDS)).toBe(true);
  });

  it('returns null when the file does not read the dictionary', () => {
    expect(analyze("const content = useIntlayer('other');")).toBeNull();
  });
});

describe('analyzeCompilerTextFieldUsages', () => {
  it('records each field found in the component text', () => {
    const usage = analyzeCompilerTextFieldUsages([
      { dottedKey: 'hero.title', start: 10, end: 15 },
    ]);

    expect([...usage!.keysUsed]).toEqual(['hero', 'hero.title']);
    expect(usage!.firstUsage).toEqual({ start: 10, end: 15 });
    expect(analyzeCompilerTextFieldUsages([])).toBeNull();
  });
});

describe('collectContentFieldSpans', () => {
  it('lists nested fields of a content declaration as dotted keys', () => {
    const text = [
      "import { t, type Dictionary } from 'intlayer';",
      'export default {',
      "  key: 'home',",
      '  content: {',
      "    hero: { title: t({ en: 'Hi', fr: 'Salut' }) },",
      "    footer: 'x',",
      '  },',
      '} satisfies Dictionary;',
    ].join('\n');

    expect(
      collectContentFieldSpans(text, '.ts').map(({ dottedKey }) => dottedKey)
    ).toEqual(['hero', 'hero.title', 'footer']);
  });
});

describe('findUnreadContentFields', () => {
  const fields = [
    { dottedKey: 'title', start: 0, end: 5 },
    { dottedKey: 'errors.missing', start: 6, end: 13 },
  ];
  const usageOf = (
    keys: string[],
    dynamicParentKeys: string[] = []
  ): Parameters<typeof findUnreadContentFields>[1][number] => ({
    keysUsed: new Set(keys),
    dynamicAccessLocations: new Map(
      dynamicParentKeys.map((parentKey) => [parentKey, []])
    ),
  });

  it('reports fields no usage reads', () => {
    expect(findUnreadContentFields(fields, [usageOf(['title'])])).toEqual([
      { field: fields[1], reason: { kind: 'unused' } },
    ]);
  });

  it('reports runtime-key and untracked reads as possible usages', () => {
    expect(
      findUnreadContentFields(fields, [
        usageOf([UNTRACKED_FIELDS], ['errors']),
      ]).map(({ reason }) => reason)
    ).toEqual([
      { kind: 'untracked' },
      { kind: 'dynamic', parentKey: 'errors' },
    ]);
  });

  it('reports nothing when every field may be read', () => {
    expect(
      findUnreadContentFields(fields, [usageOf([ALL_FIELDS_USED])])
    ).toEqual([]);
  });
});
