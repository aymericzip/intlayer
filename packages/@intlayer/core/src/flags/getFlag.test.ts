import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const liveSyncConfiguration = vi.hoisted(() => ({
  current: {} as { enabled?: boolean; url?: string },
}));

vi.mock('@intlayer/config/built', () => ({
  get liveContent() {
    return liveSyncConfiguration.current;
  },
}));

const flagDefinitions = vi.hoisted(() => ({
  current: {} as Record<string, unknown>,
}));

// Values written in the bundle at build time
vi.mock('@intlayer/entry/flags', () => {
  const buildValues = { beta: false, copy: 'default' };

  return {
    getFlags: () => buildValues,
    getFlagDefinitions: () => flagDefinitions.current,
  };
});

/** Lets the pending promise callbacks run. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Loads a fresh `getFlag` module: its store is a process singleton. */
const loadGetFlag = async () => {
  vi.resetModules();

  return import('./getFlag');
};

describe('getFlag on a server', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ ETag: '"k2x9"' }),
        json: async () => ({ flags: { beta: true }, dictionaries: {} }),
      }))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serves the build values, then those of the live server', async () => {
    liveSyncConfiguration.current = {
      enabled: true,
      url: 'http://localhost:4000',
    };
    const { getFlag } = await loadGetFlag();

    expect(getFlag('beta')).toBe(false);
    await flushPromises();

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:4000/_intlayer/state',
      expect.anything()
    );
    expect(getFlag('beta')).toBe(true);
  });

  it('keeps the build values for a component render', async () => {
    liveSyncConfiguration.current = {
      enabled: true,
      url: 'http://localhost:4000',
    };
    const { getFlag, getHydrationFlags } = await loadGetFlag();

    getFlag('beta');
    await flushPromises();

    expect(getFlag('beta')).toBe(true);
    expect(getHydrationFlags()).toEqual({ beta: false, copy: 'default' });
  });

  it('never requests the live server without live sync', async () => {
    liveSyncConfiguration.current = { enabled: false };
    const { getFlag } = await loadGetFlag();

    getFlag('beta');
    await flushPromises();

    expect(fetch).not.toHaveBeenCalled();
    expect(getFlag('beta')).toBe(false);
  });
});

describe('getFlag with rules', () => {
  afterEach(() => {
    flagDefinitions.current = {};
    liveSyncConfiguration.current = {};
  });

  it('applies the rules for the visitor of the request', async () => {
    flagDefinitions.current = {
      beta: {
        rules: [{ kind: 'target', when: { locales: ['fr'] }, value: true }],
      },
    };
    const { getFlag, getFlags } = await loadGetFlag();
    const { setFlagContextResolver } = await import('./flagContext');

    expect(getFlag('beta')).toBe(false);

    setFlagContextResolver(() => ({ locale: 'fr' }));

    expect(getFlag('beta')).toBe(true);
    expect(getFlags()).toEqual({ beta: true, copy: 'default' });
    expect(getFlags()).toBe(getFlags());

    setFlagContextResolver(undefined);
  });

  it('keeps one identity per visitor when reads alternate', async () => {
    flagDefinitions.current = {
      beta: {
        rules: [{ kind: 'target', when: { locales: ['fr'] }, value: true }],
      },
    };
    const { getVisitorFlags, getDecidedHydrationFlags } = await loadGetFlag();

    const visitorValues = getVisitorFlags({ locale: 'fr' });
    const hydrationValues = getDecidedHydrationFlags();

    expect(visitorValues).toEqual({ beta: true, copy: 'default' });
    expect(hydrationValues).toEqual({ beta: false, copy: 'default' });
    expect(getVisitorFlags({ locale: 'fr' })).toBe(visitorValues);
    expect(getDecidedHydrationFlags()).toBe(hydrationValues);
  });

  it('keeps one identity per set of values when reads alternate', async () => {
    flagDefinitions.current = {
      beta: {
        rules: [{ kind: 'target', when: { locales: ['fr'] }, value: true }],
      },
    };
    const { decideFlagValues } = await loadGetFlag();
    const transferredValues = { beta: false };
    const liveValues = { beta: false, promo: true };

    const hydrationFlags = decideFlagValues(transferredValues, {});
    const visitorFlags = decideFlagValues(liveValues, { locale: 'fr' });

    expect(decideFlagValues(transferredValues, {})).toBe(hydrationFlags);
    expect(decideFlagValues(liveValues, { locale: 'fr' })).toBe(visitorFlags);
  });

  it('reports the experiment that decided', async () => {
    flagDefinitions.current = {
      copy: {
        rules: [
          {
            kind: 'experiment',
            experiment: 'copy-test',
            arms: [{ value: 'default' }, { value: 'urgent' }],
          },
        ],
      },
    };
    const { getFlagDecision } = await loadGetFlag();

    expect(
      getFlagDecision('copy', { visitorId: 'visitor-1' })?.experiment
    ).toBe('copy-test');
    expect(getFlagDecision('copy')?.experiment).toBeUndefined();
  });

  it('lists the experiments the visitor takes part in', async () => {
    flagDefinitions.current = {
      copy: {
        rules: [
          {
            kind: 'experiment',
            experiment: 'copy-test',
            arms: [{ value: 'default' }, { value: 'urgent' }],
          },
        ],
      },
    };
    const { getExperimentParticipations, getFlagDecision } =
      await loadGetFlag();
    const decision = getFlagDecision('copy', { visitorId: 'visitor-1' });

    expect(getExperimentParticipations({ visitorId: 'visitor-1' })).toEqual([
      { experimentKey: 'copy-test', variant: String(decision?.value) },
    ]);
    // Without a visitor id, nobody enters the experiment
    expect(getExperimentParticipations()).toEqual([]);
    // A forced arm is never measured
    expect(
      getExperimentParticipations({
        visitorId: 'visitor-1',
        forced: { copy: 'urgent' },
      })
    ).toEqual([]);
  });

  it('applies the rules received from intlayer live before the build ones', async () => {
    flagDefinitions.current = {
      copy: { content: { dictionaries: ['checkout-cta'] } },
    };
    const { getFlagDecision, getFlagDefinitions } = await loadGetFlag();
    const { applyLiveState } = await import('../live/liveStore');

    applyLiveState({
      flagDefinitions: {
        copy: {
          rules: [
            {
              kind: 'experiment',
              experiment: 'cms-copy-test',
              arms: [{ value: 'urgent' }],
            },
          ],
          content: { tables: ['post'] },
        },
      },
    });

    expect(getFlagDefinitions().copy).toEqual({
      rules: [
        {
          kind: 'experiment',
          experiment: 'cms-copy-test',
          arms: [{ value: 'urgent' }],
        },
      ],
      content: { dictionaries: ['checkout-cta'], tables: ['post'] },
    });
    expect(getFlagDefinitions()).toBe(getFlagDefinitions());
    expect(getFlagDecision('copy', { visitorId: 'visitor-1' })).toMatchObject({
      value: 'urgent',
      experiment: 'cms-copy-test',
    });
  });

  it('maps a dictionary to the variant its flag serves', async () => {
    flagDefinitions.current = {
      copy: { content: { dictionaries: ['checkout-cta'] } },
    };
    const { getDictionaryFlagVariant, getDictionaryFlagKey } =
      await loadGetFlag();

    expect(getDictionaryFlagKey('checkout-cta')).toBe('copy');
    expect(getDictionaryFlagVariant('checkout-cta', { copy: 'urgent' })).toBe(
      'urgent'
    );
    expect(
      getDictionaryFlagVariant('checkout-cta', { copy: 'default' })
    ).toBeUndefined();
    expect(
      getDictionaryFlagVariant('other', { copy: 'urgent' })
    ).toBeUndefined();
  });

  it('gives a table the variant its flag serves to the visitor', async () => {
    flagDefinitions.current = {
      copy: {
        rules: [{ kind: 'target', when: { locales: ['fr'] }, value: 'urgent' }],
        content: { tables: ['post'] },
      },
    };
    const { getVisitorTableFlagVariant } = await loadGetFlag();

    expect(getVisitorTableFlagVariant('post', { locale: 'fr' })).toBe('urgent');
    expect(
      getVisitorTableFlagVariant('post', { locale: 'en' })
    ).toBeUndefined();
    expect(
      getVisitorTableFlagVariant('author', { locale: 'fr' })
    ).toBeUndefined();
  });

  it('does not resolve the visitor without any rule', async () => {
    flagDefinitions.current = {};
    const { getFlags } = await loadGetFlag();
    const { setFlagContextResolver } = await import('./flagContext');
    const resolveContext = vi.fn(() => ({ visitorId: 'visitor-1' }));
    setFlagContextResolver(resolveContext);

    expect(getFlags()).toEqual({ beta: false, copy: 'default' } as never);
    expect(resolveContext).not.toHaveBeenCalled();

    setFlagContextResolver(undefined);
  });
});
