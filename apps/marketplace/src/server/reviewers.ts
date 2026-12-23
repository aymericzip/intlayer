import { type Filter, ObjectId } from 'mongodb';
import {
  type GetMarketplaceQuery,
  isReviewerCategory,
  type MarketplaceFilters,
  type PriceDistributionData,
  type RegisterReviewerBody,
  type ReviewerProfileAPI,
  type ReviewerStatus,
  type UpdateReviewerBody,
} from '#/types/reviewer';
import { getReviewerCollection } from './database';
import type { ReviewerDocument, SessionUser } from './types';

/** 24-hex string → ObjectId, `null` for anything else. */
export const parseObjectId = (id: string): ObjectId | null =>
  /^[a-fA-F0-9]{24}$/.test(id) ? new ObjectId(id) : null;

/** API shape of a profile: e-mail, locale and Stripe account stay internal. */
export const toReviewerAPI = (
  reviewer: ReviewerDocument
): ReviewerProfileAPI => ({
  id: reviewer._id.toHexString(),
  userId: reviewer.userId,
  name: reviewer.name,
  avatar: reviewer.avatar,
  bio: reviewer.bio,
  mainPicture: reviewer.mainPicture,
  coverPicture: reviewer.coverPicture,
  languagePairs: reviewer.languagePairs,
  categories: reviewer.categories,
  pricePerHour: reviewer.pricePerHour,
  status: reviewer.status,
  totalMissions: reviewer.totalMissions,
  averageRating: Math.round(reviewer.averageRating * 10) / 10,
  reviewCount: reviewer.reviewCount,
  socialLinks: reviewer.socialLinks,
  isHidden: reviewer.isHidden,
  createdAt: reviewer.createdAt.toISOString(),
  updatedAt: reviewer.updatedAt.toISOString(),
});

/** Listed profiles only: validated and not hidden by their owner. */
const PUBLIC_FILTER: Filter<ReviewerDocument> = {
  status: 'active',
  isHidden: { $ne: true },
};

const buildFilter = ({
  fromLocale,
  toLocale,
  minRating,
  categories,
  minPricePerHour,
  maxPricePerHour,
}: GetMarketplaceQuery): Filter<ReviewerDocument> => {
  const filter: Filter<ReviewerDocument> = { ...PUBLIC_FILTER };

  if (fromLocale || toLocale) {
    filter.languagePairs = {
      $elemMatch: {
        ...(fromLocale && { from: fromLocale }),
        ...(toLocale && { to: toLocale }),
      },
    };
  }

  if (minRating !== undefined) filter.averageRating = { $gte: minRating };

  if (minPricePerHour !== undefined || maxPricePerHour !== undefined) {
    filter.pricePerHour = {
      ...(minPricePerHour !== undefined && { $gte: minPricePerHour }),
      ...(maxPricePerHour !== undefined && { $lte: maxPricePerHour }),
    };
  }

  const knownCategories = categories?.filter(isReviewerCategory);

  if (knownCategories?.length) filter.categories = { $in: knownCategories };

  return filter;
};

/** Listed profiles matching the filters, best rated first. */
export const findMarketplaceReviewers = async (
  query: GetMarketplaceQuery,
  { page, pageSize }: { page: number; pageSize: number }
): Promise<{ reviewers: ReviewerDocument[]; totalItems: number }> => {
  const collection = await getReviewerCollection();
  const filter = buildFilter(query);

  const [reviewers, totalItems] = await Promise.all([
    collection
      .find(filter)
      .sort({ averageRating: -1, totalMissions: -1, _id: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  return { reviewers, totalItems };
};

/** Price histogram of the listed profiles matching the filters. */
export const findPriceDistribution = async (
  filters: MarketplaceFilters,
  bucketCount = 20
): Promise<PriceDistributionData> => {
  const collection = await getReviewerCollection();
  const results = await collection
    .aggregate<{ _id: { min: number; max: number }; count: number }>([
      { $match: buildFilter(filters) },
      {
        $bucketAuto: {
          groupBy: '$pricePerHour',
          buckets: bucketCount,
          output: { count: { $sum: 1 } },
        },
      },
    ])
    .toArray();

  const buckets = results.map((result) => ({
    min: result._id.min,
    max: result._id.max,
    count: result.count,
  }));

  return {
    buckets,
    globalMin: buckets[0]?.min ?? 0,
    globalMax: buckets.at(-1)?.max ?? 500,
  };
};

/** Every profile with the given status (all when omitted), newest first. */
export const findReviewersForAdmin = async (
  status: ReviewerStatus | undefined,
  { page, pageSize }: { page: number; pageSize: number }
): Promise<{ reviewers: ReviewerDocument[]; totalItems: number }> => {
  const collection = await getReviewerCollection();
  const filter: Filter<ReviewerDocument> = status ? { status } : {};

  const [reviewers, totalItems] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  return { reviewers, totalItems };
};

export const findReviewerById = async (
  reviewerId: ObjectId
): Promise<ReviewerDocument | null> =>
  (await getReviewerCollection()).findOne({ _id: reviewerId });

/** Every listed profile id with its last change, for the sitemap. */
export const findReviewerDates = async (): Promise<
  { id: string; updatedAt: Date }[]
> => {
  const reviewers = await (
    await getReviewerCollection()
  )
    .find(PUBLIC_FILTER, { projection: { _id: 1, updatedAt: 1 } })
    .toArray();

  return reviewers.map((reviewer) => ({
    id: reviewer._id.toHexString(),
    updatedAt: reviewer.updatedAt,
  }));
};

/** The user's name, e-mail, avatar and locale, as copied on their profile. */
const getIdentity = (
  user: SessionUser
): Pick<ReviewerDocument, 'name' | 'email' | 'avatar' | 'locale'> => ({
  name: user.name,
  email: user.email,
  avatar: user.image,
  locale: user.locale,
});

/**
 * The user's profile, its copy of their name, e-mail and avatar refreshed
 * from the session when it changed.
 */
export const findReviewerOfUser = async (
  user: SessionUser
): Promise<ReviewerDocument | null> => {
  const collection = await getReviewerCollection();
  const reviewer = await collection.findOne({ userId: user.id });

  if (!reviewer) return null;

  const identity = getIdentity(user);
  const isOutdated = (Object.keys(identity) as (keyof typeof identity)[]).some(
    (field) => identity[field] !== reviewer[field]
  );

  if (!isOutdated) return reviewer;

  return (
    (await collection.findOneAndUpdate(
      { _id: reviewer._id },
      { $set: identity },
      { returnDocument: 'after' }
    )) ?? reviewer
  );
};

/** Only the profile id of a user, without refreshing their identity. */
export const findReviewerIdOfUser = async (
  userId: string
): Promise<ObjectId | null> => {
  const reviewer = await (
    await getReviewerCollection()
  ).findOne({ userId }, { projection: { _id: 1 } });

  return reviewer?._id ?? null;
};

/**
 * Creates the user's profile, pending validation by an admin.
 *
 * @returns `null` when the user already has one.
 */
export const createReviewer = async (
  user: SessionUser,
  {
    bio,
    languagePairs,
    categories,
    pricePerHour,
    socialLinks,
  }: RegisterReviewerBody
): Promise<ReviewerDocument | null> => {
  const now = new Date();
  const reviewer: ReviewerDocument = {
    _id: new ObjectId(),
    userId: user.id,
    ...getIdentity(user),
    bio,
    languagePairs,
    categories: categories ?? [],
    pricePerHour,
    socialLinks,
    status: 'pending',
    totalMissions: 0,
    averageRating: 0,
    reviewCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await (await getReviewerCollection()).insertOne(reviewer);
  } catch (error) {
    // Duplicate key on `userId`: the user registered meanwhile
    if ((error as { code?: number }).code === 11000) return null;

    throw error;
  }

  return reviewer;
};

/** Applies the editable fields (and the given internal ones) to a profile. */
export const updateReviewer = async (
  reviewerId: ObjectId,
  update: UpdateReviewerBody &
    Partial<Pick<ReviewerDocument, 'status' | 'mainPicture' | 'coverPicture'>>
): Promise<ReviewerDocument | null> => {
  const changes = Object.fromEntries(
    Object.entries(update).filter(([, value]) => value !== undefined)
  );

  return (await getReviewerCollection()).findOneAndUpdate(
    { _id: reviewerId },
    { $set: { ...changes, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
};

export const deleteReviewer = async (reviewerId: ObjectId): Promise<void> => {
  await (await getReviewerCollection()).deleteOne({ _id: reviewerId });
};

export const incrementMissionCount = async (
  reviewerId: ObjectId
): Promise<void> => {
  await (
    await getReviewerCollection()
  ).updateOne(
    { _id: reviewerId },
    { $inc: { totalMissions: 1 }, $set: { updatedAt: new Date() } }
  );
};

/**
 * Adds a rating to the profile's average, in one atomic update. The stored
 * average is not rounded: the next one is computed from it, so a rounding
 * would be repeated until new ratings no longer move the average.
 */
export const addRating = async (
  reviewerId: ObjectId,
  rating: number
): Promise<void> => {
  await (
    await getReviewerCollection()
  ).updateOne({ _id: reviewerId }, [
    {
      $set: {
        averageRating: {
          $divide: [
            {
              $add: [{ $multiply: ['$averageRating', '$reviewCount'] }, rating],
            },
            { $add: ['$reviewCount', 1] },
          ],
        },
        reviewCount: { $add: ['$reviewCount', 1] },
        updatedAt: '$$NOW',
      },
    },
  ]);
};
