import { describe, expect, it } from 'bun:test';
import { extractScriptContent, findTemplateBlock } from './extractScript';

const lineOf = (text: string, needle: string): number =>
  text.slice(0, text.indexOf(needle)).split('\n').length - 1;

describe('extractScriptContent', () => {
  it('keeps the script body and line breaks of a Vue component', () => {
    const text = [
      '<template>',
      '  <p v-for="item in items">{{ content.title }}</p>',
      '</template>',
      '<script setup lang="ts">',
      "const content = useIntlayer('home');",
      '</script>',
    ].join('\r\n');

    const extracted = extractScriptContent(text, '.vue');

    expect(extracted).toHaveLength(text.length);
    expect(extracted).not.toContain('v-for');
    expect(extracted.indexOf("useIntlayer('home')")).toBe(
      text.indexOf("useIntlayer('home')")
    );
    expect(lineOf(extracted, 'useIntlayer')).toBe(lineOf(text, 'useIntlayer'));
  });

  it('keeps Astro frontmatter and template, drops client scripts', () => {
    const text = [
      '---',
      "const content = getIntlayer('home');",
      '---',
      '<h1>{content.title}</h1>',
      '<script>',
      'document.title = "x";',
      '</script>',
    ].join('\n');

    const extracted = extractScriptContent(text, '.astro');

    expect(extracted).toContain("getIntlayer('home')");
    expect(extracted).toContain('{content.title}');
    expect(extracted).not.toContain('document.title');
    expect(extracted.split('\n')).toHaveLength(text.split('\n').length);
  });

  it('leaves other files untouched', () => {
    expect(extractScriptContent('const a = 1;', '.tsx')).toBe('const a = 1;');
  });
});

describe('findTemplateBlock', () => {
  it('spans the outermost template, nested templates included', () => {
    const text = '<template><template v-if="a">x</template><p>y</p></template>';

    expect(findTemplateBlock(text)?.content).toBe(
      '<template v-if="a">x</template><p>y</p>'
    );
  });
});
