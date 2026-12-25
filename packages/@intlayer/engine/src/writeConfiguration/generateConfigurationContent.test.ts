import { describe, expect, it } from 'bun:test';
import { BUILT_CONFIG_KEYS } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { generateConfigurationContent } from './generateConfigurationContent';

/**
 * Minimal configuration stub. Only a subset of sections carry values; the
 * generator must still emit a named export for every {@link BUILT_CONFIG_KEYS}
 * entry (undefined ones included) so the aliased `@intlayer/config/built`
 * import never hits a `MISSING_EXPORT` error.
 */
const configuration = {
  internationalization: { locales: ['en'], defaultLocale: 'en' },
  editor: { enabled: false },
  analytics: { enabled: true },
  studio: { backendURL: 'https://api.example.com' },
} as unknown as IntlayerConfig;

describe('generateConfigurationContent', () => {
  it('emits a named ESM export for every canonical built config key', () => {
    const content = generateConfigurationContent(configuration, 'esm');

    for (const key of BUILT_CONFIG_KEYS) {
      expect(content).toContain(`const ${key} = `);
    }
    expect(content).toContain(`export { ${BUILT_CONFIG_KEYS.join(', ')} };`);
  });

  it('emits a CommonJS export assignment for every canonical built config key', () => {
    const content = generateConfigurationContent(configuration, 'cjs');

    for (const key of BUILT_CONFIG_KEYS) {
      expect(content).toContain(`module.exports.${key} = ${key};`);
    }
    expect(content).not.toContain('export {');
  });

  it('exposes only the Studio section in both module formats', () => {
    for (const format of ['esm', 'cjs'] as const) {
      const content = generateConfigurationContent(configuration, format);

      expect(content).toContain(
        `const studio = ${JSON.stringify(configuration.studio, null, 2)};`
      );
      expect(content).not.toContain('const cms =');
    }
  });

  it('serializes provided section values as JSON', () => {
    const content = generateConfigurationContent(configuration, 'esm');

    expect(content).toContain(
      `const analytics = ${JSON.stringify(configuration.analytics, null, 2)};`
    );
  });

  it('emits `undefined` for absent optional sections without throwing', () => {
    const content = generateConfigurationContent(configuration, 'esm');

    // `schemas` and `plugins` are absent from the stub; they must still be
    // declared and exported so consumers importing them do not break.
    expect(content).toContain('const schemas = undefined;');
    expect(content).toContain('const plugins = undefined;');
  });

  it('never emits `auth.clientSecret` nor `ai.apiKey`, in either module format', () => {
    const withCredentials = {
      ...configuration,
      auth: {
        clientId: 'public_client_id',
        clientSecret: 'confidential_client_secret',
      },
      ai: { provider: 'openai', apiKey: 'confidential_ai_key' },
    } as unknown as IntlayerConfig;

    for (const format of ['esm', 'cjs'] as const) {
      const content = generateConfigurationContent(withCredentials, format);

      // The generated file is inlined by client bundles and served whole by
      // dev servers, so the secrets must be absent by value *and* by key — a
      // `"clientSecret": null` placeholder would still tell an attacker the
      // project has CMS credentials.
      expect(content).not.toContain('confidential_client_secret');
      expect(content).not.toContain('clientSecret');
      expect(content).not.toContain('confidential_ai_key');
      expect(content).not.toContain('apiKey');

      // The public project key is still needed in the browser: the analytics
      // SDK exchanges it for a short-lived ingest token.
      expect(content).toContain('public_client_id');
      expect(content).toContain('"provider": "openai"');
    }
  });

  it('keeps the other application URLs out of the browser', () => {
    const content = generateConfigurationContent(
      {
        ...configuration,
        auth: {
          applicationURL: 'https://example.com',
          additionalApplicationURLs: ['https://example.fr'],
        },
      } as unknown as IntlayerConfig,
      'esm'
    );

    expect(content).toContain('https://example.com');
    expect(content).not.toContain('https://example.fr');
  });

  it('leaves the source configuration object untouched', () => {
    const withCredentials = {
      ...configuration,
      auth: { clientSecret: 'confidential_client_secret' },
      ai: { apiKey: 'confidential_ai_key' },
    } as unknown as IntlayerConfig;

    generateConfigurationContent(withCredentials, 'esm');

    expect(withCredentials.auth.clientSecret).toBe(
      'confidential_client_secret'
    );
    expect(withCredentials.ai?.apiKey).toBe('confidential_ai_key');
  });
});
