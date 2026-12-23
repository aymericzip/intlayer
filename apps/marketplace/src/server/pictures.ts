import { Binary, type ObjectId } from 'mongodb';
import sharp from 'sharp';
import type { ReviewerPictureKind } from '#/types/reviewer';
import { getPictureCollection } from './database';
import type { PictureDocument } from './types';

/** Image types a reviewer may upload. */
export const ALLOWED_PICTURE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

/** Largest upload accepted, before resizing. */
export const MAX_PICTURE_SIZE_BYTES = 20 * 1024 * 1024;

/** Bounding box and JPEG quality of each picture once resized. */
const RESIZE_CONFIGURATION: Record<
  ReviewerPictureKind,
  { width: number; height: number; quality: number }
> = {
  main: { width: 1280, height: 720, quality: 82 },
  cover: { width: 1500, height: 500, quality: 80 },
};

/**
 * Fits an image in the box of its kind (never upscaled) and re-encodes it as
 * JPEG.
 */
export const resizePicture = async (
  input: Uint8Array,
  kind: ReviewerPictureKind
): Promise<Buffer> => {
  const { width, height, quality } = RESIZE_CONFIGURATION[kind];

  return sharp(input)
    .rotate()
    .resize(width, height, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
};

const getPictureId = (reviewerId: ObjectId, kind: ReviewerPictureKind) =>
  `${reviewerId.toHexString()}-${kind}`;

/**
 * Resizes and stores a reviewer picture, replacing the previous one.
 *
 * @returns The served path, versioned so caches pick up the new picture.
 */
export const savePicture = async (
  reviewerId: ObjectId,
  kind: ReviewerPictureKind,
  input: Uint8Array
): Promise<string> => {
  const resized = await resizePicture(input, kind);
  const updatedAt = new Date();

  await (
    await getPictureCollection()
  ).updateOne(
    { _id: getPictureId(reviewerId, kind) },
    {
      $set: {
        reviewerId,
        kind,
        data: new Binary(resized),
        contentType: 'image/jpeg',
        updatedAt,
      },
    },
    { upsert: true }
  );

  return `/api/pictures/${reviewerId.toHexString()}/${kind}?v=${updatedAt.getTime()}`;
};

export const findPicture = async (
  reviewerId: ObjectId,
  kind: ReviewerPictureKind
): Promise<PictureDocument | null> =>
  (await getPictureCollection()).findOne({
    _id: getPictureId(reviewerId, kind),
  });

/** Deletes both pictures of a reviewer. */
export const deletePictures = async (reviewerId: ObjectId): Promise<void> => {
  await (await getPictureCollection()).deleteMany({ reviewerId });
};
