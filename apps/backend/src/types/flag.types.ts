import type { FlagType, FlagValue } from '@intlayer/types/flag';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';
import type { Organization } from './organization.types';
import type { Project } from './project.types';
import type { User } from './user.types';

/** Feature flag of a project environment, as stored. */
export type FlagData = {
  key: string;
  type: FlagType;
  /** Allowed values of a string flag. */
  values?: string[];
  defaultValue: FlagValue;
  value: FlagValue;
  description?: string;
  /** `false` once the key is gone from the last pushed configuration. */
  isDeclared: boolean;
  projectId: Project['id'];
  organizationId: Organization['id'];
  /** `null` for production. */
  environmentId: Types.ObjectId | null;
  creatorId: User['id'];
  /** Last user to change `value`. */
  updaterId?: User['id'];
};

export type Flag = FlagData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type FlagAPI = ObjectIdToString<Flag>;

export type FlagSchema = RenameId<Flag>;
export type FlagModelType = Model<Flag>;
export type FlagDocument = Document<unknown, {}, Flag> & Flag;
