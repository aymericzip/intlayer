import { describe, expect, it } from 'bun:test';
import {
  buildAuthFields,
  buildBrowserConfiguration,
  extractBrowserConfiguration,
} from './buildBrowserConfiguration';
import { buildConfigurationFields } from './buildConfigurationFields';

describe('auth credentials', () => {
  it('never infers credentials from the environment', () => {
    process.env.INTLAYER_CLIENT_ID = 'client_id_from_env';
    process.env.INTLAYER_CLIENT_SECRET = 'client_secret_from_env';

    try {
      const auth = buildAuthFields(undefined);

      expect(auth.clientId).toBeUndefined();
      expect(auth.clientSecret).toBeUndefined();
    } finally {
      delete process.env.INTLAYER_CLIENT_ID;
      delete process.env.INTLAYER_CLIENT_SECRET;
    }
  });

  it('keeps credentials undefined when the configuration comments them out', () => {
    process.env.INTLAYER_CLIENT_ID = 'client_id_from_env';
    process.env.INTLAYER_CLIENT_SECRET = 'client_secret_from_env';

    try {
      // Mirrors a configuration file where `clientId` / `clientSecret` are
      // commented out to opt out of remote dictionaries while the variables
      // stay defined in `.env` for other tooling.
      const configuration = buildConfigurationFields({
        editor: { enabled: true },
      });

      expect(configuration.auth.clientId).toBeUndefined();
      expect(configuration.auth.clientSecret).toBeUndefined();
    } finally {
      delete process.env.INTLAYER_CLIENT_ID;
      delete process.env.INTLAYER_CLIENT_SECRET;
    }
  });

  it('uses the credentials explicitly wired in the configuration', () => {
    const auth = buildAuthFields({
      clientId: 'explicit_id',
      clientSecret: 'explicit_secret',
    });

    expect(auth.clientId).toBe('explicit_id');
    expect(auth.clientSecret).toBe('explicit_secret');
  });

  it('keeps the secret out of the browser configuration', () => {
    const customConfiguration = {
      auth: { clientId: 'public_id', clientSecret: 'private_secret' },
    };

    const browserConfiguration = buildBrowserConfiguration(customConfiguration);
    const extractedConfiguration = extractBrowserConfiguration(
      buildConfigurationFields(customConfiguration)
    );

    for (const configuration of [
      browserConfiguration,
      extractedConfiguration,
    ]) {
      expect(configuration.auth.clientId).toBe('public_id');
      expect(JSON.stringify(configuration)).not.toContain('private_secret');
    }
  });

  it('keeps the first application URL as the main one', () => {
    const auth = buildAuthFields({
      applicationURL: ['https://example.com', 'https://example.cn'],
    });

    expect(auth.applicationURL).toBe('https://example.com');
    expect(auth.otherApplicationURLs).toEqual(['https://example.cn']);
    // A resolved configuration can be resolved again
    expect(buildAuthFields(auth)).toEqual(auth);
    expect(
      buildAuthFields({ applicationURL: 'https://example.com' })
    ).not.toHaveProperty('otherApplicationURLs');
  });
});
