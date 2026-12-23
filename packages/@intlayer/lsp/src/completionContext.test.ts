import { describe, expect, it } from 'bun:test';
import { getCompletionContext } from './completionContext';
import { extractScriptContent } from './extractScript';

/** Context at the `|` marker, removed from the text. */
const getContextAtMarker = (markedText: string, extension = '.tsx') => {
  const offset = markedText.indexOf('|');
  const text = markedText.slice(0, offset) + markedText.slice(offset + 1);

  return getCompletionContext(
    text,
    extractScriptContent(text, extension),
    offset
  );
};

const field = (dictionaryKey: string, ...fieldPath: string[]) => ({
  kind: 'field' as const,
  dictionaryKey,
  fieldPath,
});

describe('getCompletionContext', () => {
  it.each([
    ["useIntlayer('|')"],
    ['getIntlayer<Home>("ho|'],
    ["const t = useTranslations('|"],
  ])('completes the dictionary key of %s', (text) => {
    expect(getContextAtMarker(text)).toEqual({ kind: 'key' });
  });

  it('completes a member just typed, though the file does not parse', () => {
    expect(
      getContextAtMarker(
        `const Page = () => {\n  const content = useIntlayer('home');\n  content.|\n};`
      )
    ).toEqual(field('home'));
  });

  it.each([
    ['content.hero.|', ['hero']],
    ['content.hero.ti|', ['hero']],
    ['content?.hero?.|', ['hero']],
    ['content.value.hero.|', ['hero']],
    ['content().hero.|', ['hero']],
  ])('completes %s', (expression, fieldPath) => {
    expect(
      getContextAtMarker(`const content = useIntlayer('home');\n${expression}`)
    ).toEqual(field('home', ...fieldPath));
  });

  it('follows destructured fields and aliased imports', () => {
    expect(
      getContextAtMarker(
        [
          `import { useIntlayer as useContent } from 'react-intlayer';`,
          `const { hero: { cta } } = useContent('home');`,
          `cta.|`,
        ].join('\n')
      )
    ).toEqual(field('home', 'hero', 'cta'));
  });

  it('picks the binding of the enclosing component', () => {
    expect(
      getContextAtMarker(
        [
          `const Page = () => { const content = useIntlayer('page'); content.| };`,
          `const Footer = () => { const content = useIntlayer('footer'); };`,
        ].join('\n')
      )
    ).toEqual(field('page'));
  });

  it('completes class fields', () => {
    expect(
      getContextAtMarker(
        `class App { content = useIntlayer('app'); render() { this.content().| } }`
      )
    ).toEqual(field('app'));
  });

  it('completes the members read in a Vue template', () => {
    expect(
      getContextAtMarker(
        [
          '<script setup>',
          "const content = useIntlayer('home');",
          '</script>',
          '<template>{{ content.hero.| }}</template>',
        ].join('\n'),
        '.vue'
      )
    ).toEqual(field('home', 'hero'));
  });

  it.each([
    [`const { | } = useIntlayer('home')`],
    [`const { title, | } = await getIntlayer('home')`],
  ])('completes the destructuring %s', (text) => {
    expect(getContextAtMarker(text)).toEqual(field('home'));
  });

  it.each([['other.|'], ['const { | } = props;'], ['|']])(
    'has nothing to complete in %s',
    (text) => {
      expect(getContextAtMarker(text)).toBeNull();
    }
  );
});
