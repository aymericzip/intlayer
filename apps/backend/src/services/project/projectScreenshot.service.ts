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
import { isS3Configured } from '@utils/s3/s3Client';
import type { Page } from 'puppeteer';
import type { Project } from '@/types/project.types';

/** Age from which a visit of the project captures its application again. */
const CAPTURE_MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000;

/** Delay between two attempts while the project has no screenshot. */
const MISSING_CAPTURE_RETRY_DELAY_MS = 10 * 60 * 1000;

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
 *
 * @param options.skipErrorPage - Capture nothing when the application answers
 * an error, to keep the stored screenshot.
 */
const captureApplication = async (
  applicationUrl: string,
  projectId: string,
  { skipErrorPage = false }: { skipErrorPage?: boolean } = {}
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

    if (skipErrorPage && !response?.ok()) return {};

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

/**
 * Adds a version to the URL of a screenshot. A new capture overwrites the file
 * of the previous one, which browsers would otherwise keep showing.
 */
const withCacheBypass = (imageUrl: string): string =>
  `${imageUrl}?v=${Date.now()}`;

/**
 * Deletes the stored screenshot once another one replaced it. The storage key
 * comes from the URL: two URLs can share the same file, which is then kept.
 */
const deleteReplacedScreenshot = (
  storedImageUrl: string | undefined,
  imageUrl: string
): void => {
  if (!storedImageUrl) return;
  if (storedImageUrl.split('?')[0] === imageUrl.split('?')[0]) return;

  deleteScreenshot(storedImageUrl).catch(() => {});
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

    await projectService.updateProjectById(projectId, {
      ...update,
      ...(update.imageUrl && { applicationCheckedAt: new Date() }),
      ...(update.framework && { isFrameworkDeclared: false }),
    });

    if (update.imageUrl) {
      deleteReplacedScreenshot(storedImageUrl, update.imageUrl);
    }

    return update;
  } catch (error) {
    logger.error(`[projectScreenshot] Refresh failed: ${error}`);
    return {};
  }
};

/**
 * Captures the application of a visited project again when its screenshot is
 * missing or older than two days. The new screenshot replaces the stored one;
 * the framework is replaced too, unless the CLI declared it. An application
 * that does not answer keeps what is stored.
 * Never throws: a visit must not fail because of it.
 *
 * @returns The screenshot and the framework of the project, new or stored.
 */
export const refreshVisitedApplication = async (
  project: Pick<
    Project,
    'id' | 'configuration' | 'imageUrl' | 'framework' | 'isFrameworkDeclared'
  >
): Promise<ApplicationCapture> => {
  const { imageUrl, framework, isFrameworkDeclared } = project;
  const projectId = String(project.id);
  const applicationUrl = project.configuration?.editor?.applicationURL;
  const storedCapture: ApplicationCapture = {
    ...(imageUrl && { imageUrl }),
    ...(framework && { framework }),
  };

  if (!applicationUrl) return storedCapture;

  // The screenshot could not be stored and the framework is already known
  if (framework && !isS3Configured()) return storedCapture;

  try {
    const maxAge = imageUrl
      ? CAPTURE_MAX_AGE_MS
      : MISSING_CAPTURE_RETRY_DELAY_MS;
    const isClaimed = await projectService.claimApplicationCheck(
      projectId,
      new Date(Date.now() - maxAge)
    );

    if (!isClaimed || !(await isPublicHttpUrl(applicationUrl))) {
      return storedCapture;
    }

    const capture = await captureApplication(applicationUrl, projectId, {
      skipErrorPage: true,
    });
    const update: ApplicationCapture = {
      ...(capture.imageUrl && {
        imageUrl: withCacheBypass(capture.imageUrl),
      }),
      ...(capture.framework &&
        !(framework && isFrameworkDeclared) && {
          framework: capture.framework,
        }),
    };

    if (Object.keys(update).length === 0) return storedCapture;

    // The visitor changed nothing: `updatedAt` stays
    await projectService.updateProjectById(projectId, update, {
      timestamps: false,
    });

    if (update.imageUrl) deleteReplacedScreenshot(imageUrl, update.imageUrl);

    return { ...storedCapture, ...update };
  } catch (error) {
    logger.error(`[projectScreenshot] Visit refresh failed: ${error}`);
    return storedCapture;
  }
};

/**
 * Captures the application URL again, whether or not it changed.
 * Returns null when the capture fails.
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
    imageUrl: withCacheBypass(imageUrl),
    ...(framework && { framework }),
  };
};
