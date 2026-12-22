import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { TRAVERSE_PATTERN } from '@intlayer/config/defaultValues';
import { resolveContentConfig } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  buildComponentFilesList,
  buildExtractableFilesList,
} from './buildComponentFilesList';

const createFile = async (filePath: string): Promise<void> => {
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, 'export {};');
};

/** Configuration with one rule per `code` pattern, all with `exclude`. */
const createConfig = (
  baseDir: string,
  codePatterns: string[],
  exclude?: string[]
): IntlayerConfig =>
  ({
    system: { baseDir },
    content: resolveContentConfig(
      [
        ...codePatterns.map((code) => ({ code, exclude })),
        // The rest of the project
        ...(exclude ? [{ exclude }] : []),
      ],
      baseDir
    ),
    build: { traversePattern: TRAVERSE_PATTERN },
  }) as unknown as IntlayerConfig;

describe('buildComponentFilesList', () => {
  let baseDir: string;

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-files-list-'));
    await createFile(join(baseDir, 'src/App.tsx'));
    await createFile(join(baseDir, 'src/app.content.ts'));
    await createFile(join(baseDir, 'dist/esm/Button.mjs'));
    await createFile(join(baseDir, 'dist/esm/node_modules/dep/index.mjs'));
    await createFile(join(baseDir, 'node_modules/ds/dist/Card.mjs'));
  });

  afterEach(async () => {
    await rm(baseDir, { recursive: true, force: true });
  });

  it('applies the default exclusions to the project root', () => {
    const files = buildComponentFilesList(createConfig(baseDir, ['**/*']));

    expect(files).toEqual([join(baseDir, 'src/App.tsx')]);
  });

  it('scans the code a rule names inside an excluded directory', () => {
    const files = buildComponentFilesList(
      createConfig(baseDir, ['dist/esm/**', 'node_modules/ds/dist/**'])
    );

    expect(files.sort()).toEqual(
      [
        join(baseDir, 'dist/esm/Button.mjs'),
        join(baseDir, 'node_modules/ds/dist/Card.mjs'),
        join(baseDir, 'src/App.tsx'),
      ].sort()
    );
  });

  it('applies the exclude of the most precise rule', async () => {
    await createFile(join(baseDir, 'src/legacy/Hero.tsx'));
    await createFile(join(baseDir, 'lib/legacy/Card.tsx'));
    const configuration = {
      ...createConfig(baseDir, []),
      content: resolveContentConfig(
        [{ code: 'src/**', exclude: ['legacy'] }],
        baseDir
      ),
    } as IntlayerConfig;

    expect(buildExtractableFilesList(configuration).sort()).toEqual([
      join(baseDir, 'lib/legacy/Card.tsx'),
      join(baseDir, 'src/App.tsx'),
    ]);
  });

  it('keeps applying exclusions below the code a rule names', () => {
    const files = buildComponentFilesList(createConfig(baseDir, ['dist/**']));

    expect(files).not.toContain(
      join(baseDir, 'dist/esm/node_modules/dep/index.mjs')
    );
    expect(files).toContain(join(baseDir, 'dist/esm/Button.mjs'));
  });

  it.each(['out', '.next', '.angular', '.open-next'])(
    'skips the build output %s',
    async (directory) => {
      await createFile(join(baseDir, directory, 'page.js'));

      expect(buildComponentFilesList(createConfig(baseDir, []))).toEqual([
        join(baseDir, 'src/App.tsx'),
      ]);
    }
  );

  it('does not extract from what `exclude` leaves out', async () => {
    await createFile(join(baseDir, 'src/legacy/Old.tsx'));
    const configuration = createConfig(
      baseDir,
      ['dist/esm/**'],
      ['**/dist/**', 'src/legacy/**']
    );

    // Still read, to know which content is used
    expect(buildComponentFilesList(configuration)).toContain(
      join(baseDir, 'src/legacy/Old.tsx')
    );
    expect(buildExtractableFilesList(configuration).sort()).toEqual([
      join(baseDir, 'dist/esm/Button.mjs'),
      join(baseDir, 'src/App.tsx'),
    ]);
  });

  it('never lets a broader rule take back what a closer one leaves out', async () => {
    await createFile(join(baseDir, 'src/ui/Button.tsx'));
    await createFile(join(baseDir, 'src/ui/Button.legacy.tsx'));
    await createFile(join(baseDir, 'src/admin/Page.tsx'));
    await createFile(join(baseDir, 'src/admin/public/Login.tsx'));
    const configuration = {
      ...createConfig(baseDir, []),
      content: resolveContentConfig(
        [
          { code: 'src/**', exclude: ['src/admin'] },
          { code: 'src/ui/**', exclude: ['**/*.legacy.*'] },
          { code: 'src/admin/public/**' },
        ],
        baseDir
      ),
    } as IntlayerConfig;

    expect(buildExtractableFilesList(configuration).sort()).toEqual([
      join(baseDir, 'src/App.tsx'),
      join(baseDir, 'src/admin/public/Login.tsx'),
      join(baseDir, 'src/ui/Button.tsx'),
    ]);
  });
});
