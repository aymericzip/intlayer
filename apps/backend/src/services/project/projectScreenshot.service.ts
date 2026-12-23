import { logger } from '@logger';
import {
  deleteScreenshot,
  uploadScreenshot,
} from '@services/project/screenshotStorage.service';
import { isPublicHttpUrl } from '@utils/isPublicUrl';
import { guardPageRequests } from '@utils/puppeteer/guardPageRequests';
import { launchBrowser } from '@utils/puppeteer/launchBrowser';

/**
 * Takes a screenshot of the given URL and uploads it to R2.
 * Returns the public image URL, or null on failure.
 */
export const takeAndUploadProjectScreenshot = async (
  applicationUrl: string,
  projectId: string
): Promise<string | null> => {
  const browser = await launchBrowser({ pipe: false, dumpio: false });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    // Redirects and subresources must not reach the internal network either
    await guardPageRequests(page);
    await page.goto(applicationUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('body', { timeout: 10000 });
    await page
      .waitForNetworkIdle({ idleTime: 1000, timeout: 10000 })
      .catch(() => {});

    const screenshotBuffer = (await page.screenshot({
      type: 'jpeg',
      quality: 30,
    })) as Buffer;

    await page.close();

    return await uploadScreenshot(screenshotBuffer, applicationUrl, projectId);
  } catch (err) {
    logger.error(
      `[projectScreenshot] Failed to screenshot ${applicationUrl}: ${err}`
    );
    return null;
  } finally {
    await browser.close();
  }
};

/**
 * Refreshes the screenshot for a project's applicationURL if it changed.
 * Returns the new imageUrl, or the existing one if unchanged / no URL.
 */
export const refreshProjectScreenshotIfChanged = async ({
  newApplicationUrl,
  previousApplicationUrl,
  existingImageUrl,
  projectId,
}: {
  newApplicationUrl?: string;
  previousApplicationUrl?: string;
  existingImageUrl?: string;
  projectId: string;
}): Promise<string | undefined> => {
  if (!newApplicationUrl) return existingImageUrl;
  if (newApplicationUrl === previousApplicationUrl) return existingImageUrl;
  if (!(await isPublicHttpUrl(newApplicationUrl))) return existingImageUrl;

  const imageUrl = await takeAndUploadProjectScreenshot(
    newApplicationUrl,
    projectId
  );

  // If the URL changed and there was an old screenshot for a different URL, clean it up
  if (
    existingImageUrl &&
    previousApplicationUrl &&
    newApplicationUrl !== previousApplicationUrl
  ) {
    deleteScreenshot(existingImageUrl).catch(() => {});
  }

  return imageUrl ?? existingImageUrl;
};

/**
 * Captures the application URL again, whether or not it changed.
 * The storage key is deterministic, so a version query is appended to bypass
 * the cached (or missing) previous image. Returns null when the capture fails.
 */
export const regenerateProjectScreenshot = async (
  applicationUrl: string,
  projectId: string
): Promise<string | null> => {
  if (!(await isPublicHttpUrl(applicationUrl))) return null;

  const imageUrl = await takeAndUploadProjectScreenshot(
    applicationUrl,
    projectId
  );

  if (!imageUrl) return null;

  return `${imageUrl}?v=${Date.now()}`;
};
