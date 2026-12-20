import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  parseFlagsEntryDefinitions,
  parseFlagsEntryValues,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ExperimentsConfig, FlagsConfig } from '@intlayer/types/flag';
import {
  generateFlagsEntryContent,
  getFlagValuesPath,
  mergeFlagValuesFile,
  readFlagValuesFile,
  writeFlags,
} from './writeFlags';

let baseDir: string;

const declarations: FlagsConfig = {
  'new-checkout': { type: 'boolean', default: true },
  layout: { type: 'string', values: ['grid', 'list'] },
};

const getConfiguration = (
  flags?: FlagsConfig,
  experiments?: ExperimentsConfig
) =>
  ({
    system: {
      baseDir,
      mainDir: join(baseDir, '.intlayer', 'main'),
      flagsDir: join(baseDir, '.intlayer', 'flag'),
    },
    build: { outputFormat: ['esm', 'cjs'] },
    log: { mode: 'disabled' },
    flags,
    experiments,
  }) as unknown as IntlayerConfig;

const writeValuesFile = async (content: string) => {
  await mkdir(join(baseDir, '.intlayer', 'flag'), { recursive: true });
  await writeFile(join(baseDir, '.intlayer', 'flag', 'flags.json'), content);
};

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-flags-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('generateFlagsEntryContent', () => {
  it('writes the values in the module, without a JSON import', () => {
    const esmContent = generateFlagsEntryContent({ beta: true }, 'esm');

    expect(esmContent).not.toContain('import');
    expect(esmContent).toContain('export const getFlags = () => flags;');

    // Evaluated as CommonJS, the way Node and Metro load it
    const commonJsModule: {
      exports: { getFlags?: () => unknown; default?: unknown };
    } = { exports: {} };
    new Function(
      'module',
      generateFlagsEntryContent({ beta: true, layout: 'grid' }, 'cjs')
    )(commonJsModule);

    expect(commonJsModule.exports.getFlags?.()).toEqual({
      beta: true,
      layout: 'grid',
    });
    expect(commonJsModule.exports.default).toBe(
      commonJsModule.exports.getFlags?.()
    );
  });

  it('is read back by parseFlagsEntryValues, in both formats', () => {
    const values = { beta: true, layout: 'a;\u2028b' };

    expect(
      parseFlagsEntryValues(generateFlagsEntryContent(values, 'esm'))
    ).toEqual(values);
    expect(
      parseFlagsEntryValues(generateFlagsEntryContent(values, 'cjs'))
    ).toEqual(values);
  });

  it('writes the definitions, read back by parseFlagsEntryDefinitions', () => {
    const definitions = {
      beta: {
        rules: [{ kind: 'rollout' as const, percentage: 10, value: true }],
      },
    };

    for (const format of ['esm', 'cjs'] as const) {
      const content = generateFlagsEntryContent(
        { beta: false },
        format,
        definitions
      );

      expect(parseFlagsEntryValues(content)).toEqual({ beta: false });
      expect(parseFlagsEntryDefinitions(content)).toEqual(definitions);
      expect(content).toContain('getFlagDefinitions');
    }
  });

  it('escapes the line separators old engines reject in string literals', () => {
    expect(generateFlagsEntryContent({ layout: 'a\u2028b' }, 'esm')).toContain(
      '"a\\u2028b"'
    );
  });
});

describe('readFlagValuesFile', () => {
  it('reads a JSON object, and nothing else', async () => {
    const configuration = getConfiguration(declarations);

    expect(await readFlagValuesFile(configuration)).toBeUndefined();

    await writeValuesFile('{ "layout": "list" }');
    expect(await readFlagValuesFile(configuration)).toEqual({ layout: 'list' });

    await writeValuesFile('[true]');
    expect(await readFlagValuesFile(configuration)).toBeUndefined();

    await writeValuesFile('{ "layout": ');
    expect(await readFlagValuesFile(configuration)).toBeUndefined();
  });
});

describe('mergeFlagValuesFile', () => {
  it('adds the valid priority values over the file, highest priority last', () => {
    expect(
      mergeFlagValuesFile(declarations, { layout: 'grid', removed: true }, [
        { layout: 'list' },
        { layout: 'grid', 'new-checkout': false, other: 1 },
      ])
    ).toEqual({ layout: 'list', removed: true, 'new-checkout': false });
  });
});

describe('writeFlags', () => {
  const readValuesFileText = (configuration: IntlayerConfig) =>
    readFile(getFlagValuesPath(configuration), 'utf8');

  it('writes the resolved values in one entry per output format, and no default in flags.json', async () => {
    const configuration = getConfiguration(declarations);

    const values = await writeFlags(configuration);

    expect(values).toEqual({ 'new-checkout': true, layout: 'grid' });
    expect(await readValuesFileText(configuration)).toBe('{}\n');
    expect(
      await readFile(join(baseDir, '.intlayer', 'main', 'flags.mjs'), 'utf8')
    ).toBe(generateFlagsEntryContent(values, 'esm'));
    expect(existsSync(join(baseDir, '.intlayer', 'main', 'flags.cjs'))).toBe(
      true
    );
  });

  it('applies a default changed in the configuration to the flags the file does not set', async () => {
    await writeFlags(getConfiguration(declarations));

    const values = await writeFlags(
      getConfiguration({
        ...declarations,
        'new-checkout': { type: 'boolean', default: false },
      })
    );

    expect(values['new-checkout']).toBe(false);
  });

  it('keeps flags.json as edited by hand, invalid values included, and replaces them in the entry', async () => {
    const editedByHand =
      '{ "new-checkout": false, "layout": "table", "removed": true }';
    await writeValuesFile(editedByHand);
    const configuration = getConfiguration(declarations);

    expect(await writeFlags(configuration)).toEqual({
      'new-checkout': false,
      layout: 'grid',
    });
    expect(await readValuesFileText(configuration)).toBe(editedByHand);
  });

  it('never overwrites a malformed flags.json', async () => {
    await writeValuesFile('{ "layout": ');
    const configuration = getConfiguration(declarations);

    expect(
      await writeFlags(configuration, {
        prioritySources: [{ layout: 'list' }],
      })
    ).toEqual({ 'new-checkout': true, layout: 'list' });
    expect(await readValuesFileText(configuration)).toBe('{ "layout": ');
  });

  it('ranks the priority sources above the file and writes their valid values to it', async () => {
    await writeValuesFile('{ "layout": "grid" }');
    const configuration = getConfiguration(declarations);

    expect(
      await writeFlags(configuration, {
        prioritySources: [{ layout: 'list', 'new-checkout': 'yes' }],
      })
    ).toEqual({ 'new-checkout': true, layout: 'list' });
    expect(JSON.parse(await readValuesFileText(configuration))).toEqual({
      layout: 'list',
    });
  });

  it('writes the rules and content of the experiments in the entry', async () => {
    const rule = {
      kind: 'experiment' as const,
      experiment: 'layout-test',
      arms: [{ value: 'grid' }, { value: 'list' }],
    };

    await writeFlags(
      getConfiguration(declarations, {
        'layout-test': {
          flag: 'layout',
          dictionaries: ['pricing'],
          rules: [rule],
        },
      }),
      { formats: ['esm'] }
    );

    const entryContent = await readFile(
      join(baseDir, '.intlayer', 'main', 'flags.mjs'),
      'utf-8'
    );

    expect(parseFlagsEntryDefinitions(entryContent)).toEqual({
      layout: { rules: [rule], content: { dictionaries: ['pricing'] } },
    });
  });

  it('serves the CMS values, content flags and rules of the last fetch, without writing them to flags.json', async () => {
    await writeValuesFile('{ "layout": "grid" }');
    const configuration = {
      ...getConfiguration(declarations),
      system: {
        ...getConfiguration().system,
        cacheDir: join(baseDir, '.intlayer', 'cache'),
      },
      auth: { clientId: 'id', clientSecret: 'secret' },
    } as unknown as IntlayerConfig;

    await mkdir(join(baseDir, '.intlayer', 'cache'), { recursive: true });
    await writeFile(
      join(baseDir, '.intlayer', 'cache', 'remote_flags.json'),
      JSON.stringify([
        {
          key: 'layout',
          kind: 'code',
          value: 'list',
          rules: [{ id: 'r1', kind: 'rollout', percentage: 10, value: 'grid' }],
        },
        {
          key: 'content.cta',
          kind: 'content',
          value: 'b',
          rules: [],
          content: { dictionaries: ['cta'], tables: [] },
        },
      ])
    );

    expect(await writeFlags(configuration, { formats: ['esm'] })).toEqual({
      'new-checkout': true,
      layout: 'list',
      'content.cta': 'b',
    });
    expect(JSON.parse(await readValuesFileText(configuration))).toEqual({
      layout: 'grid',
    });

    const entryContent = await readFile(
      join(baseDir, '.intlayer', 'main', 'flags.mjs'),
      'utf-8'
    );

    expect(parseFlagsEntryDefinitions(entryContent)).toEqual({
      layout: {
        remote: {
          rules: [{ kind: 'rollout', id: 'r1', percentage: 10, value: 'grid' }],
        },
      },
      'content.cta': { remote: { content: { dictionaries: ['cta'] } } },
    });
  });

  it('needs no flagsDir when no flag is declared', async () => {
    const configuration = getConfiguration();
    const { flagsDir: _flagsDir, ...systemWithoutFlagsDir } =
      configuration.system;

    await expect(
      writeFlags({
        ...configuration,
        system: systemWithoutFlagsDir,
      } as IntlayerConfig)
    ).resolves.toEqual({});
  });

  it('writes an empty entry but keeps flags.json once no flag is declared', async () => {
    await writeFlags(getConfiguration(declarations));
    await writeFlags(getConfiguration(), { formats: ['esm'] });

    // Still aliased: `@intlayer/entry/flags` must not fall to the bare alias
    expect(
      await readFile(join(baseDir, '.intlayer', 'main', 'flags.mjs'), 'utf8')
    ).toBe(generateFlagsEntryContent({}, 'esm'));
    expect(existsSync(join(baseDir, '.intlayer', 'main', 'flags.cjs'))).toBe(
      false
    );
    expect(existsSync(getFlagValuesPath(getConfiguration()))).toBe(true);
  });
});
