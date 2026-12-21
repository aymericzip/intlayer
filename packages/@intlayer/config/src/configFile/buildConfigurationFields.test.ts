import { describe, expect, it } from 'bun:test';
import { resolve } from 'node:path';
import { buildConfigurationFields } from './buildConfigurationFields';

describe('system.baseDir', () => {
  it('resolves a relative base directory from the working directory', () => {
    const configuration = buildConfigurationFields({}, 'examples/app');

    expect(configuration.system.baseDir).toBe(resolve('examples/app'));
  });
});

describe('system.dir', () => {
  it('derives every generated folder from `.intlayer` by default', () => {
    const { system } = buildConfigurationFields({}, '/project');

    expect(system.dir).toBe(resolve('/project/.intlayer'));
    expect(system.dictionariesDir).toBe(
      resolve('/project/.intlayer/dictionary')
    );
    expect(system.cacheDir).toBe(resolve('/project/.intlayer/cache'));
  });

  it('moves every generated folder with a custom `dir`', () => {
    const { system } = buildConfigurationFields(
      { system: { dir: 'build/intlayer' } },
      '/project'
    );

    expect(system.dir).toBe(resolve('/project/build/intlayer'));
    expect(system.mainDir).toBe(resolve('/project/build/intlayer/main'));
    expect(system.navigationDir).toBe(
      resolve('/project/build/intlayer/navigation')
    );
  });
});
