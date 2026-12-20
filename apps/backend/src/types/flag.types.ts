import type { FlagDevice, FlagType, FlagValue } from '@intlayer/types/flag';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';
import type { Organization } from './organization.types';
import type { Project } from './project.types';
import type { User } from './user.types';

/** Visitors a rule applies to; an omitted criterion matches everyone. */
export type FlagAudienceData = {
  locales?: string[];
  countries?: string[];
  urlPatterns?: string[];
  devices?: FlagDevice[];
};

/** Per-visitor rule of a stored flag, tried in order before `value`. */
export type FlagRuleData =
  | { id: string; kind: 'target'; when: FlagAudienceData; value: FlagValue }
  | {
      id: string;
      kind: 'rollout';
      when?: FlagAudienceData;
      percentage: number;
      value: FlagValue;
    }
  /**
   * Placed by a running experiment, removed when it stops. Holds a copy of
   * its arms, allocation and audience, so the rule is decided on its own.
   */
  | {
      id: string;
      kind: 'experiment';
      experimentKey: string;
      arms?: { value: FlagValue; weight: number }[];
      /** Share of the eligible visitors that enter, from 0 to 100. */
      allocation?: number;
      when?: FlagAudienceData;
    };

/** Content whose variant follows the value of a flag. */
export type FlagContentData = {
  dictionaries: string[];
  tables: string[];
};

/** Feature flag of a project environment, as stored. */
export type FlagData = {
  key: string;
  type: FlagType;
  /** Allowed values of a string flag. */
  values?: string[];
  defaultValue: FlagValue;
  value: FlagValue;
  description?: string;
  /** `content`: implicit flag created in the CMS to drive a dictionary or table. */
  kind: 'code' | 'content';
  /** Content whose variant follows the value of the flag. */
  content?: FlagContentData;
  /** Per-visitor rules, tried in order before `value`. */
  rules: FlagRuleData[];
  /** Incremented on each change of `value` or `rules`. */
  revision: number;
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
