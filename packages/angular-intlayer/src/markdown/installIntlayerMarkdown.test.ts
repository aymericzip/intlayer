import { describe, expect, it } from 'bun:test';
import { compile } from '@intlayer/core/markdown';
import { htmlRuntime } from './installIntlayerMarkdown';

describe('htmlRuntime', () => {
  it('writes a style attribute back to CSS text', () => {
    const html = compile('<div style="font-size: 2em; color: red">Text</div>', {
      runtime: htmlRuntime,
    }) as string;

    expect(html).toContain('style="font-size:2em;color:red"');
    expect(html).not.toContain('[object Object]');
  });
});
