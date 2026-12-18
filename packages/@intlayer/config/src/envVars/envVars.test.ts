import { describe, expect, it } from 'bun:test';
import { formatDictionarySelectorEnvVar, getConfigEnvVars } from './envVars';

describe('formatDictionarySelectorEnvVar', () => {
  it('disables the selector logic when no dictionary uses a selector', () => {
    expect(formatDictionarySelectorEnvVar(false)).toEqual({
      INTLAYER_DICTIONARY_SELECTOR: 'false',
    });
  });

  it('emits nothing when a dictionary uses a selector', () => {
    expect(formatDictionarySelectorEnvVar(true)).toEqual({});
  });

  it('applies the key and value wrappers (bundler `define` shape)', () => {
    expect(
      formatDictionarySelectorEnvVar(
        false,
        (key) => `process.env.${key}`,
        (value) => `"${value}"`
      )
    ).toEqual({
      'process.env.INTLAYER_DICTIONARY_SELECTOR': '"false"',
    });
  });
});

describe('getConfigEnvVars: live sync', () => {
  const getLiveSyncEnvVar = (liveSync: boolean | undefined) =>
    getConfigEnvVars({
      routing: {
        mode: 'prefix-no-default',
        storage: {},
      },
      editor: { liveSync },
    } as unknown as Parameters<typeof getConfigEnvVars>[0]).INTLAYER_LIVE_SYNC;

  it('drops live sync from the bundle unless it is enabled', () => {
    expect(getLiveSyncEnvVar(undefined)).toBe('false');
    expect(getLiveSyncEnvVar(false)).toBe('false');
    expect(getLiveSyncEnvVar(true)).toBeUndefined();
  });
});
