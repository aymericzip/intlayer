/**
 * Normalizes a `url` query value (trim, strip wrapping quotes).
 */
export const normalizeUrlQueryValue = (raw: string): string =>
  raw.trim().replace(/^["']+|["']+$/g, '');

const PRIVATE_IPV4 =
  /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|169\.254\.)/;

/**
 * Validates a remote URL for server-side markdown fetch (SSRF mitigation).
 * Allows only https, blocks localhost / obvious private hosts.
 */
export const assertSafeRemoteMarkdownUrl = (input: string): URL => {
  const normalized = normalizeUrlQueryValue(input);
  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    throw new TypeError('Invalid URL');
  }

  if (url.protocol !== 'https:') {
    throw new TypeError('Only https URLs are supported');
  }

  const host = url.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    // IPv6 literals: `[::1]`, private ranges and IPv4-mapped addresses
    host.startsWith('[') ||
    host.endsWith('.localhost') ||
    host.endsWith('.local')
  ) {
    throw new TypeError('This host is not allowed');
  }

  if (PRIVATE_IPV4.test(host)) {
    throw new TypeError('This host is not allowed');
  }

  return url;
};

/** Upper bound on the remote fetch, so a stalled host cannot hang the render. */
const REMOTE_MARKDOWN_TIMEOUT_MS = 20_000;

const MAX_REDIRECTS = 5;

/**
 * Downloads a remote markdown document. Redirects are followed by hand, so
 * each target passes the same checks: a public host could otherwise redirect
 * the server to a private one.
 */
export const fetchRemoteMarkdown = async (source: URL): Promise<string> => {
  const signal = AbortSignal.timeout(REMOTE_MARKDOWN_TIMEOUT_MS);
  let url = source;

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount++) {
    const response = await fetch(url.toString(), {
      cache: 'no-store',
      headers: { Accept: 'text/markdown, text/plain, */*' },
      redirect: 'manual',
      signal,
    });
    const location = response.headers.get('location');

    if (response.status >= 300 && response.status < 400 && location) {
      url = assertSafeRemoteMarkdownUrl(new URL(location, url).toString());
      continue;
    }

    if (!response.ok) {
      throw new Error(`Failed to load markdown (${response.status})`);
    }

    return response.text();
  }

  throw new Error('Failed to load markdown (too many redirects)');
};
