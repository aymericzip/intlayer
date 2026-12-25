import { expect, it } from 'bun:test';
import { buildConfigurationFields } from '@intlayer/config/node';
import { toProjectConfiguration } from './toProjectConfiguration';

it('keeps every domain of the application', () => {
  const { editor } = toProjectConfiguration(
    buildConfigurationFields({
      auth: { applicationURL: ['https://example.com', 'https://example.fr'] },
    })
  );

  expect(editor).toMatchObject({
    applicationURL: 'https://example.com',
    additionalApplicationURLs: ['https://example.fr'],
  });
});

it('stores the application URL under `editor`, without the access key', () => {
  const configuration = toProjectConfiguration({
    auth: {
      applicationURL: 'https://example.com',
      clientId: 'client-id',
      clientSecret: 'client-secret',
    },
    studio: { url: 'https://studio.example.com' },
  } as Parameters<typeof toProjectConfiguration>[0]);

  expect(configuration).toEqual({
    editor: {
      applicationURL: 'https://example.com',
      additionalApplicationURLs: [],
      cmsURL: 'https://studio.example.com',
    },
  });
});
