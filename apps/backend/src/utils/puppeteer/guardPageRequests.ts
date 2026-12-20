import { logger } from '@logger';
import { createPublicUrlChecker } from '@utils/isPublicUrl';
import type { HTTPRequest, Page } from 'puppeteer';

/** Schemes served without a network request. */
const LOCAL_SCHEME_PATTERN = /^(?:data|blob):/;

/**
 * Intercepts every request of a page and aborts those that would reach a
 * non-public address (SSRF prevention): navigations and redirects, but also
 * the scripts, frames and fetches the scanned page starts itself.
 *
 * @param page - The page, before its first navigation.
 * @param shouldSkip - Extra requests to abort (e.g. heavy resources).
 */
export const guardPageRequests = async (
  page: Page,
  shouldSkip: (request: HTTPRequest) => boolean = () => false
): Promise<void> => {
  const isPublicRequestUrl = createPublicUrlChecker();

  const handleRequest = async (request: HTTPRequest): Promise<void> => {
    const requestUrl = request.url();

    if (shouldSkip(request)) {
      await request.abort();
      return;
    }

    if (LOCAL_SCHEME_PATTERN.test(requestUrl)) {
      await request.continue();
      return;
    }

    if (!(await isPublicRequestUrl(requestUrl))) {
      logger.warn(`[guardPageRequests] Blocked request to ${requestUrl}`);
      await request.abort();
      return;
    }

    await request.continue();
  };

  await page.setRequestInterception(true);
  page.on('request', (request) => {
    handleRequest(request).catch(() => {
      /* request already handled */
    });
  });
};
