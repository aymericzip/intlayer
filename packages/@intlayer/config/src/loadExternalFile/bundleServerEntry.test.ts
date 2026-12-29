import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  mkdir,
  mkdtemp,
  realpath,
  rm,
  utimes,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bundleServerEntry, isServerEntryOutdated } from './bundleServerEntry';

let baseDir: string;
let outputDirectory: string;

const bundle = () =>
  bundleServerEntry({
    code: `export const run = async () => (await import('@alias/functions')).greet();`,
    baseDir,
    outputDirectory,
    alias: { '@alias/functions': join(baseDir, 'src/greet.db.ts') },
  });

const run = async (path: string, version: number) =>
  (await import(`${pathToFileURL(path).href}?version=${version}`)).run();

describe('bundleServerEntry', () => {
  beforeEach(async () => {
    baseDir = await realpath(
      await mkdtemp(join(tmpdir(), 'intlayer-server-entry-'))
    );
    outputDirectory = join(baseDir, '.intlayer/database/live');
    await mkdir(join(baseDir, 'src'), { recursive: true });
    await mkdir(join(baseDir, 'node_modules/greeting'), { recursive: true });
    await writeFile(
      join(baseDir, 'node_modules/greeting/package.json'),
      '{"name":"greeting","type":"module","main":"index.js"}'
    );
    await writeFile(
      join(baseDir, 'node_modules/greeting/index.js'),
      `export const greeting = 'Hello';`
    );
    await writeFile(
      join(baseDir, 'src/greet.db.ts'),
      `import 'server-only';
import { greeting } from 'greeting';
import { name } from './name';
export const greet = (): string => greeting + ' ' + name;`
    );
    await writeFile(join(baseDir, 'src/name.ts'), `export const name = 'A';`);
  });

  afterEach(() => rm(baseDir, { recursive: true, force: true }));

  it('runs TypeScript of the project through an alias', async () => {
    expect(await run(await bundle(), 1)).toBe('Hello A');
  });

  it('is outdated once an imported file changes', async () => {
    expect(await isServerEntryOutdated(outputDirectory, baseDir)).toBe(true);
    await bundle();
    expect(await isServerEntryOutdated(outputDirectory, baseDir)).toBe(false);

    const later = new Date(Date.now() + 5_000);
    await writeFile(join(baseDir, 'src/name.ts'), `export const name = 'B';`);
    await utimes(join(baseDir, 'src/name.ts'), later, later);

    expect(await isServerEntryOutdated(outputDirectory, baseDir)).toBe(true);
    expect(await run(await bundle(), 2)).toBe('Hello B');
  });

  it('stays valid without the sources, as in a container', async () => {
    await bundle();
    await rm(join(baseDir, 'src'), { recursive: true });

    expect(await isServerEntryOutdated(outputDirectory, baseDir)).toBe(false);
  });
});
