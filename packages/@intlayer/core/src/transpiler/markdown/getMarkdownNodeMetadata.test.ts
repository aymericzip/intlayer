import { describe, expect, it } from 'bun:test';
import { getMarkdownNodeMetadata } from './getMarkdownNodeMetadata';

const bundle = async (define: Record<string, string>): Promise<string> => {
  const { outputs } = await Bun.build({
    entrypoints: [`${import.meta.dir}/getMarkdownNodeMetadata.ts`],
    minify: { syntax: true, whitespace: true },
    target: 'browser',
    define,
  });

  return outputs[0]!.text();
};

describe('getMarkdownNodeMetadata', () => {
  it('reads the front matter', () => {
    expect(getMarkdownNodeMetadata('---\ntitle: Hello\n---\n# Body')).toEqual({
      title: 'Hello',
    });
  });

  it('leaves the YAML parser out of a build without front matter', async () => {
    const full = await bundle({});
    const withoutFrontMatter = await bundle({
      'process.env.INTLAYER_NODE_TYPE_MARKDOWN_METADATA': '"false"',
    });

    expect(full.length).toBeGreaterThan(1000);
    expect(withoutFrontMatter.length).toBeLessThan(200);
  });
});
