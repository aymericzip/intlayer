import { describe, expect, it } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { compile } from 'svelte/compiler';

const sourceDirectory = import.meta.dir;

/** Every `.svelte` file of the package, as shipped in `dist`. */
const svelteFiles = readdirSync(sourceDirectory, {
  recursive: true,
  encoding: 'utf8',
})
  .filter((filePath) => filePath.endsWith('.svelte'))
  .map((filePath) => join(sourceDirectory, filePath));

/**
 * Consumers compile these files with their own `vite-plugin-svelte`, which
 * prints every compiler warning (legacy mode, `<slot>`, `$$restProps`…).
 */
describe('svelte compiler warnings', () => {
  it('finds the components', () => {
    expect(svelteFiles.length).toBeGreaterThan(0);
  });

  for (const filePath of svelteFiles) {
    for (const generate of ['client', 'server'] as const) {
      it(`compiles ${relative(sourceDirectory, filePath)} for the ${generate} without warnings`, () => {
        const { warnings } = compile(readFileSync(filePath, 'utf8'), {
          filename: filePath,
          generate,
        });

        expect(
          warnings.map(({ code, message }) => `${code}: ${message}`)
        ).toEqual([]);
      });
    }
  }
});
