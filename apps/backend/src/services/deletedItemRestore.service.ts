import { BlogCommentModel } from '@schemas/blogComment.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import { FlagModel } from '@schemas/flag.schema';
import { GlossaryTermModel } from '@schemas/glossaryTerm.schema';
import { ProjectModel } from '@schemas/project.schema';
import { TagModel } from '@schemas/tag.schema';
import { GenericError } from '@utils/errors';
import { type mongo, Types } from 'mongoose';
import type {
  DeletedItemDocuments,
  StoredDocument,
} from '@/types/deletedItem.types';
import type { DictionaryDocument } from '@/types/dictionary.types';
import type { FlagDocument } from '@/types/flag.types';
import type { Project } from '@/types/project.types';
import { isDuplicateKeyError } from './database/recordStore';

/** What copying and restoring need of a Mongoose model. */
type StoredModel = {
  collection: {
    find: (filter: object) => { toArray: () => Promise<unknown[]> };
    insertMany: (documents: StoredDocument[]) => Promise<unknown>;
    deleteMany: (filter: object) => Promise<unknown>;
  };
};

/** Lists of a project whose entries can be restored. */
type ProjectListField = 'oAuth2Access' | 'environments';

/** Raises the error of an element whose key, name or id was taken since. */
const throwConflict = (details: object): never => {
  throw new GenericError('DELETED_ITEM_CONFLICT', details);
};

/**
 * Reads documents as MongoDB stores them, hidden fields included.
 *
 * @param storedModel - Model of the documents.
 * @param ids - Ids of the documents.
 */
export const readStoredDocuments = async <Document extends StoredDocument>(
  storedModel: StoredModel,
  ids: (string | Types.ObjectId)[]
): Promise<Document[]> =>
  (await storedModel.collection
    .find({ _id: { $in: ids.map((id) => new Types.ObjectId(String(id))) } })
    .toArray()) as Document[];

/** Puts deleted documents back with their ids, all or none. */
const insertStoredDocuments = async (
  storedModel: StoredModel,
  documents: StoredDocument[]
): Promise<void> => {
  const ids = documents.map(({ _id }) => _id);
  const existingDocuments = await readStoredDocuments(storedModel, ids);

  if (existingDocuments.length > 0) throwConflict({ ids });

  try {
    await storedModel.collection.insertMany(documents);
  } catch (error) {
    await storedModel.collection.deleteMany({ _id: { $in: ids } });

    if (isDuplicateKeyError(error)) throwConflict({ ids });
    throw error;
  }
};

/**
 * Reads an entry of a list of a project as it is stored.
 *
 * @param projectId - Project holding the list.
 * @param field - List of the project.
 * @param entryId - Id of the entry.
 */
export const readProjectEntry = async <Document extends StoredDocument>(
  projectId: Project['id'] | string,
  field: ProjectListField,
  entryId: { toString: () => string }
): Promise<Document[]> => {
  const project = await ProjectModel.collection.findOne(
    { _id: new Types.ObjectId(String(projectId)) },
    { projection: { [field]: 1 } }
  );
  const entries = (project?.[field] ?? []) as Document[];

  return entries.filter((entry) => String(entry._id) === String(entryId));
};

/**
 * Puts an entry back in a list of a project, unless one has the same
 * identifier.
 */
const pushProjectEntry = async (
  projectId: Types.ObjectId,
  field: ProjectListField,
  entry: StoredDocument,
  conflictFilter: mongo.Filter<mongo.Document>
): Promise<void> => {
  // Native driver: Mongoose would reset the creation date of the entry
  const { modifiedCount } = await ProjectModel.collection.updateOne(
    {
      _id: projectId,
      [field]: { $not: { $elemMatch: conflictFilter } },
    },
    { $push: { [field]: entry } } as mongo.UpdateFilter<mongo.Document>
  );

  if (modifiedCount === 0) throwConflict({ projectId, id: entry._id });
};

/** Puts an access key back, with the same client id and secret. */
export const restoreAccessKey = (
  projectId: Types.ObjectId,
  accessKey: DeletedItemDocuments['accessKey']
): Promise<void> =>
  pushProjectEntry(projectId, 'oAuth2Access', accessKey, {
    clientId: accessKey.clientId,
  });

const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Puts an environment back: its content was never deleted. */
export const restoreEnvironment = (
  projectId: Types.ObjectId,
  environment: DeletedItemDocuments['environment']
): Promise<void> =>
  pushProjectEntry(projectId, 'environments', environment, {
    $or: [
      { _id: environment._id },
      // Two environments never share a name, whatever its case
      {
        name: { $regex: `^${escapeRegExp(environment.name)}$`, $options: 'i' },
      },
    ],
  });

/** Identity of a dictionary among those sharing its key. */
const getQualifiers = ({
  variant,
  item,
  locale,
}: Pick<
  DeletedItemDocuments['dictionary'],
  'variant' | 'item' | 'locale'
>): string => JSON.stringify([variant ?? null, item ?? null, locale ?? null]);

/** Puts dictionaries back, unless one was created with the same key. */
export const restoreDictionaries = async (
  dictionaries: DeletedItemDocuments['dictionary'][]
): Promise<DictionaryDocument[]> => {
  for (const dictionary of dictionaries) {
    const homonyms = await DictionaryModel.find(
      {
        key: dictionary.key,
        projectIds: { $in: dictionary.projectIds },
        environmentId: dictionary.environmentId ?? null,
      },
      { variant: 1, item: 1, locale: 1 }
    ).lean();

    if (
      homonyms.some(
        (homonym) => getQualifiers(homonym) === getQualifiers(dictionary)
      )
    ) {
      throwConflict({ key: dictionary.key });
    }
  }

  await insertStoredDocuments(DictionaryModel, dictionaries);

  return DictionaryModel.find({
    _id: { $in: dictionaries.map(({ _id }) => _id) },
  });
};

/** Puts a tag back, unless one was created with the same key. */
export const restoreTag = async (
  tag: DeletedItemDocuments['tag']
): Promise<void> => {
  const homonym = await TagModel.exists({
    key: tag.key,
    projectId: tag.projectId,
  });

  if (homonym) throwConflict({ key: tag.key });

  await insertStoredDocuments(TagModel, [tag]);
};

/** Puts a glossary term back. It is unique in the project. */
export const restoreGlossaryTerm = (
  glossaryTerm: DeletedItemDocuments['glossaryTerm']
): Promise<void> => insertStoredDocuments(GlossaryTermModel, [glossaryTerm]);

/** Puts a flag back. Its key is unique in the environment. */
export const restoreFlag = async (
  flag: DeletedItemDocuments['flag']
): Promise<FlagDocument | null> => {
  await insertStoredDocuments(FlagModel, [flag]);

  return FlagModel.findById(flag._id);
};

/** Puts an experiment back. Its key is unique in the environment. */
export const restoreExperiment = (
  experiment: DeletedItemDocuments['experiment']
): Promise<void> => insertStoredDocuments(ExperimentModel, [experiment]);

/** Puts a thread of comments back, unless the comment it answers is gone. */
export const restoreBlogComments = async (
  comments: DeletedItemDocuments['blogComment'][]
): Promise<void> => {
  // The first comment is the one deleted, the others are its replies
  const parentId = comments[0]?.parentId;

  if (parentId && !(await BlogCommentModel.exists({ _id: parentId }))) {
    throwConflict({ parentId });
  }

  await insertStoredDocuments(BlogCommentModel, comments);
};
