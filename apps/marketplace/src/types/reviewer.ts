import { z } from 'zod/mini';

/** 24-hex MongoDB id. */
export const objectIdSchema = z.string().check(z.regex(/^[a-fA-F0-9]{24}$/));

export const reviewerStatusSchema = z.enum(['pending', 'active', 'suspended']);

export const reviewerCategorySchema = z.enum([
  'copywriter',
  'translator',
  'proofreader',
  'technical_writer',
  'marketing',
  'seo',
]);

/** Reviewer categories, usable as values. */
export const REVIEWER_CATEGORIES = reviewerCategorySchema.options;

/** Whether a string is one of the reviewer categories. */
export const isReviewerCategory = (
  value: string
): value is z.output<typeof reviewerCategorySchema> =>
  (REVIEWER_CATEGORIES as readonly string[]).includes(value);

export const missionStatusSchema = z.enum([
  'pending',
  'accepted',
  'in_progress',
  'reviewer_review',
  'client_review',
  'completed',
  'canceled',
]);

export const reviewerPictureKindSchema = z.enum(['main', 'cover']);

const languagePairSchema = z.object({
  from: z.string().check(z.maxLength(35)),
  to: z.string().check(z.maxLength(35)),
});

/** Web address, shown as a link on the public profile. */
const webUrlSchema = z.url({ protocol: /^https?$/ }).check(z.maxLength(500));

const socialLinksSchema = z.object({
  github: z.optional(webUrlSchema),
  linkedin: z.optional(webUrlSchema),
  portfolio: z.optional(webUrlSchema),
});

const reviewerProfileBodyShape = {
  bio: z.optional(z.string().check(z.maxLength(5_000))),
  languagePairs: z.array(languagePairSchema).check(z.maxLength(50)),
  categories: z.optional(z.array(reviewerCategorySchema)),
  /** In cents. */
  pricePerHour: z.number().check(z.gte(0), z.lte(10_000_000)),
  socialLinks: z.optional(socialLinksSchema),
};

/** Body of `POST /api/reviewers` (become a reviewer). */
export const registerReviewerBodySchema = z.object(reviewerProfileBodyShape);

/** Body of `PUT /api/reviewers/me`: only these fields are editable. */
export const updateReviewerBodySchema = z.object({
  ...z.partial(z.object(reviewerProfileBodyShape)).shape,
  isHidden: z.optional(z.boolean()),
});

const dictionaryIdsSchema = z.array(objectIdSchema).check(z.maxLength(500));

export const estimateMissionBodySchema = z.object({
  dictionaryIds: dictionaryIdsSchema,
  sourceLocale: z.optional(z.string()),
  /** In cents. */
  pricePerHour: z.number().check(z.gte(0)),
});

export const createMissionBodySchema = z.object({
  reviewerId: objectIdSchema,
  dictionaryIds: z.optional(dictionaryIdsSchema),
  /** Optional: non-translation missions (ex: SEO review) have no locales. */
  sourceLocale: z.optional(z.string()),
  targetLocales: z.optional(z.array(z.string()).check(z.maxLength(200))),
  projectId: z.optional(objectIdSchema),
  notes: z.optional(z.string().check(z.maxLength(10_000))),
});

export const updateMissionStatusBodySchema = z.object({
  status: missionStatusSchema,
});

export const submitReviewBodySchema = z.object({
  rating: z.number().check(z.int(), z.gte(1), z.lte(5)),
  comment: z.optional(z.string().check(z.maxLength(5_000))),
});

export const sendMessageBodySchema = z.object({
  content: z.string().check(z.trim(), z.minLength(1), z.maxLength(10_000)),
});

export const contactReviewerBodySchema = z.object({
  message: z.string().check(z.trim(), z.minLength(1), z.maxLength(10_000)),
});

export type ReviewerStatus = z.output<typeof reviewerStatusSchema>;
export type ReviewerCategory = z.output<typeof reviewerCategorySchema>;
export type MissionStatus = z.output<typeof missionStatusSchema>;
export type ReviewerPictureKind = z.output<typeof reviewerPictureKindSchema>;
export type LanguagePair = z.output<typeof languagePairSchema>;
export type SocialLinks = z.output<typeof socialLinksSchema>;

export type RegisterReviewerBody = z.input<typeof registerReviewerBodySchema>;
export type UpdateReviewerBody = z.input<typeof updateReviewerBodySchema>;
export type EstimateMissionBody = z.input<typeof estimateMissionBodySchema>;
export type CreateMissionBody = z.input<typeof createMissionBodySchema>;
export type UpdateMissionStatusBody = z.input<
  typeof updateMissionStatusBodySchema
>;
export type SubmitReviewBody = z.input<typeof submitReviewBodySchema>;

/** Public reviewer profile (marketplace). */
export type ReviewerProfileAPI = {
  id: string;
  userId: string;
  /** Public name and avatar of the linked user. */
  name?: string;
  avatar?: string;
  bio?: string;
  mainPicture?: string;
  coverPicture?: string;
  languagePairs: LanguagePair[];
  categories: ReviewerCategory[];
  /** In cents (5000 = $50/hour). */
  pricePerHour: number;
  status: ReviewerStatus;
  totalMissions: number;
  /** 0 to 5. */
  averageRating: number;
  reviewCount: number;
  socialLinks?: SocialLinks;
  isHidden?: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Booked review/translation work. */
export type TranslationMissionAPI = {
  id: string;
  reviewerId: string;
  clientUserId: string;
  projectId?: string;
  dictionaryIds: string[];
  sourceLocale?: string;
  targetLocales: string[];
  wordCount: number;
  estimatedHours: number;
  /** Snapshot of the reviewer price at booking time, in cents. */
  pricePerHour: number;
  /** In cents. */
  totalPrice: number;
  currency: string;
  status: MissionStatus;
  notes?: string;
  completedAt?: string;
  canceledAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewerReviewAPI = {
  id: string;
  missionId: string;
  reviewerId: string;
  /** 1 to 5. */
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewerMessageAPI = {
  id: string;
  missionId: string;
  senderId: string;
  content: string;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type MissionEstimate = {
  wordCount: number;
  estimatedHours: number;
  /** In cents. */
  totalPrice: number;
  currency: string;
};

export type PriceDistributionBucket = {
  min: number;
  max: number;
  count: number;
};

export type PriceDistributionData = {
  buckets: PriceDistributionBucket[];
  globalMin: number;
  globalMax: number;
};

/** Marketplace filters, as the list and the price histogram read them. */
export type MarketplaceFilters = {
  fromLocale?: string;
  toLocale?: string;
  minRating?: number;
  /** Unknown categories are ignored by the API. */
  categories?: string[];
};

/** Marketplace list query. */
export type GetMarketplaceQuery = MarketplaceFilters & {
  page?: number;
  pageSize?: number;
  minPricePerHour?: number;
  maxPricePerHour?: number;
};

/** Envelope of every marketplace API response. */
export type ResponseData<Data> = {
  success: boolean;
  data: Data | null;
  message?: string;
  error?: { message: string };
};

/** Envelope of paginated lists. */
export type PaginatedResponse<Item> = {
  success: true;
  data: Item[];
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
};
