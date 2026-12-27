// @vitest-environment node

import { describe, expect, it, vi } from 'bun:test';
import type { AstroIntegration } from 'astro';
import { intlayer } from '../index';
import { i18next, lingui, reactI18next, vueI18n } from './index';

const mockConfigSetup = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const mockBuildDone = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));

vi.mock('astro-intlayer/integration', () => ({
  configSetup: mockConfigSetup,
  buildDone: mockBuildDone,
}));

/** Runs the hooks of every integration, as Astro does. */
const runIntegrations = async (integrations: AstroIntegration[]) => {
  mockConfigSetup.mockClear();
  mockBuildDone.mockClear();

  const updateConfig = vi.fn();

  for (const { hooks } of integrations) {
    await hooks['astro:config:setup']?.({
      config: { integrations },
      updateConfig,
    } as unknown as Parameters<
      NonNullable<AstroIntegration['hooks']['astro:config:setup']>
    >[0]);
  }

  for (const { hooks } of integrations) {
    await hooks['astro:build:done']?.(
      {} as Parameters<
        NonNullable<AstroIntegration['hooks']['astro:build:done']>
      >[0]
    );
  }

  const aliases = updateConfig.mock.calls.map(
    ([config]) => config.vite.resolve.alias
  );

  return Object.assign({}, ...aliases) as Record<string, string>;
};

describe('astro-intlayer/compat', () => {
  it('sets Intlayer up and aliases the original library', async () => {
    const aliases = await runIntegrations([i18next()]);

    expect(aliases).toEqual({ i18next: '@intlayer/i18next' });
    expect(mockConfigSetup).toHaveBeenCalledTimes(1);
    expect(mockBuildDone).toHaveBeenCalledTimes(1);
  });

  it('forwards the options of the base integration', async () => {
    await runIntegrations([i18next({ navigation: true })]);

    expect(mockConfigSetup.mock.calls[0][1]).toEqual({ navigation: true });
  });

  it('sets Intlayer up once when several adapters are combined', async () => {
    const aliases = await runIntegrations([reactI18next(), vueI18n()]);

    expect(aliases).toEqual({
      'react-i18next': '@intlayer/react-i18next',
      i18next: '@intlayer/i18next',
      'vue-i18n': '@intlayer/vue-i18n',
    });
    expect(mockConfigSetup).toHaveBeenCalledTimes(1);
    expect(mockBuildDone).toHaveBeenCalledTimes(1);
  });

  it('leaves the setup to intlayer() wherever it is listed', async () => {
    await runIntegrations([i18next(), intlayer({ navigation: true })]);

    expect(mockConfigSetup).toHaveBeenCalledTimes(1);
    expect(mockConfigSetup.mock.calls[0][1]).toEqual({ navigation: true });
    expect(mockBuildDone).toHaveBeenCalledTimes(1);
  });

  // Vite applies the first alias that matches an import
  it('lists the Lingui macro subpaths before the package roots', async () => {
    const specifiers = Object.keys(await runIntegrations([lingui()]));

    expect(specifiers.indexOf('@lingui/core/macro')).toBeLessThan(
      specifiers.indexOf('@lingui/core')
    );
    expect(specifiers.indexOf('@lingui/react/macro')).toBeLessThan(
      specifiers.indexOf('@lingui/react')
    );
  });
});
