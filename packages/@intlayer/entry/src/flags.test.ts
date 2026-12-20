import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  FLAGS_ENTRY_VALUES_END,
  FLAGS_ENTRY_VALUES_START,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getFlags } from './flags';

describe('getFlags (Node stub)', () => {
  let baseDir: string;
  let mainDir: string;
  let configuration: Pick<IntlayerConfig, 'system'>;

  beforeEach(() => {
    baseDir = mkdtempSync(join(tmpdir(), 'intlayer-entry-flags-'));
    mainDir = join(baseDir, '.intlayer', 'main');
    mkdirSync(mainDir, { recursive: true });
    configuration = {
      system: { baseDir, mainDir },
    } as Pick<IntlayerConfig, 'system'>;
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  /** Writes an entry the way the engine generates it. */
  const writeEntry = (
    values: object,
    modifiedTimeSeconds: number,
    fileName = 'flags.cjs'
  ) => {
    const entryPath = join(mainDir, fileName);
    writeFileSync(
      entryPath,
      `${FLAGS_ENTRY_VALUES_START}${JSON.stringify(values, null, 2)}${FLAGS_ENTRY_VALUES_END}\nmodule.exports = { default: flags };\n`
    );
    utimesSync(entryPath, modifiedTimeSeconds, modifiedTimeSeconds);
  };

  it('returns an empty object while no entry exists', () => {
    expect(getFlags(configuration)).toEqual({});
  });

  it('reads the resolved values of the entry, and keeps their identity while it is unchanged', () => {
    writeEntry({ 'new-checkout': true, layout: 'grid' }, 1_000);

    const firstRead = getFlags(configuration);

    expect(firstRead).toEqual({ 'new-checkout': true, layout: 'grid' });
    expect(getFlags(configuration)).toBe(firstRead);
  });

  it('reads the ES module entry when it is the only format', () => {
    writeEntry({ layout: 'list' }, 1_000, 'flags.mjs');

    expect(getFlags(configuration)).toEqual({ layout: 'list' });
  });

  it('reads the entry again once it changes on disk', () => {
    writeEntry({ layout: 'grid' }, 1_000);
    expect(getFlags(configuration)).toEqual({ layout: 'grid' });

    writeEntry({ layout: 'list' }, 2_000);
    expect(getFlags(configuration)).toEqual({ layout: 'list' });
  });

  it('serves the last values read while the entry is being rewritten', () => {
    writeEntry({ layout: 'grid' }, 1_000);
    const lastValues = getFlags(configuration);

    writeFileSync(
      join(mainDir, 'flags.cjs'),
      `${FLAGS_ENTRY_VALUES_START}{ "layout": `
    );
    utimesSync(join(mainDir, 'flags.cjs'), 3_000, 3_000);

    expect(getFlags(configuration)).toBe(lastValues);
  });

  it('never serves the values of another project', () => {
    writeEntry({ layout: 'grid' }, 1_000);
    getFlags(configuration);

    expect(
      getFlags({
        system: { baseDir, mainDir: join(baseDir, 'other') },
      } as Pick<IntlayerConfig, 'system'>)
    ).toEqual({});
  });
});
