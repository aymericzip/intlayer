import { describe, expect, it } from 'bun:test';
import { parseMarkdown } from 'react-intlayer/markdown';
import { highlightMarkdownCodeBlocks } from './highlightMarkdown';

describe('highlightMarkdownCodeBlocks', () => {
  it('replaces the markup authored in the document', async () => {
    const injectedHtml = '<img src=x onerror=alert(1)>';
    const parsed = parseMarkdown(
      [
        `<code class="language-js" highlightedHtml="${injectedHtml}">a</code>`,
        `<div><code highlightedHtml="${injectedHtml}">b</code></div>`,
        `\`\`\`js highlightedHtml="${injectedHtml}"\nconst c = 1;\n\`\`\``,
      ].join('\n\n')
    );
    expect(JSON.stringify(parsed.ast)).toContain('onerror');

    await highlightMarkdownCodeBlocks(parsed);

    const serializedDocument = JSON.stringify(parsed.ast);
    expect(serializedDocument).toContain('class=\\"shiki');
    expect(serializedDocument).not.toContain('"highlightedHtml":"<img');
  });
});
