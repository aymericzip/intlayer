import { getTechnologyGlobalNames } from '@intlayer/engine/scan';
import type { Page } from 'puppeteer';

/** What a page downloaded since the tracking started. */
export type PageResponses = {
  /** Content of the same-origin JavaScript files, by URL. */
  scripts: Map<string, string>;
  requestUrls: string[];
  /** Total size of the response bodies, in bytes. */
  totalSize: number;
};

/** Signals only a live page exposes. */
export type RuntimeSignals = {
  globals: string[];
  globalVersions: Record<string, string>;
  storageKeys: string[];
};

/** Longest wait for the bodies still downloading once the page is loaded. */
const PENDING_BODIES_TIMEOUT_MS = 5_000;

/**
 * Records the responses of a page.
 *
 * @param page - The page, before its first navigation.
 * @param origin - Origin whose scripts are kept: third-party ones (analytics,
 * CDN) cause false positives.
 * @param pendingBodiesTimeout - Longest wait for unfinished bodies, in ms.
 * @returns A function that waits for the responses received so far. Bodies that
 * never end (event streams, streamed fetches) are left out.
 */
export const trackPageResponses = (
  page: Page,
  origin: string,
  pendingBodiesTimeout = PENDING_BODIES_TIMEOUT_MS
): (() => Promise<PageResponses>) => {
  const responses: PageResponses = {
    scripts: new Map(),
    requestUrls: [],
    totalSize: 0,
  };
  const pendingResponses: Promise<void>[] = [];

  page.on('response', (response) => {
    const readResponse = async (): Promise<void> => {
      const responseUrl = response.url();
      responses.requestUrls.push(responseUrl);
      if (response.status() !== 200) return;

      const contentType = response.headers()['content-type'] ?? '';
      // Stays open as long as the page: its body never ends
      if (contentType.includes('text/event-stream')) return;

      const isJavaScript =
        contentType.includes('javascript') ||
        /\.(js|mjs|cjs)(\?|$)/.test(responseUrl);

      try {
        const body = await response.buffer();
        responses.totalSize += body.length;

        if (isJavaScript && responseUrl.startsWith(origin)) {
          responses.scripts.set(responseUrl, body.toString('utf-8'));
        }
      } catch {
        /* response already consumed or aborted */
      }
    };

    pendingResponses.push(readResponse());
  });

  return async () => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      Promise.allSettled(pendingResponses),
      new Promise((resolve) => {
        timeout = setTimeout(resolve, pendingBodiesTimeout);
      }),
    ]);
    clearTimeout(timeout);

    return responses;
  };
};

/**
 * Read, in the page context, which technology globals exist and the version
 * paths they expose. Serialized by puppeteer: must stay self-contained.
 */
const readRuntimeGlobals = (
  globalNames: string[],
  versionPaths: string[]
): Omit<RuntimeSignals, 'storageKeys'> => {
  const pageWindow = window as unknown as Record<string, unknown>;
  const globalVersions: Record<string, string> = {};
  for (const versionPath of versionPaths) {
    const value = versionPath
      .split('.')
      .reduce<unknown>(
        (current, key) =>
          current && typeof current === 'object'
            ? (current as Record<string, unknown>)[key]
            : undefined,
        pageWindow
      );
    if (typeof value === 'string') globalVersions[versionPath] = value;
  }
  return {
    globals: globalNames.filter((name) => pageWindow[name] !== undefined),
    globalVersions,
  };
};

/** Reads the technology globals and the cookie names of a loaded page. */
export const readRuntimeSignals = async (
  page: Page
): Promise<RuntimeSignals> => {
  const { globals: globalNames, versionGlobals } = getTechnologyGlobalNames();
  const runtimeGlobals = await page
    .evaluate(readRuntimeGlobals, globalNames, versionGlobals)
    .catch(() => ({ globals: [], globalVersions: {} }));
  const cookies = await page.cookies().catch(() => []);

  return { ...runtimeGlobals, storageKeys: cookies.map(({ name }) => name) };
};
