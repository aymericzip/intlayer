import type { Types } from 'mongoose';
import type { RecordDocument } from './database.types';

/** MongoDB document copied as it is stored, without the Mongoose casts. */
export type StoredDocument = Record<string, unknown> & { _id: Types.ObjectId };

/** Record that lost its references to deleted records (`unlink` rule). */
export type UnlinkedRecord = {
  /** Record before its references were removed. */
  record: RecordDocument;
  /** Date of the removal: a later change of the record is kept. */
  unlinkedAt: Date;
};

/** Part of a deletion of database records. */
export type DeletedRecordEntry =
  | {
      type: 'deleted';
      record: RecordDocument;
      /** Schema version of the table when the record was deleted. */
      tableVersion: number;
    }
  | ({ type: 'unlinked' } & UnlinkedRecord);

/** Copies kept of each kind of deleted element. */
export type DeletedItemDocuments = {
  accessKey: StoredDocument & { clientId: string };
  environment: StoredDocument & { name: string };
  dictionary: StoredDocument & {
    key: string;
    projectIds: Types.ObjectId[];
    environmentId?: Types.ObjectId | null;
    variant?: unknown;
    item?: unknown;
    locale?: string;
  };
  tag: StoredDocument & {
    key: string;
    projectId: Types.ObjectId;
    organizationId: Types.ObjectId;
  };
  glossaryTerm: StoredDocument & { projectId: Types.ObjectId };
  flag: StoredDocument & {
    projectId: Types.ObjectId;
    environmentId: Types.ObjectId | null;
  };
  experiment: StoredDocument & {
    projectId: Types.ObjectId;
    environmentId: Types.ObjectId | null;
  };
  blogComment: StoredDocument & { parentId?: Types.ObjectId | null };
  databaseRecord: DeletedRecordEntry;
};

export type DeletedItemKind = keyof DeletedItemDocuments;

/** A deletion that can still be undone. */
export type DeletedItem = {
  kind: DeletedItemKind;
  /** Author of the deletion, the only one who may undo it. */
  userId: Types.ObjectId;
  organizationId?: Types.ObjectId | null;
  projectId?: Types.ObjectId | null;
  /** Set while a restoration runs, so that a deletion is undone once. */
  claimedAt?: Date | null;
  expiresAt: Date;
};

/** Copy of one deleted document. Stored apart: a document holds 16 MB. */
export type DeletedItemDocument = {
  deletedItemId: Types.ObjectId;
  /** Rank of the document in the deletion. */
  position: number;
  document: unknown;
  expiresAt: Date;
};
