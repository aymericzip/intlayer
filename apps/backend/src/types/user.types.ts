import type { StarPromptAnswer } from '@intlayer/backend-contract/user';
import type { OmitId, RenameId } from '@utils/mongoDB/types';
import type { User as BetterAuthUser } from 'better-auth';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';

export interface UserData {
  email: string;
  name: string;
  phone?: string;
  dateOfBirth?: Date;
  image?: string;
}

export enum EmailsList {
  NEWS_LETTER = 'newsLetter',
}

/** Last answer of a user to the request to star Intlayer on GitHub. */
export type StarPromptState = {
  /** `starred` once GitHub confirmed the star. */
  answer: StarPromptAnswer | 'starred';
  answeredAt: Date;
};

export type User = OmitId<UserData & BetterAuthUser> & {
  id: Types.ObjectId;
  emailsList?: {
    [key in EmailsList]: boolean;
  };
  customerId?: string; // Stripe customer ID
  role?: string;
  lastLoginMethod?: 'email' | 'google' | 'github' | 'passkey';
  lang?: string;
  lastActiveOrganizationId?: string | null;
  lastActiveProjectId?: string | null;
  starPrompt?: StarPromptState;
  createdAt: Date;
  updatedAt: Date;
};

export type UserAPI = ObjectIdToString<Omit<User, 'provider' | 'session'>>;

export type UserSchema = RenameId<User>;
export type UserModelType = Model<User>;
export type UserDocument = Document<unknown, {}, User> & User;
