import type { GlossaryTerm } from '@intlayer/types/config';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, Types } from 'mongoose';
import type { Organization } from './organization.types';
import type { Project } from './project.types';
import type { User } from './user.types';

/** Term added in Studio, as stored. */
export type GlossaryTermData = Required<
  Pick<GlossaryTerm, 'term' | 'translate' | 'translations'>
> &
  Pick<GlossaryTerm, 'description'> & {
    /** Normalized term: unique in the project, whatever its case. */
    termKey: string;
    projectId: Project['id'];
    organizationId: Organization['id'];
    creatorId: User['id'];
  };

export type StoredGlossaryTerm = GlossaryTermData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

/** Term as answered by the API, whatever declares it. */
export type GlossaryTermAPI = {
  /** Absent for the terms of the configuration. */
  id?: string;
  source: 'configuration' | 'studio';
  term: string;
  translate: boolean;
  translations: Record<string, string>;
  description?: string;
  creatorId?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export type GlossaryTermSchema = RenameId<StoredGlossaryTerm>;
export type GlossaryTermModelType = Model<StoredGlossaryTerm>;
export type GlossaryTermDocument = Document<unknown, {}, StoredGlossaryTerm> &
  StoredGlossaryTerm;
