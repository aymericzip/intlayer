import { expect, it } from 'bun:test';
import { toProjectConfiguration } from './toProjectConfiguration';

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
      cmsURL: 'https://studio.example.com',
    },
  });
});
