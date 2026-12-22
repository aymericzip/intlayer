import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolveContentConfig } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import { getContentFileMatcher } from './contentFiles';

let baseDir: string;

const getMatcher = (rules: ContentRule[]) =>
  getContentFileMatcher({
    content: resolveContentConfig(rules, baseDir),
    system: { baseDir },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig);

beforeEach(async () => {
  baseDir = await realpath(await mkdtemp(join(tmpdir(), 'content-files-')));
  await mkdir(join(baseDir, 'src/legacy'), { recursive: true });
  await writeFile(join(baseDir, 'src/legacy/old.content.ts'), '');
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('getContentFileMatcher', () => {
  it('follows the exclude of the rules', async () => {
    const matcher = await getMatcher([{ exclude: ['legacy'] }]);

    expect(
      matcher.getFileType(join(baseDir, 'src/legacy/old.content.ts'))
    ).toBeUndefined();
    expect(matcher.getFileType(join(baseDir, 'src/app.content.ts'))).toBe(
      'declaration'
    );
  });

  it('ignores only what every rule leaves out', async () => {
    const matcher = await getMatcher([
      { exclude: ['**/node_modules/**', 'legacy'] },
      { content: '/vendor/**/*.content.*', exclude: ['**/node_modules/**'] },
    ]);

    expect(matcher.ignore).toEqual(['**/node_modules/**']);
  });
});
