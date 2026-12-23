import type { Binary, ObjectId } from 'mongodb';
import type { ProjectStatus, ScanDetails } from '#/utils/projectActions/types';

/** A showcased project, as stored. */
export type ProjectDocument = {
  _id: ObjectId;
  title: string;
  description: string;
  /** `/api/screenshots/<id>?v=…`, or an older absolute URL */
  imageUrl: string;
  logoUrl?: string;
  websiteUrl: string;
  githubUrl?: string | null;
  tags: string[];
  /** Ids of the users who upvoted */
  upvoters: string[];
  /** Ids of the users who downvoted */
  downvoters: string[];
  isOpenSource: boolean;
  createdAt: Date;
  intlayerVersion?: string;
  libsUsed: string[];
  packageDetails: Record<string, string>;
  lastScanDate?: Date;
  scanDetails?: ScanDetails;
  /** Id of the user who submitted the project */
  owner: string;
  status: ProjectStatus;
};

/** JPEG screenshot of a project, keyed by the project id. */
export type ScreenshotDocument = {
  _id: ObjectId;
  data: Binary;
  contentType: string;
  updatedAt: Date;
};

/** The signed-in user, as the backend reports it. */
export type SessionUser = {
  id: string;
  name?: string;
  email?: string;
};

/** Votes of a project, with the user's own vote. */
export type VoteResult = {
  upvotes: number;
  isUpVoted: boolean;
  downvotes: number;
  isDownVoted: boolean;
};
