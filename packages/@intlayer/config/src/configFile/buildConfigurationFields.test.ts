import { describe, expect, it } from 'bun:test';
import { resolve } from 'node:path';
import { buildConfigurationFields } from './buildConfigurationFields';

describe('system.baseDir', () => {
  it('resolves a relative base directory from the working directory', () => {
    const configuration = buildConfigurationFields({}, 'examples/app');

    expect(configuration.system.baseDir).toBe(resolve('examples/app'));
  });
});
