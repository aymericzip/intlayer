import { describe, expect, mock, test } from 'bun:test';
import {
  readDockerHubPages,
  updateDockerHubPages,
  validateDockerHubPage,
} from './update-docker-hub-pages.ts';

const page = { name: 'cms-all', description: 'Short', content: '# Page' };
const credentials = { username: 'intlayer', token: 'secret-token' };

describe('readDockerHubPages', () => {
  test('returns a page within the Docker Hub limits for every image', () => {
    const pages = readDockerHubPages();

    expect(pages.map(({ name }) => name)).toEqual([
      'cms-all',
      'cms-backend',
      'cms-frontend',
    ]);
    pages.forEach(validateDockerHubPage);
  });
});

describe('validateDockerHubPage', () => {
  test('measures the limits in bytes', () => {
    expect(() =>
      validateDockerHubPage({ ...page, description: 'é'.repeat(51) })
    ).toThrow('100 bytes');
    expect(() =>
      validateDockerHubPage({ ...page, content: 'é'.repeat(12_501) })
    ).toThrow('25000 bytes');
  });
});

describe('updateDockerHubPages', () => {
  test('logs in, then replaces the page', async () => {
    const fetchRequest = mock(async (_url: string, _options: RequestInit) =>
      Response.json({ access_token: 'access' })
    );

    await updateDockerHubPages({ ...credentials, pages: [page], fetchRequest });

    const [login, update] = fetchRequest.mock.calls;
    expect(login![0]).toBe('https://hub.docker.com/v2/auth/token');
    expect(update![0]).toBe(
      'https://hub.docker.com/v2/repositories/intlayer/cms-all/'
    );
    expect(update![1].method).toBe('PATCH');
    expect(new Headers(update![1].headers).get('Authorization')).toBe(
      'Bearer access'
    );
    expect(JSON.parse(String(update![1].body))).toEqual({
      description: 'Short',
      full_description: '# Page',
    });
  });

  test('explains a token without the required scope', async () => {
    const fetchRequest = mock(async (url: string, _options: RequestInit) =>
      url.endsWith('/auth/token')
        ? Response.json({ access_token: 'access' })
        : new Response('', { status: 403 })
    );

    expect(
      updateDockerHubPages({ ...credentials, pages: [page], fetchRequest })
    ).rejects.toThrow('Read, Write, Delete');
  });
});
