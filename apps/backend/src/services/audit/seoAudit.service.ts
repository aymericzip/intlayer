import {
  type BundleChunkInput,
  extractScriptUrls,
  runScanChecks,
  type ScanEvent,
} from '@intlayer/engine/scan';
import { logger } from '@logger';
import { fetchThroughPublicProxy, isPublicHttpUrl } from '@utils/isPublicUrl';
import { guardPageRequests } from '@utils/puppeteer/guardPageRequests';
import { launchBrowser } from '@utils/puppeteer/launchBrowser';
import {
  readRuntimeSignals,
  trackPageResponses,
} from '@utils/puppeteer/pageSignals';
import type { Browser, HTTPRequest, Page } from 'puppeteer';
import type { AuditData, AuditEvent } from './types';

const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119 Safari/537.36';
const FETCH_TIMEOUT_MS = 15_000;

/** Resource types never needed by the audit. */
const SKIPPED_RESOURCE_TYPES = new Set([
  'image',
  'media',
  'font',
  'websocket',
  'eventsource',
]);

const gotoWithRetries = async (
  page: Page,
  url: string,
  signal?: AbortSignal,
  attempts = 3
) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });

      if (!response) {
        throw new Error(`Failed to get a response from ${url}`);
      }

      const status = response.status();
      logger.info(`[gotoWithRetries] Status: ${status} for ${url}`);
      if (status >= 400) throw new Error(`HTTP ${status} on ${url}`);

      await page.waitForSelector('body', { timeout: 10000 });

      await page
        .waitForNetworkIdle({ idleTime: 1000, timeout: 10000 })
        .catch(() => {
          /* ok if it doesn't fully idle */
        });

      return response;
    } catch (error) {
      // The browser is closed on abort: retrying would only fail again.
      signal?.throwIfAborted();
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        continue;
      }
      throw lastError;
    }
  }
};

/** Map an engine {@link ScanEvent} to the SSE {@link AuditEvent} shape. */
const toAuditEvent = ({ type, status, details }: ScanEvent): AuditEvent => ({
  type: type as AuditEvent['type'],
  status,
  data: {
    successDetails: details?.success,
    warningsDetails: details?.warning,
    errorsDetails: details?.error,
  } as AuditData,
});

/** Heavy resources the audit does not need, and non-http(s) schemes. */
const isSkippedRequest = (request: HTTPRequest): boolean =>
  SKIPPED_RESOURCE_TYPES.has(request.resourceType()) ||
  !/^https?:/.test(request.url());

/** Non-http(s) schemes: a screenshot needs the images and fonts. */
const isNonHttpRequest = (request: HTTPRequest): boolean =>
  !/^https?:/.test(request.url());

/** Size of the screenshot, a 16:9 crop of the top of the page. */
const SCREENSHOT_CLIP = { x: 0, y: 0, width: 1280, height: 720 } as const;

export type SingleAuditOptions = {
  /**
   * Called with a JPEG screenshot of the page, taken on the same page load.
   * Loads the page's images and fonts, which the audit skips otherwise.
   */
  onScreenshot?: (screenshot: Buffer) => void;
  /** Closes the browser and rejects the audit once aborted. */
  signal?: AbortSignal;
};

/**
 * Audit a single page: render it with puppeteer, then run the shared
 * `@intlayer/engine/scan` checks (the same ones as `intlayer scan`), streaming
 * every step through `onEvent`.
 */
export const runSingleAudit = async (
  targetUrl: string,
  onEvent: (event: AuditEvent) => void,
  { onScreenshot, signal }: SingleAuditOptions = {}
): Promise<{ events: AuditEvent[] }> => {
  let browser: Browser | undefined;
  const events: AuditEvent[] = [];

  const closeBrowser = async () => {
    const openedBrowser = browser;
    browser = undefined;
    await openedBrowser?.close();
  };
  const handleAbort = () => {
    closeBrowser().catch((error: unknown) =>
      logger.warn(`[runSingleAudit] Browser close failed: ${error}`)
    );
  };
  signal?.addEventListener('abort', handleAbort, { once: true });

  const handleEvent = (event: AuditEvent) => {
    events.push(event);
    onEvent(event);
  };

  try {
    signal?.throwIfAborted();
    const origin = new URL(targetUrl).origin;

    handleEvent({
      progress: 10,
      message: 'Checking domain and parsing root page...',
    });

    browser = await launchBrowser();
    signal?.throwIfAborted();
    const page = await browser.newPage();

    await page.setUserAgent({
      userAgent: USER_AGENT,
      platform: 'Linux',
      userAgentMetadata: {
        brands: [{ brand: 'Google Chrome', version: '119' }],
        platform: 'Linux',
        mobile: false,
        platformVersion: '119',
        architecture: 'x86',
        model: 'Linux',
      },
    });
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });
    await page.setViewport({ width: 1280, height: 800 });

    await guardPageRequests(
      page,
      onScreenshot ? isNonHttpRequest : isSkippedRequest
    );

    // Only same-origin scripts are scanned: third-party ones contain locale-like
    // keys that cause false positives.
    const getPageResponses = trackPageResponses(page, origin);

    page.on('requestfailed', (request) =>
      logger.warn(
        `[requestfailed] ${request.url()} ${request.failure()?.errorText}`
      )
    );
    page.on('pageerror', (error) => logger.error(`[pageerror] ${error}`));

    await gotoWithRetries(page, targetUrl, signal);
    const { scripts, requestUrls, totalSize } = await getPageResponses();

    const html = await page.content();
    logger.info(`[runSingleAudit] Page loaded. Content length: ${html.length}`);

    const mainBundleUrls = new Set(extractScriptUrls(html, targetUrl));
    const chunks: BundleChunkInput[] = Array.from(scripts.entries()).map(
      ([url, content]) => ({
        url,
        isMainBundle: mainBundleUrls.has(url),
        content,
      })
    );

    const runtimeSignals = await readRuntimeSignals(page);

    if (onScreenshot) {
      const screenshot = await page
        .screenshot({ type: 'jpeg', quality: 70, clip: SCREENSHOT_CLIP })
        .catch((error: unknown) => {
          logger.warn(`[runSingleAudit] Screenshot failed: ${error}`);
          return undefined;
        });
      if (screenshot) onScreenshot(Buffer.from(screenshot));
    }

    // The page is fully captured: free the browser before the network checks.
    await closeBrowser();

    await runScanChecks(
      {
        targetUrl,
        html,
        chunks,
        totalPageSize: totalSize,
        requestUrls,
        runtimeSignals,
      },
      (event) => handleEvent(toAuditEvent(event)),
      {
        userAgent: USER_AGENT,
        timeoutMs: FETCH_TIMEOUT_MS,
        shouldFetchUrl: isPublicHttpUrl,
        fetchUrl: fetchThroughPublicProxy,
        signal,
        onProgress: (progress, message) => handleEvent({ progress, message }),
        onPageInfo: ({ metadata, locales, routing, technologies }) =>
          handleEvent({
            domainData: {
              ...metadata,
              discoveredLocales: locales,
              routing,
              technologies,
            },
          }),
      }
    );

    handleEvent({ progress: 100, message: 'Audit completed' });

    return { events };
  } catch (error: unknown) {
    signal?.throwIfAborted();
    handleEvent({ globalError: (error as Error).message });
    throw error;
  } finally {
    signal?.removeEventListener('abort', handleAbort);
    await closeBrowser();
  }
};
