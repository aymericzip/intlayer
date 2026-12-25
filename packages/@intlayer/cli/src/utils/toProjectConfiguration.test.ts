import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { checkConfigConsistency } from './checkConfigConsistency';
import {
  toProjectConfiguration,
  withAdditionalApplicationURLs,
} from './toProjectConfiguration';

describe('toProjectConfiguration', () => {
  const configuration = {
    internationalization: { locales: ['en'], defaultLocale: 'en' },
    auth: {
      clientId: 'client-id',
      clientSecret: 'client-secret',
      applicationURL: 'http://localhost:3000',
      additionalApplicationURLs: ['https://example.fr'],
    },
    editor: { enabled: true, url: 'http://localhost:8000', port: 8000 },
    studio: {
      enabled: true,
      url: 'https://cms.example.com',
      backendURL: 'https://back.example.com',
    },
    liveContent: { enabled: true },
  } as unknown as IntlayerConfig;

  it('sends the project settings under the keys the backend stores', () => {
    const projectConfiguration = toProjectConfiguration(configuration);

    expect(projectConfiguration.editor).toMatchObject({
      applicationURL: 'http://localhost:3000',
      additionalApplicationURLs: ['https://example.fr'],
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

  it('sends an empty list to clear the removed URLs', () => {
    const { editor } = toProjectConfiguration({
      ...configuration,
      auth: { applicationURL: 'https://example.com' },
    });

    expect(editor?.additionalApplicationURLs).toEqual([]);
  });

  it('detects a list added since the last push', () => {
    const { editor } = toProjectConfiguration(configuration);
    const {
      additionalApplicationURLs: _additionalApplicationURLs,
      ...storedEditor
    } = editor ?? {};

    expect(() =>
      checkConfigConsistency(
        withAdditionalApplicationURLs({ editor: storedEditor }),
        { editor }
      )
    ).toThrow('additionalApplicationURLs');
  });
});
