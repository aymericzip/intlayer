import { Binary, type ObjectId } from 'mongodb';
import { getScreenshotCollection } from './database';
import type { ScreenshotDocument } from './types';

/** Path the screenshots are served at (`src/routes/api/screenshots`). */
const SCREENSHOT_PATH = '/api/screenshots';

/**
 * Stores the JPEG screenshot of a project, replacing the previous one.
 *
 * @param projectId - The project the screenshot belongs to.
 * @param base64Jpeg - The screenshot, as the backend scan returns it.
 * @returns The URL to show it at, versioned so a rescan bypasses caches.
 */
export const saveScreenshot = async (
  projectId: ObjectId,
  base64Jpeg: string
): Promise<string> => {
  const updatedAt = new Date();

  await (
    await getScreenshotCollection()
  ).replaceOne(
    { _id: projectId },
    {
      data: new Binary(Buffer.from(base64Jpeg, 'base64')),
      contentType: 'image/jpeg',
      updatedAt,
    },
    { upsert: true }
  );

  return `${SCREENSHOT_PATH}/${projectId.toHexString()}?v=${updatedAt.getTime()}`;
};

export const findScreenshot = async (
  projectId: ObjectId
): Promise<ScreenshotDocument | null> =>
  (await getScreenshotCollection()).findOne({ _id: projectId });

export const deleteScreenshot = async (projectId: ObjectId): Promise<void> => {
  await (await getScreenshotCollection()).deleteOne({ _id: projectId });
};
