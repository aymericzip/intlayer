import { detectTechnologies, extractResourceUrls } from '@intlayer/engine/scan';
import { logger } from '@logger';
import * as projectService from '@services/project.service';
import {
  deleteScreenshot,
  uploadScreenshot,
} from '@services/project/screenshotStorage.service';
import { isPublicHttpUrl } from '@utils/isPublicUrl';
import { guardPageRequests } from '@utils/puppeteer/guardPageRequests';
import { launchBrowser } from '@utils/puppeteer/launchBrowser';
import {
  readRuntimeSignals,
  trackPageResponses,
} from '@utils/puppeteer/pageSignals';
import type { Page } from 'puppeteer';
import type { Project } from '@/types/project.types';

/** What one load of the application URL tells about a project. */
export type ApplicationCapture = Partial<
  Pick<Project, 'imageUrl' | 'framework'>
>;

/**
 * Detected technologies stored under the id the CLI uses for them. TanStack
 * Start and Router hide React, the only UI library they are detected without.
 */
const FRAMEWORK_ALIASES: Readonly<Record<string, string>> = {
  'remix-3': 'remix',
  'tanstack-router': 'react',
  'tanstack-start': 'react',
};

/**
 * Framework of a loaded page, from its HTML, scripts and globals.
 *
 * @returns The framework id, or `undefined` when none is recognized.
 */
const detectPageFramework = async (
  page: Page,
  getPageResponses: ReturnType<typeof trackPageResponses>
): Promise<string | undefined> => {
  const { scripts, requestUrls } = await getPageResponses();
  const html = await page.content();
  const pageUrl = page.url();
  const frameworkIds = detectTechnologies({
    pageUrl,
    html,
    resourceUrls: [...extractResourceUrls(html, pageUrl), ...requestUrls],
    scripts: [...scripts.values()],
    ...(await readRuntimeSignals(page)),
  })
    .filter(({ category }) => category === 'framework')
    .map(({ id }) => id);

  // TanStack says less than the UI library detected next to it
  const frameworkId =
    frameworkIds.find((id) => !id.startsWith('tanstack-')) ?? frameworkIds[0];

  return frameworkId && (FRAMEWORK_ALIASES[frameworkId] ?? frameworkId);
};

/**
 * Opens the application URL once to take its screenshot, uploaded to R2, and
 * detect its framework. Each part is left out when it fails.
 */
const captureApplication = async (
  applicationUrl: string,
  projectId: string
): Promise<ApplicationCapture> => {
  const logFailure = (step: string) => (error: unknown) => {
    logger.error(
      `[projectScreenshot] ${step} failed for ${applicationUrl}: ${error}`
    );
    return undefined;
  };

  let browser: Awaited<ReturnType<typeof launchBrowser>> | undefined;

  try {
    browser = await launchBrowser({ pipe: false, dumpio: false });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    // Redirects and subresources must not reach the internal network either
    await guardPageRequests(page);
    const getPageResponses = trackPageResponses(
      page,
      new URL(applicationUrl).origin
    );
    const response = await page.goto(applicationUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('body', { timeout: 10000 });
    await page
      .waitForNetworkIdle({ idleTime: 1000, timeout: 10000 })
      .catch(() => {});

    const screenshot = await page.screenshot({ type: 'jpeg', quality: 30 });
    // An error page is often the one of the host, not of the application
    const framework = response?.ok()
      ? await detectPageFramework(page, getPageResponses).catch(
          logFailure('Framework detection')
        )
      : undefined;

    const imageUrl = await uploadScreenshot(
      Buffer.from(screenshot),
      applicationUrl,
      projectId
    ).catch(logFailure('Upload'));

    return { ...(imageUrl && { imageUrl }), ...(framework && { framework }) };
  } catch (error) {
    logFailure('Capture')(error);
    return {};
  } finally {
    await browser?.close().catch(logFailure('Browser close'));
  }
};

type RefreshApplicationCaptureOptions = {
  projectId: string;
  /** Application URL now saved on the project. */
  applicationUrl?: string;
  /** Project before the update. */
  previousProject?: Pick<
    Project,
    'configuration' | 'imageUrl' | 'framework'
  > | null;
  /** Framework the CLI read from `package.json`: wins over the detected one. */
  declaredFramework?: string;
};

/**
 * Whether the application URL was set or changed, so the stored screenshot and
 * framework describe another application.
 */
export const hasNewApplicationUrl = ({
  applicationUrl,
  previousProject,
}: RefreshApplicationCaptureOptions): boolean =>
  Boolean(applicationUrl) &&
  applicationUrl !== previousProject?.configuration?.editor?.applicationURL;

/**
 * Captures the application of a project and saves its screenshot and its
 * framework, when its URL changed or when one of them is still missing.
 * Never throws: the capture must not fail the update that started it.
 *
 * @returns The saved fields, empty when nothing changed.
 */
export const refreshApplicationCapture = async (
  options: RefreshApplicationCaptureOptions
): Promise<ApplicationCapture> => {
  const { projectId, applicationUrl, previousProject, declaredFramework } =
    options;
  const storedImageUrl = previousProject?.imageUrl;
  const storedFramework = declaredFramework ?? previousProject?.framework;
  const isNewUrl = hasNewApplicationUrl(options);

  if (!applicationUrl) return {};
  if (!isNewUrl && storedImageUrl && storedFramework) return {};

  try {
    if (!(await isPublicHttpUrl(applicationUrl))) return {};

    const capture = await captureApplication(applicationUrl, projectId);
    const update: ApplicationCapture = {};

    if (capture.imageUrl && (isNewUrl || !storedImageUrl)) {
      update.imageUrl = capture.imageUrl;
    }
    if (
      capture.framework &&
      !declaredFramework &&
      (isNewUrl || !storedFramework)
    ) {
      update.framework = capture.framework;
    }

    if (Object.keys(update).length === 0) return {};

    await projectService.updateProjectById(projectId, update);

    // The storage key comes from the URL: two URLs can share the same image
    if (
      update.imageUrl &&
      storedImageUrl &&
      storedImageUrl.split('?')[0] !== update.imageUrl
    ) {
      deleteScreenshot(storedImageUrl).catch(() => {});
    }

    return update;
  } catch (error) {
    logger.error(`[projectScreenshot] Refresh failed: ${error}`);
    return {};
  }
};

/**
 * Captures the application URL again, whether or not it changed.
 * The storage key is deterministic, so a version query is appended to bypass
 * the cached (or missing) previous image. Returns null when the capture fails.
 */
export const regenerateProjectScreenshot = async (
  applicationUrl: string,
  projectId: string
): Promise<(ApplicationCapture & { imageUrl: string }) | null> => {
  if (!(await isPublicHttpUrl(applicationUrl))) return null;

  const { imageUrl, framework } = await captureApplication(
    applicationUrl,
    projectId
  );

  if (!imageUrl) return null;

  return {
    imageUrl: `${imageUrl}?v=${Date.now()}`,
    ...(framework && { framework }),
  };
};
