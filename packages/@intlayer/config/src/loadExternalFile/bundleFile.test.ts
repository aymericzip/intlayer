import { describe, expect, it } from 'bun:test';
import { bundleFile, bundleFileSync } from './bundleFile';

describe('bundleFile', () => {
  it('reads the bundled output in both modes', async () => {
    const source = 'export const greeting: string = "Welcome";';
    const output = await bundleFile(source, 'example.ts');
    expect(output).toContain('Welcome');
    expect(bundleFileSync(source, 'example.ts')).toBe(output);
  });

  it('returns undefined when a plugin consumes all outputs', async () => {
    const output = await bundleFile('export default 1;', 'example.ts', {
      plugins: [
        {
          name: 'consume-output',
          setup: (builder) => {
            builder.onEnd(({ outputFiles }) => {
              outputFiles?.splice(0);
            });
          },
        },
      ],
    });
    expect(output).toBeUndefined();
  });
});
