import type { AnalyticsSetupStatus } from '@intlayer/backend-contract/analytics';
import {
  getApplicationURLs,
  isFromApplicationDomain,
} from '@intlayer/config/utils';
import { logger } from '@logger';
import { ProjectModel } from '@schemas/project.schema';
import { guardPageRequests } from '@utils/puppeteer/guardPageRequests';
import { launchBrowser } from '@utils/puppeteer/launchBrowser';
import type { HTTPRequest, Page } from 'puppeteer';

/** Requests the analytics SDK sends to the backend. */
const SDK_REQUEST_PATTERN = /\/api\/(?:public\/token|analytics\/events)$/;

const NAVIGATION_TIMEOUT_MS = 30_000;

/** Time the SDK has to send its first request once the page is loaded. */
const SDK_START_TIMEOUT_MS = 15_000;

/** Resources that do not change what the SDK does. */
const SKIPPED_RESOURCE_TYPES = ['image', 'media', 'font'];

/** What the page of the application did. */
export type ObservedApplication = {
  isReachable: boolean;
  /** Origin of the page once redirects are followed. */
  origin?: string;
  /** Access key the SDK used, `undefined` when it sent nothing. */
  clientId?: string;
};

/**
 * Status of an analytics setup, from what its application did.
 *
 * @param application - Observed behaviour of the application.
 * @param applicationURLs - `auth.applicationURL` of the project.
 * @param clientIds - Access keys of the project.
 */
export const getAnalyticsSetupStatus = (
  { isReachable, origin, clientId }: ObservedApplication,
  applicationURLs: readonly string[],
  clientIds: readonly string[]
): AnalyticsSetupStatus => {
  if (!isReachable) return 'unreachable';
  if (!clientId) return 'notDetected';
  if (!clientIds.includes(clientId)) return 'unknownAccessKey';

  return isFromApplicationDomain(origin, applicationURLs)
    ? 'working'
    : 'otherDomain';
};

/** Access key sent in the body of an SDK request. */
const readClientId = (request: HTTPRequest): string | undefined => {
  try {
    const body: unknown = JSON.parse(request.postData() ?? '');
    const clientId = (body as { clientId?: unknown } | null)?.clientId;

    return typeof clientId === 'string' ? clientId : undefined;
  } catch {
    return undefined;
  }
};

const isSDKRequest = (request: HTTPRequest): boolean =>
  request.method() === 'POST' &&
  SDK_REQUEST_PATTERN.test(request.url().split('?')[0] ?? '');

/** The SDK ignores automated browsers: this page must look like a visitor. */
const hideAutomation = async (page: Page): Promise<void> => {
  const userAgent = await page.browser().userAgent();

  await page.setUserAgent({
    userAgent: userAgent.replace('HeadlessChrome', 'Chrome'),
  });
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
};

/**
 * Opens the application in a browser and waits for the SDK to send a request.
 * SDK requests are read then aborted: the check never counts as a visit.
 *
 * @param applicationURL - Public URL of the application.
 */
const observeApplication = async (
  applicationURL: string
): Promise<ObservedApplication> => {
  // Outside the try: a browser that cannot start says nothing about the site
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await hideAutomation(page);

    const detection = Promise.withResolvers<string>();

    await guardPageRequests(page, (request) => {
      if (isSDKRequest(request)) {
        const clientId = readClientId(request);
        if (clientId) detection.resolve(clientId);
        return true;
      }

      return SKIPPED_RESOURCE_TYPES.includes(request.resourceType());
    });

    const response = await page.goto(applicationURL, {
      waitUntil: 'domcontentloaded',
      timeout: NAVIGATION_TIMEOUT_MS,
    });

    if (!response?.ok()) return { isReachable: false };

    const timeout = Promise.withResolvers<undefined>();
    const timer = setTimeout(timeout.resolve, SDK_START_TIMEOUT_MS, undefined);
    const clientId = await Promise.race([detection.promise, timeout.promise]);
    clearTimeout(timer);

    return { isReachable: true, origin: new URL(page.url()).origin, clientId };
  } catch (error) {
    logger.warn(`[analyticsSetupCheck] ${applicationURL}: ${error}`);
    return { isReachable: false };
  } finally {
    await browser.close().catch(() => undefined);
  }
};

/** Running checks by project and site, so repeated clicks share one browser. */
const runningChecks = new Map<string, Promise<AnalyticsSetupStatus>>();

/**
 * Checks that the live application of a project sends analytics events, by
 * visiting it. Nothing has to be added to the application.
 *
 * @param projectId - Project to check.
 * @param url - Page of the site to check, when the application has several. Only
 * selects a declared URL, and is never visited itself.
 */
export const checkAnalyticsSetup = async (
  projectId: string,
  url?: string
): Promise<AnalyticsSetupStatus> => {
  const project = await ProjectModel.findById(projectId)
    .select(
      'configuration.editor.applicationURL configuration.editor.additionalApplicationURLs oAuth2Access.clientId'
    )
    .lean();
  const applicationURLs = getApplicationURLs(project?.configuration?.editor);
  const visitedURL =
    applicationURLs.find((applicationURL) =>
      isFromApplicationDomain(url, applicationURL)
    ) ?? applicationURLs[0];

  if (!visitedURL) return 'missingApplicationURL';

  const checkKey = `${projectId} ${visitedURL}`;
  const runningCheck = runningChecks.get(checkKey);
  if (runningCheck) return runningCheck;

  const check = observeApplication(visitedURL)
    .then((application) =>
      getAnalyticsSetupStatus(
        application,
        applicationURLs,
        (project?.oAuth2Access ?? []).map(({ clientId }) => clientId)
      )
    )
    .finally(() => runningChecks.delete(checkKey));
  runningChecks.set(checkKey, check);

  return check;
};
