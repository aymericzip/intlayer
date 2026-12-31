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
  const getLiveSyncEnvVar = (enabled: boolean | undefined) =>
    getConfigEnvVars({
      routing: {
        mode: 'prefix-no-default',
        storage: {},
      },
      editor: {},
      liveContent: { enabled },
    } as unknown as Parameters<typeof getConfigEnvVars>[0]).INTLAYER_LIVE_SYNC;

  it('drops live sync from the bundle unless it is enabled', () => {
    expect(getLiveSyncEnvVar(undefined)).toBe('false');
    expect(getLiveSyncEnvVar(false)).toBe('false');
    expect(getLiveSyncEnvVar(true)).toBeUndefined();
  });
});

describe('getConfigEnvVars: locale storage', () => {
  it('emits both states, so bundlers can fold every test', () => {
    const envVars = getConfigEnvVars({
      routing: {
        mode: 'prefix-no-default',
        storage: { cookies: [{ name: 'INTLAYER_LOCALE' }], headers: [] },
      },
      editor: {},
    } as unknown as Parameters<typeof getConfigEnvVars>[0]);

    expect(envVars).toMatchObject({
      INTLAYER_ROUTING_STORAGE_COOKIES: 'true',
      INTLAYER_ROUTING_STORAGE_LOCALSTORAGE: 'false',
      INTLAYER_ROUTING_STORAGE_SESSIONSTORAGE: 'false',
      INTLAYER_ROUTING_STORAGE_HEADERS: 'false',
    });
  });
});

describe('getConfigEnvVars: base path', () => {
  const getBasePathEnvVar = (basePath: string | undefined) =>
    getConfigEnvVars({
      routing: { mode: 'prefix-no-default', storage: {}, basePath },
      editor: {},
    } as unknown as Parameters<typeof getConfigEnvVars>[0])
      .INTLAYER_ROUTING_BASE_PATH;

  it('drops the base path logic from the bundle unless one is set', () => {
    expect(getBasePathEnvVar(undefined)).toBe('false');
    expect(getBasePathEnvVar('')).toBe('false');
    expect(getBasePathEnvVar('/')).toBe('false');
    expect(getBasePathEnvVar('/app')).toBeUndefined();
  });
});

describe('getConfigEnvVars: device signature', () => {
  it('drops the device traits reader unless the option is on', () => {
    const getEnvVar = (deviceSignature: boolean | undefined) =>
      getConfigEnvVars({
        routing: { mode: 'prefix-no-default', storage: {} },
        editor: {},
        analytics: { deviceSignature },
      } as unknown as Parameters<typeof getConfigEnvVars>[0])
        .INTLAYER_DEVICE_SIGNATURE;

    expect(getEnvVar(undefined)).toBe('false');
    expect(getEnvVar(true)).toBeUndefined();
  });

  it('drops the shared visits unless the option is on', () => {
    const getEnvVar = (crossDomain: boolean | undefined) =>
      getConfigEnvVars({
        routing: { mode: 'prefix-no-default', storage: {} },
        editor: {},
        analytics: { crossDomain },
      } as unknown as Parameters<typeof getConfigEnvVars>[0])
        .INTLAYER_CROSS_DOMAIN;

    expect(getEnvVar(undefined)).toBe('false');
    expect(getEnvVar(true)).toBeUndefined();
  });
});

describe('getConfigEnvVars: flags', () => {
  const getFlagEnvVars = (experiments: Record<string, unknown> | undefined) => {
    const envVars = getConfigEnvVars({
      routing: { mode: 'prefix-no-default', storage: {} },
      editor: {},
      experiments,
    } as unknown as Parameters<typeof getConfigEnvVars>[0]);

    return {
      rules: envVars.INTLAYER_FLAG_RULES,
      content: envVars.INTLAYER_FLAG_CONTENT,
    };
  };

  it('drops rules and content lookups when no experiment uses them', () => {
    expect(getFlagEnvVars(undefined)).toEqual({
      rules: 'false',
      content: 'false',
    });
    expect(getFlagEnvVars({ beta: { flag: 'beta' } })).toEqual({
      rules: 'false',
      content: 'false',
    });
  });

  it('keeps each path when an experiment uses it', () => {
    expect(
      getFlagEnvVars({
        beta: {
          flag: 'beta',
          rules: [{ kind: 'rollout', percentage: 10, value: true }],
        },
        copy: { flag: 'copy', dictionaries: ['hero'] },
      })
    ).toEqual({ rules: undefined, content: undefined });
    expect(
      getFlagEnvVars({ blog: { flag: 'copy', database: ['post'] } })
    ).toMatchObject({ content: undefined });
  });
});
