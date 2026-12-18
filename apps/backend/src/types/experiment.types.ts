import type { FlagValue } from '@intlayer/types/flag';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';
import type { FlagAudienceData } from './flag.types';
import type { Organization } from './organization.types';
import type { Project } from './project.types';
import type { User } from './user.types';

/** Lifecycle of an experiment. */
export type ExperimentStatus =
  | 'draft'
  | 'running'
  | 'paused'
  | 'completed'
  | 'archived';

/** One branch of an experiment. */
export type ExperimentArmData = {
  value: FlagValue;
  weight: number;
  isControl: boolean;
};

/** Conversion measured by an experiment. */
export type ExperimentGoalData = {
  key: string;
  kind: 'event' | 'page';
  urlPattern?: string;
  metric: 'conversion' | 'value';
  isPrimary: boolean;
};

/** Change recorded in the history of an experiment. */
export type ExperimentHistoryEntryData = {
  id: string;
  at: Date;
  userId?: string;
  kind: 'status' | 'weights' | 'allocation' | 'content' | 'promotion';
  from?: string;
  to?: string;
  target?: string;
};

/** Experiment of a project environment, as stored. */
export type ExperimentData = {
  key: string;
  name: string;
  hypothesis?: string;
  /** Code flag or content flag the experiment drives. */
  flagKey: string;
  status: ExperimentStatus;
  arms: ExperimentArmData[];
  audience?: FlagAudienceData;
  /** Share (0..1) of the eligible audience that enters the experiment. */
  allocation: number;
  /** Mutual exclusion group. */
  layer?: string;
  goals: ExperimentGoalData[];
  minimumDetectableEffect: number;
  maxDurationDays?: number;
  startedAt?: Date;
  pausedAt?: Date;
  completedAt?: Date;
  winnerValue?: FlagValue;
  promotion?: { liveAt?: Date; contentAt?: Date };
  /** Revision of each linked target when the experiment started. */
  contentRevisionsAtStart: Record<string, string>;
  history: ExperimentHistoryEntryData[];
  projectId: Project['id'];
  organizationId: Organization['id'];
  /** `null` for production. */
  environmentId: Types.ObjectId | null;
  creatorId: User['id'];
};

export type Experiment = ExperimentData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

/** Experiment as returned by the API: the history has its own route. */
export type ExperimentAPI = Omit<ObjectIdToString<Experiment>, 'history'>;

export type ExperimentSchema = RenameId<Experiment>;
export type ExperimentModelType = Model<Experiment>;
export type ExperimentDocument = Document<unknown, {}, Experiment> & Experiment;
