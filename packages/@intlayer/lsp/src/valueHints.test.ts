import { describe, expect, it } from 'bun:test';
import { extractScriptContent } from './extractScript';
import type { UsageTarget } from './resolveDictionaryTarget';
import { collectValueHints } from './valueHints';

const previewFieldPath = (target: UsageTarget): string =>
  `${target.dictionaryKey}.${target.fieldPath.join('.')}`;

describe('collectValueHints', () => {
  it('previews field reads at the end of their line', async () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const content = useIntlayer('home');",
      'const title = content.hero.title;',
    ].join('\n');

    const hints = await collectValueHints(text, previewFieldPath);

    expect(hints).toEqual([{ offset: text.length, label: 'home.hero.title' }]);
  });

  it('skips dictionary-level calls and destructuring declarations', async () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const { title } = useIntlayer('home');",
    ].join('\n');

    expect(await collectValueHints(text, previewFieldPath)).toEqual([]);
  });

  it('keeps one hint per line and ignores \\r', async () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const content = useIntlayer('home');",
      'const pair = [content.a, content.b];',
      '',
    ].join('\r\n');
    const lineEnd = text.lastIndexOf('\r\n');

    expect(await collectValueHints(text, previewFieldPath)).toEqual([
      { offset: lineEnd, label: 'home.a' },
    ]);
  });

  it('drops usages without a preview or outside the range', async () => {
    const text = [
      "import { useIntlayer } from 'react-intlayer';",
      "const content = useIntlayer('home');",
      'content.first;',
      'content.second;',
    ].join('\n');
    const secondLineStart = text.indexOf('content.second');

    const hints = await collectValueHints(
      text,
      (target) => (target.fieldPath[0] === 'first' ? null : 'value'),
      (offset) => offset >= secondLineStart
    );

    expect(hints).toEqual([{ offset: text.length, label: 'value' }]);
  });

  it('reads the script of a single-file component', async () => {
    const text = [
      '<script setup lang="ts">',
      "import { useIntlayer } from 'vue-intlayer';",
      "const content = useIntlayer('home');",
      'const title = content.title;',
      '</script>',
      '<template><p v-for="item in items">{{ item }}</p></template>',
    ].join('\n');

    const hints = await collectValueHints(
      extractScriptContent(text, '.vue'),
      previewFieldPath
    );

    expect(hints.map(({ label }) => label)).toEqual(['home.title']);
  });
});
