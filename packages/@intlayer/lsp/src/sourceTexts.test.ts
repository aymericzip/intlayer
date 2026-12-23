import { describe, expect, it } from 'bun:test';
import { extractScriptContent } from './extractScript';
import { findFieldRangesInFile, offsetToRange } from './findFieldInFile';
import { findKeyAtOffset } from './findKeyAtOffset';
import { parseText } from './oxcUtils';
import { collectMessageUsages } from './usageAnalyzer';

const readFieldPaths = (text: string): string[] =>
  collectMessageUsages(text)
    .filter(({ kind }) => kind !== 'namespace')
    .map(({ fieldPath }) => fieldPath.join('.'));

describe('TypeScript syntax outside of TSX', () => {
  it.each([
    ['generic arrow function', 'const identity = <T>(value: T) => value;'],
    ['angle-bracket assertion', 'const value = <Section>source;'],
  ])('analyses a file holding a %s', (_name, statement) => {
    expect(
      readFieldPaths(
        `${statement}\nconst content = useIntlayer('home');\ncontent.title;`
      )
    ).toEqual(['title']);
  });

  it('returns no AST while the text does not parse', () => {
    expect(parseText('const content = {;')).toBeNull();
    expect(collectMessageUsages("useIntlayer('home').")).toEqual([]);
  });
});

describe('wrapped content reads', () => {
  it.each([
    ['(content as Section).title'],
    ['content!.title'],
    ['content?.title'],
    ['(content satisfies Section).title'],
  ])('traces the field read by %s', (expression) => {
    expect(
      readFieldPaths(
        `const content = useIntlayer('home');\nconst title = ${expression};`
      )
    ).toEqual(['title']);
  });

  it('leaves the cast out of the span of a runtime-key read', () => {
    const text = `const content = useIntlayer('home');\n(content as Section)[key];`;
    const usage = collectMessageUsages(text).find(
      ({ kind }) => kind === 'member'
    );

    expect(text.slice(usage?.start, usage?.end)).toBe('content');
    expect(
      text.slice(usage?.dynamicAccess?.start, usage?.dynamicAccess?.end)
    ).toBe('(content as Section)[key]');
  });

  it('still ignores the types named after a content variable', () => {
    expect(
      readFieldPaths(
        `const content = useIntlayer('home');\nlet other: typeof content;`
      )
    ).toEqual([]);
  });
});

describe('positions', () => {
  it('counts UTF-16 units and CRLF line breaks', () => {
    const text = [
      `const label = '👩‍💻 é';`,
      `const content = useIntlayer('home');`,
      `const all = ['😀', content.title];`,
    ].join('\r\n');

    expect(findFieldRangesInFile(text, 'home', 'title', 'title')).toEqual([
      {
        start: { line: 2, character: 27 },
        end: { line: 2, character: 32 },
      },
    ]);
  });

  it('handles the bounds of a text', () => {
    expect(offsetToRange('a\n\nb', 0, 4)).toEqual({
      start: { line: 0, character: 0 },
      end: { line: 2, character: 1 },
    });
    expect(offsetToRange('a\n', 1, 2)).toEqual({
      start: { line: 0, character: 1 },
      end: { line: 1, character: 0 },
    });
  });
});

describe('single-file component scripts', () => {
  it('reads a script whose attributes hold a `>`', () => {
    const text = [
      '<script setup lang="ts" generic="Item extends Record<string, string>">',
      "const content = useIntlayer('home');",
      '</script>',
      '<template><p>{{ content.title }}</p></template>',
    ].join('\n');
    const scriptContent = extractScriptContent(text, '.vue');

    expect(scriptContent).toHaveLength(text.length);
    expect(findKeyAtOffset(scriptContent, text.indexOf('home'))).toBe('home');
  });

  it.each([
    ['.svelte', "<script>\nconst c = useIntlayer('home');\n</script>\n{#if x}"],
    ['.astro', "---\nconst c = getIntlayer('home');\n---\n<h1>{c.title}</h1>"],
  ])('keeps the offsets of a %s file', (extension, text) => {
    expect(
      findKeyAtOffset(
        extractScriptContent(text, extension),
        text.indexOf('home')
      )
    ).toBe('home');
  });
});
