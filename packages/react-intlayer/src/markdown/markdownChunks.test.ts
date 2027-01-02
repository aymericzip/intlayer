import { describe, expect, it } from 'bun:test';

/** Entry and lazy chunks of a module, with the browser files swapped in. */
const bundle = async (entry: string) => {
  const { outputs } = await Bun.build({
    entrypoints: [`${import.meta.dir}/${entry}`],
    packages: 'external',
    splitting: true,
    target: 'browser',
    plugins: [
      {
        name: 'browser-field',
        setup: (build) => {
          build.onResolve({ filter: /\/markdownCompiler$/ }, () => ({
            path: Bun.resolveSync(
              './markdownCompiler.browser',
              import.meta.dir
            ),
          }));
        },
      },
    ],
  });
  const entryOutput = outputs.find(({ kind }) => kind === 'entry-point')!;
  const entryCode = await entryOutput.text();
  const chunks = await Promise.all(
    outputs
      .filter((output) => output !== entryOutput)
      .map((output) => output.text())
  );

  return { entryCode, chunks };
};

const COMPILER = /from ?"@intlayer\/core\/markdown"/;

describe('markdown compiler chunk', () => {
  it('stays out of the chunk of MarkdownProvider', async () => {
    const { entryCode, chunks } = await bundle('MarkdownProvider.tsx');

    expect(entryCode).not.toMatch(COMPILER);
    expect(chunks.some((chunk) => COMPILER.test(chunk))).toBe(true);
  });
});
