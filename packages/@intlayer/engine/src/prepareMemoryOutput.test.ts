import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import { getDictionaries } from '@intlayer/entry';
import { getFlags } from '@intlayer/entry/flags';
import type { IntlayerConfig } from '@intlayer/types/config';
import { prepareIntlayer } from './prepareIntlayer';
import { prepareMemoryOutput } from './prepareMemoryOutput';

describe('prepareMemoryOutput', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  beforeEach(() => {
    baseDir = realpathSync(mkdtempSync(join(tmpdir(), 'intlayer-memory-')));

    const packageDir = join(baseDir, 'node_modules', 'intlayer');
    mkdirSync(packageDir, { recursive: true });
    mkdirSync(join(baseDir, 'src'));
    writeFileSync(join(baseDir, 'package.json'), '{ "name": "memory-app" }');
    writeFileSync(
      join(packageDir, 'package.json'),
      '{ "name": "intlayer", "main": "index.js" }'
    );
    writeFileSync(
      join(packageDir, 'index.js'),
      "exports.t = (translation) => ({ nodeType: 'translation', translation });"
    );
    writeFileSync(
      join(baseDir, 'intlayer.config.cjs'),
      "module.exports = { flags: { banner: { type: 'boolean', default: true } } };"
    );

    configuration = getConfiguration({ baseDir });
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('serves the dictionaries and flags without writing anything', async () => {
    writeFileSync(
      join(baseDir, 'src', 'home.content.ts'),
      "import { t } from 'intlayer';\nexport default { key: 'home', content: { title: t({ en: 'Hello', fr: 'Bonjour' }) } };"
    );

    expect(await prepareMemoryOutput(configuration)).toBe(1);

    const dictionaries = getDictionaries(configuration) as Record<
      string,
      unknown
    >;

    expect(getFlags(configuration)).toEqual({ banner: true });
    expect(existsSync(join(baseDir, '.intlayer'))).toBe(false);

    // Same dictionary as the one a build writes
    await prepareIntlayer(configuration);

    expect(dictionaries['home']).toEqual(
      JSON.parse(
        readFileSync(
          join(configuration.system.dictionariesDir, 'home.json'),
          'utf8'
        )
      )
    );
  });

  it('stores nothing without any content', async () => {
    expect(await prepareMemoryOutput(configuration)).toBe(0);
    expect(getDictionaries(configuration) as object).toEqual({});
  });
});
