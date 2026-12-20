import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getWatchConfigurationOptions } from './getWatchConfigurationOptions';

const configuration = {
  system: { baseDir: '/projects/app' },
} as IntlayerConfig;

describe('getWatchConfigurationOptions', () => {
  it('reads the project of the given configuration', () => {
    expect(getWatchConfigurationOptions(configuration, undefined)).toEqual({
      baseDir: '/projects/app',
    });
  });

  it('keeps the options of the caller, its baseDir first', () => {
    expect(
      getWatchConfigurationOptions(configuration, {
        baseDir: '/projects/other',
        env: 'production',
        override: { log: { mode: 'disabled' } },
      })
    ).toEqual({
      baseDir: '/projects/other',
      env: 'production',
      override: { log: { mode: 'disabled' } },
    });
  });

  it('falls back to the working directory without configuration', () => {
    expect(getWatchConfigurationOptions(undefined, undefined)).toEqual({
      baseDir: undefined,
    });
  });
});
