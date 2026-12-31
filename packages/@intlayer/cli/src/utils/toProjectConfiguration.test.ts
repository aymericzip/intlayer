import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { toProjectConfiguration } from './toProjectConfiguration';

describe('toProjectConfiguration', () => {
  const configuration = {
    internationalization: { locales: ['en'], defaultLocale: 'en' },
    auth: {
      clientId: 'client-id',
      clientSecret: 'client-secret',
      applicationURL: 'http://localhost:3000',
      backendURL: 'https://back.example.com',
    },
    editor: { enabled: true, url: 'http://localhost:8000', port: 8000 },
    studio: {
      enabled: true,
      url: 'https://cms.example.com',
    },
    liveContent: { enabled: true },
  } as unknown as IntlayerConfig;

  it('sends the project settings under the keys the backend stores', () => {
    const projectConfiguration = toProjectConfiguration(configuration);

    expect(projectConfiguration.editor).toMatchObject({
      applicationURL: 'http://localhost:3000',
      cmsURL: 'https://cms.example.com',
    });
    expect(projectConfiguration).toMatchObject({
      studio: { backendURL: 'https://back.example.com' },
      liveContent: { enabled: true },
    });
    expect(projectConfiguration.internationalization).toEqual(
      configuration.internationalization
    );
  });

  it('never sends the access key', () => {
    const body = JSON.stringify(toProjectConfiguration(configuration));

    expect(body).not.toContain('client-secret');
    expect(body).not.toContain('client-id');
  });

  it('sends the domains of the locales with those of the analytics', () => {
    const { analytics } = toProjectConfiguration({
      ...configuration,
      routing: { domains: { en: 'example.com', zh: 'example.cn' } },
      analytics: { enabled: true, domains: ['example.cn', 'example.jp'] },
    } as unknown as IntlayerConfig);

    expect(analytics).toEqual({
      enabled: true,
      domains: ['example.com', 'example.cn', 'example.jp'],
    });
  });

  describe('analytics.auth', () => {
    const issuer = {
      jwksURL: 'https://auth.example.com/jwks',
      issuer: 'https://auth.example.com',
      audience: 'app',
    };

    it('sends the issuers as a list', () => {
      const { analytics } = toProjectConfiguration({
        ...configuration,
        analytics: { auth: { jwt: issuer } },
      } as unknown as IntlayerConfig);

      expect(analytics?.auth).toEqual({ jwt: [issuer] });
    });

    it('falls back to the issuers of the database', () => {
      const { analytics } = toProjectConfiguration({
        ...configuration,
        analytics: { enabled: true },
        database: { auth: { jwt: [issuer] } },
      } as unknown as IntlayerConfig);

      expect(analytics?.auth).toEqual({ jwt: [issuer] });
    });
  });
});
