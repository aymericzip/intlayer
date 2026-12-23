import { describe, expect, it } from 'bun:test';
import { codeToHtml, transformerDiffLanguage } from './shikiBundle';
import { type CodeLanguage, resolveCodeLanguage } from './shikiLanguages';
import { SHIKI_THEMES } from './shikiThemes';

/** Highlights a snippet and returns its rendered lines. */
const renderLines = async (
  code: string,
  language: CodeLanguage
): Promise<{ className: string; text: string | null }[]> => {
  const container = document.createElement('div');
  container.innerHTML = await codeToHtml(code, {
    lang: resolveCodeLanguage(language).id,
    themes: SHIKI_THEMES,
    defaultColor: false,
    transformers: [transformerDiffLanguage],
  });

  return [...container.querySelectorAll('.line')].map((line) => ({
    className: line.className,
    text: line.textContent,
  }));
};

describe('transformerDiffLanguage', () => {
  it('marks changed lines and moves their marker out of the code', async () => {
    const code = [
      '  "title": {',
      '-   "nodeType": "translation",',
      '+   "$t": { "en": "Hello" }',
      '-',
      '  },',
    ].join('\n');

    expect(await renderLines(code, 'diff')).toEqual([
      { className: 'line', text: '  "title": {' },
      {
        className: 'line diff remove',
        text: '    "nodeType": "translation",',
      },
      { className: 'line diff add', text: '    "$t": { "en": "Hello" }' },
      { className: 'line diff remove', text: ' ' },
      { className: 'line', text: '  },' },
    ]);
  });

  it('leaves file and hunk headers untouched', async () => {
    const code = '--- a/file.ts\n+++ b/file.ts\n@@ -1 +1 @@';

    expect(await renderLines(code, 'diff')).toEqual([
      { className: 'line', text: '--- a/file.ts' },
      { className: 'line', text: '+++ b/file.ts' },
      { className: 'line', text: '@@ -1 +1 @@' },
    ]);
  });

  it('ignores the other languages', async () => {
    expect(await renderLines('- item', 'yaml')).toEqual([
      { className: 'line', text: '- item' },
    ]);
  });
});
