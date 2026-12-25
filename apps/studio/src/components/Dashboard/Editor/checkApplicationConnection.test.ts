import { afterEach, expect, it, vi } from 'bun:test';
import { checkApplicationConnection } from './checkApplicationConnection';

const APPLICATION_URL = 'https://app.example.com';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('does not need the application to allow the origin of the studio', async () => {
  const fetchMock = vi.fn(async () => new Response());
  vi.stubGlobal('fetch', fetchMock);

  expect(await checkApplicationConnection(APPLICATION_URL)).toEqual({
    isRunning: true,
  });
  expect(fetchMock).toHaveBeenCalledWith(APPLICATION_URL, {
    method: 'HEAD',
    mode: 'no-cors',
  });
});

it('reports an application which does not answer', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    })
  );

  expect(await checkApplicationConnection(APPLICATION_URL)).toEqual({
    isRunning: false,
    errorMessage: 'Failed to fetch',
  });
});
