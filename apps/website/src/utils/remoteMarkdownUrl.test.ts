import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import {
  assertSafeRemoteMarkdownUrl,
  fetchRemoteMarkdown,
} from './remoteMarkdownUrl';

const fetchSpy = spyOn(globalThis, 'fetch');

describe('assertSafeRemoteMarkdownUrl', () => {
  it.each([
    'http://example.com/a.md',
    'https://localhost/a.md',
    'https://10.0.0.1/a.md',
    'https://2130706433/a.md',
    'https://[::ffff:127.0.0.1]/a.md',
    'https://[fd00::1]/a.md',
  ])('refuses %s', (url) => {
    expect(() => assertSafeRemoteMarkdownUrl(url)).toThrow(TypeError);
  });
});

describe('fetchRemoteMarkdown', () => {
  afterEach(() => {
    fetchSpy.mockReset();
  });

  it('follows a redirect to another public address', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(null, { status: 302, headers: { location: '/b.md' } })
      )
      .mockResolvedValueOnce(new Response('# Title'));

    expect(await fetchRemoteMarkdown(new URL('https://example.com/a.md'))).toBe(
      '# Title'
    );
    expect(fetchSpy.mock.calls[1]?.[0]).toBe('https://example.com/b.md');
  });

  it('refuses a redirect to a private address', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(null, {
        status: 302,
        headers: { location: 'https://169.254.169.254/latest' },
      })
    );

    expect(
      fetchRemoteMarkdown(new URL('https://example.com/a.md'))
    ).rejects.toThrow('This host is not allowed');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
