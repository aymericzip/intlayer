import type { Binary, ObjectId } from 'mongodb';
import type {
  LanguagePair,
  MissionStatus,
  ReviewerCategory,
  ReviewerPictureKind,
  ReviewerStatus,
  SocialLinks,
} from '#/types/reviewer';

/**
 * Reviewer profile. The user's name, e-mail and locale are copied from the
 * session (refreshed on each visit of the owner), so the marketplace never
 * reads the backend's user collection.
 */
export type ReviewerDocument = {
  _id: ObjectId;
  /** Backend user id. */
  userId: string;
  name?: string;
  email?: string;
  avatar?: string;
  locale?: string;
  bio?: string;
  /** Served path of the main picture (`/api/pictures/…`). */
  mainPicture?: string;
  coverPicture?: string;
  languagePairs: LanguagePair[];
  categories: ReviewerCategory[];
  /** In cents. */
  pricePerHour: number;
  status: ReviewerStatus;
  totalMissions: number;
  averageRating: number;
  reviewCount: number;
  socialLinks?: SocialLinks;
  isHidden?: boolean;
  /** Stripe Connect account, never sent to clients. */
  stripeAccountId?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type MissionDocument = {
  _id: ObjectId;
  reviewerId: ObjectId;
  /** Backend user id of the client. */
  clientUserId: string;
  clientName?: string;
  clientEmail?: string;
  projectId?: string;
  dictionaryIds: string[];
  sourceLocale?: string;
  targetLocales: string[];
  wordCount: number;
  estimatedHours: number;
  pricePerHour: number;
  totalPrice: number;
  currency: string;
  status: MissionStatus;
  notes?: string;
  completedAt?: Date;
  canceledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type ReviewDocument = {
  _id: ObjectId;
  missionId: ObjectId;
  reviewerId: ObjectId;
  rating: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type MessageDocument = {
  _id: ObjectId;
  missionId: ObjectId;
  /** Backend user id of the sender. */
  senderId: string;
  content: string;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type PictureDocument = {
  /** `<reviewerId>-<kind>` */
  _id: string;
  reviewerId: ObjectId;
  kind: ReviewerPictureKind;
  data: Binary;
  contentType: string;
  updatedAt: Date;
};

/** The signed-in user, as the backend session describes them. */
export type SessionUser = {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  locale?: string;
};
