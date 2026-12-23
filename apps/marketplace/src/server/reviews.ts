import { ObjectId } from 'mongodb';
import type { ReviewerReviewAPI } from '#/types/reviewer';
import { getReviewCollection } from './database';
import type { ReviewDocument } from './types';

export const toReviewAPI = (review: ReviewDocument): ReviewerReviewAPI => ({
  id: review._id.toHexString(),
  missionId: review.missionId.toHexString(),
  reviewerId: review.reviewerId.toHexString(),
  rating: review.rating,
  comment: review.comment,
  createdAt: review.createdAt.toISOString(),
  updatedAt: review.updatedAt.toISOString(),
});

/** Reviews of a reviewer profile, newest first. */
export const findReviews = async (
  reviewerId: ObjectId,
  { page, pageSize }: { page: number; pageSize: number }
): Promise<{ reviews: ReviewDocument[]; totalItems: number }> => {
  const collection = await getReviewCollection();

  const [reviews, totalItems] = await Promise.all([
    collection
      .find({ reviewerId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    collection.countDocuments({ reviewerId }),
  ]);

  return { reviews, totalItems };
};

/**
 * Stores the client's review of a mission.
 *
 * @returns `null` when the mission was already reviewed.
 */
export const createReview = async (
  review: Pick<ReviewDocument, 'missionId' | 'reviewerId' | 'rating'> & {
    comment?: string;
  }
): Promise<ReviewDocument | null> => {
  const now = new Date();
  const document: ReviewDocument = {
    _id: new ObjectId(),
    ...review,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await (await getReviewCollection()).insertOne(document);
  } catch (error) {
    // Duplicate key on `missionId`: one review per mission
    if ((error as { code?: number }).code === 11000) return null;

    throw error;
  }

  return document;
};
