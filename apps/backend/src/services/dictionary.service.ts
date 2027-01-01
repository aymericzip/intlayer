import { logger } from '@logger';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { getDemoDictionaries } from '@utils/demoDictionaries';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import type { DictionaryEnvironmentFilter } from '@utils/environmentAccess';
import { GenericError } from '@utils/errors';
import type { DictionaryFilters } from '@utils/filtersAndPagination/getDictionaryFiltersAndPagination';
import { withStableOrder } from '@utils/filtersAndPagination/withStableOrder';
import {
  type DictionaryFields,
  validateDictionary,
} from '@utils/validation/validateDictionary';
import { Types } from 'mongoose';
import type {
  Dictionary,
  DictionaryData,
  DictionaryDocument,
  DictionarySourceSync,
} from '@/types/dictionary.types';
import type { Project } from '@/types/project.types';

/**
 * Casts the ids of a filter to ObjectIds: Mongoose does it for `find`, not for
 * the `$match` of an aggregation.
 */
const castFilters = (filters: DictionaryFilters): DictionaryFilters =>
  DictionaryModel.find().cast(DictionaryModel, filters) as DictionaryFilters;

/** Fields of a dictionary listed without its content. */
export type DictionarySummary = Pick<
  DictionaryDocument,
  '_id' | 'key' | 'projectIds' | 'updatedAt'
>;

/**
 * Lists every dictionary matching the filters, without its content.
 *
 * @param filters - MongoDB filter query.
 */
export const findDictionarySummaries = (
  filters: DictionaryFilters
): Promise<DictionarySummary[]> =>
  DictionaryModel.find(filters)
    .select({ key: 1, projectIds: 1, updatedAt: 1 })
    .lean<DictionarySummary[]>()
    .exec();

/**
 * Finds dictionaries based on filters and pagination options.
 * @param filters - MongoDB filter query.
 * @param skip - Number of documents to skip.
 * @param limit - Number of documents to limit.
 * @param sortOptions - Sorting options.
 * @param includeContent - Whether to include the dictionary content.
 * @returns List of dictionaries matching the filters.
 */
export const findDictionaries = async (
  filters: DictionaryFilters,
  skip = 0,
  limit = 100,
  sortOptions?: Record<string, 1 | -1>,
  includeContent = true
): Promise<DictionaryDocument[]> => {
  try {
    const dictionaries = await DictionaryModel.aggregate<DictionaryDocument>([
      // Stage 1: Match the filters
      { $match: castFilters(filters) },

      // Stage 2: Sort if provided (default handled in filter builder)
      ...(sortOptions && Object.keys(sortOptions).length > 0
        ? [{ $sort: withStableOrder(sortOptions) }]
        : []),

      // Stage 3: Skip for pagination
      { $skip: skip },

      // Stage 4: Limit the number of documents
      { $limit: limit },

      // Stage 5: Project to include/exclude content
      ...(!includeContent ? [{ $project: { content: 0 } }] : []),
    ]);

    const formattedResults = dictionaries.map(
      (result) => new DictionaryModel(result)
    );

    return formattedResults;
  } catch (error) {
    logger.error('Error fetching dictionaries:', error);
    throw error;
  }
};

/** A dictionary read with its last content version only. */
export type LatestDictionary = {
  dictionary: DictionaryDocument;
  /** Every content version, oldest first. */
  versionList: string[];
};

/**
 * Finds dictionaries with the last version of their content: the older ones
 * stay in the database, and only their names are listed.
 * @param filters - MongoDB filter query.
 * @param skip - Number of documents to skip.
 * @param limit - Number of documents to limit.
 * @param sortOptions - Sorting options.
 */
export const findLatestDictionaries = async (
  filters: DictionaryFilters,
  skip = 0,
  limit = 100,
  sortOptions: Record<string, 1 | -1> = {}
): Promise<LatestDictionary[]> => {
  const dictionaries = await DictionaryModel.aggregate<
    DictionaryDocument & { versionList: string[] }
  >([
    { $match: castFilters(filters) },
    ...(Object.keys(sortOptions).length > 0
      ? [{ $sort: withStableOrder(sortOptions) }]
      : []),
    { $skip: skip },
    { $limit: limit },
    // `$objectToArray` keeps the order the versions were added in
    {
      $set: {
        content: { $objectToArray: { $ifNull: ['$content', {}] } },
      },
    },
    {
      $set: {
        versionList: '$content.k',
        content: { $arrayToObject: { $slice: ['$content', -1] } },
      },
    },
  ]);

  return dictionaries.map(({ versionList, ...dictionary }) => ({
    dictionary: new DictionaryModel(dictionary),
    versionList,
  }));
};

/**
 * Finds a dictionary by its ID and includes the 'versions' field.
 * @param dictionaryId - The ID of the dictionary to find.
 * @returns The dictionary matching the ID with available versions.
 */
export const getDictionaryById = async (
  dictionaryId: string | Types.ObjectId
): Promise<DictionaryDocument> => {
  const id = Types.ObjectId.isValid(dictionaryId as string)
    ? new Types.ObjectId(dictionaryId as string)
    : dictionaryId;

  const dictionaries = await DictionaryModel.aggregate<DictionaryDocument>([
    // Stage 1: Match the document by ID
    { $match: { _id: id } },

    // Stage 2: Add the 'versions' field
    {
      $addFields: {
        versions: {
          $map: {
            input: { $objectToArray: '$content' },
            as: 'version',
            in: '$$version.k',
          },
        },
      },
    },
  ]);

  if (!dictionaries.length) {
    throw new GenericError('DICTIONARY_NOT_FOUND', { dictionaryId });
  }

  return new DictionaryModel(dictionaries[0]);
};

/**
 * Finds a dictionary by its ID.
 * @param dictionaryKey - The ID of the dictionary to find.
 * @returns The dictionary matching the ID.
 */
export const getDictionaryByKey = async (
  dictionaryKey: string,
  projectId: string | Types.ObjectId,
  environmentId: DictionaryEnvironmentFilter['environmentId'] | Types.ObjectId
): Promise<DictionaryDocument> => {
  const dictionaries = await getDictionariesByKeys(
    [dictionaryKey],
    projectId,
    environmentId
  );

  return dictionaries[0];
};

export const getDictionariesByKeys = async (
  dictionaryKeys: string[],
  projectId: string | Types.ObjectId,
  environmentId: DictionaryEnvironmentFilter['environmentId'] | Types.ObjectId
): Promise<DictionaryDocument[]> => {
  const dictionaries = await DictionaryModel.aggregate<DictionaryDocument>([
    // Stage 1: Match the document by key
    {
      $match: castFilters({
        key: { $in: dictionaryKeys },
        projectIds: projectId,
        environmentId,
      }),
    },

    // Stage 2: Add the 'versions' field
    {
      $addFields: {
        versions: {
          $map: {
            input: { $objectToArray: '$content' },
            as: 'version',
            in: '$$version.k',
          },
        },
      },
    },
  ]);

  if (!dictionaries) {
    throw new GenericError('DICTIONARY_NOT_FOUND', {
      dictionaryKeys,
      projectId,
    });
  }

  const formattedResults = dictionaries.map(
    (result) => new DictionaryModel(result)
  );

  return formattedResults;
};

/** What identifies a declaration of the codebase that carries no id. */
export type DictionaryDeclaration = Pick<
  DictionaryData,
  'key' | 'locale' | 'variant' | 'item'
> & { filePath: string };

/**
 * Finds the dictionary pushed from a declaration of the codebase: the same key
 * in the same file, for the same locale and variant. Message files (JSON, PO)
 * cannot hold the id of their dictionaries. A translation created in the CMS
 * has no file yet: the first one pushed adopts it.
 *
 * @returns The last updated one, or `null` when it was never pushed.
 */
export const findDeclaredDictionary = async (
  { key, filePath, locale, variant, item }: DictionaryDeclaration,
  projectId: string | Types.ObjectId,
  environmentId: string | null
): Promise<DictionaryDocument | null> =>
  // The values come from a client: `$eq` keeps them from being operators.
  // `null` also matches an unset field
  await DictionaryModel.findOne({
    projectIds: projectId,
    environmentId,
    key: { $eq: key },
    filePath: locale ? { $in: [filePath, null] } : { $eq: filePath },
    locale: { $eq: locale ?? null },
    variant: { $eq: variant ?? null },
    item: { $eq: item ?? null },
    // `null` comes last
  }).sort({ filePath: -1, updatedAt: -1 });

/**
 * Finds the dictionaries holding the locales of a key kept one file per
 * locale: the same key, variant and environment.
 *
 * @returns The last updated dictionary of each locale.
 */
export const findLocaleDictionaries = async ({
  projectIds,
  environmentId,
  key,
  variant,
  item,
}: Pick<
  Dictionary,
  'projectIds' | 'environmentId' | 'key' | 'variant' | 'item'
>): Promise<DictionaryDocument[]> => {
  const dictionaries = await DictionaryModel.find({
    projectIds: { $in: projectIds },
    environmentId: environmentId ?? null,
    key: { $eq: key },
    variant: { $eq: variant ?? null },
    item: { $eq: item ?? null },
    locale: { $ne: null },
  }).sort({ updatedAt: 1 });

  return [
    ...new Map(
      dictionaries.map((dictionary) => [dictionary.locale, dictionary])
    ).values(),
  ];
};

export const getDictionariesByTags = async (
  tags: string[],
  projectId: string | Project['id']
): Promise<DictionaryDocument[]> => {
  const dictionaries = await DictionaryModel.aggregate<DictionaryDocument>([
    // Stage 1: Match the document by tags
    {
      $match: castFilters({
        tags: { $in: tags },
        projectIds: projectId,
      }),
    },

    // Stage 2: Add the 'versions' field
    {
      $addFields: {
        versions: {
          $map: {
            input: { $objectToArray: '$content' },
            as: 'version',
            in: '$$version.k',
          },
        },
      },
    },
  ]);

  const formattedResults = dictionaries.map(
    (result) => new DictionaryModel(result)
  );

  return formattedResults;
};

/**
 * Counts the total number of dictionaries that match the filters.
 * @param filters - MongoDB filter query.
 * @returns Total number of dictionaries.
 */
export const countDictionaries = async (
  filters: DictionaryFilters
): Promise<number> => {
  const result = await DictionaryModel.countDocuments(filters);

  if (typeof result === 'undefined') {
    throw new GenericError('DICTIONARY_COUNT_FAILED', { filters });
  }

  return result;
};

/**
 * Creates a new dictionary in the database.
 * @param  dictionary - The dictionary data to create.
 * @returns The created dictionary.
 */
export const createDictionary = async (
  dictionary: DictionaryData
): Promise<DictionaryDocument> => {
  const errors = await validateDictionary(dictionary);

  if (Object.keys(errors).length > 0) {
    throw new GenericError('DICTIONARY_INVALID_FIELDS', {
      errors,
    });
  }

  return await DictionaryModel.create(dictionary);
};

/**
 * Keeps the declared fields of a dictionary update. The body of a client may
 * hold MongoDB operators (`$set`, `$unset`) or dotted paths
 * (`projectIds.0`), which would write past the project and environment checks.
 *
 * @param dictionary - Fields to update, possibly from a client.
 */
const pickDictionaryFields = (
  dictionary: Partial<Dictionary>
): Partial<Dictionary> =>
  Object.fromEntries(
    Object.entries(dictionary).filter(([field]) =>
      Object.hasOwn(DictionaryModel.schema.obj, field)
    )
  );

/** Optional fields a client removes by sending `null`. */
const CLEARABLE_FIELDS = [
  'variant',
  'item',
  'importMode',
] as const satisfies (keyof Dictionary)[];

/**
 * Updates an existing dictionary in the database by its ID. The clearable
 * fields sent as `null` are removed: filters read whether they exist.
 * @param dictionaryId - The ID of the dictionary to update.
 * @param dictionary - The updated dictionary data.
 * @returns The updated dictionary.
 */
export const updateDictionaryById = async (
  dictionaryId: string | Types.ObjectId,
  dictionary: Partial<Dictionary>
): Promise<DictionaryDocument> => {
  const dictionaryToUpdate = pickDictionaryFields(
    ensureMongoDocumentToObject(dictionary) as unknown as Partial<Dictionary>
  );

  const updatedKeys = Object.keys(dictionaryToUpdate) as DictionaryFields;
  const errors = await validateDictionary(dictionaryToUpdate, updatedKeys);

  if (Object.keys(errors).length > 0) {
    throw new GenericError('DICTIONARY_INVALID_FIELDS', {
      dictionaryId,
      errors,
    });
  }

  const clearedFields = CLEARABLE_FIELDS.filter(
    (field) => dictionaryToUpdate[field] === null
  );
  const fieldsToSet = Object.fromEntries(
    Object.entries(dictionaryToUpdate).filter(
      ([field]) => !(clearedFields as string[]).includes(field)
    )
  );

  const result = await DictionaryModel.updateOne(
    { _id: dictionaryId },
    {
      $set: fieldsToSet,
      ...(clearedFields.length > 0 && {
        $unset: Object.fromEntries(clearedFields.map((field) => [field, ''])),
      }),
    }
  );

  if (result.matchedCount === 0) {
    throw new GenericError('DICTIONARY_UPDATE_FAILED', { dictionaryId });
  }

  const updatedDictionary = await getDictionaryById(dictionaryId);

  return updatedDictionary;
};

/**
 * Records the outcome of committing CMS edits to the dictionaries source
 * files. Leaves `updatedAt` untouched: this is not a content change.
 * @param dictionaryIds - The IDs of the dictionaries.
 * @param sourceSync - The outcome to record.
 */
export const setDictionariesSourceSync = async (
  dictionaryIds: (string | Types.ObjectId)[],
  sourceSync: DictionarySourceSync
): Promise<void> => {
  if (dictionaryIds.length === 0) return;

  await DictionaryModel.updateMany(
    { _id: { $in: dictionaryIds } },
    { $set: { sourceSync } },
    { timestamps: false }
  );
};

/**
 * Deletes a dictionary from the database by its ID.
 * @param dictionaryId - The ID of the dictionary to delete.
 * @returns The result of the deletion operation.
 */
export const deleteDictionaryById = async (
  dictionaryId: string
): Promise<DictionaryDocument> => {
  const dictionary = await DictionaryModel.findByIdAndDelete(dictionaryId);

  if (!dictionary) {
    throw new GenericError('DICTIONARY_NOT_FOUND', { dictionaryId });
  }

  return dictionary;
};

/**
 * Deletes the dictionaries of a project in one operation. Ids matching no
 * dictionary of the project (already deleted, other project) are skipped.
 * @param dictionaryIds - The IDs of the dictionaries to delete.
 * @param projectId - The project the dictionaries must belong to.
 * @param environmentFilter - Environments the dictionaries must belong to.
 * @param onBeforeDelete - Called with the dictionaries before their deletion.
 * @returns The deleted dictionaries.
 */
export const deleteDictionariesByIds = async (
  dictionaryIds: string[],
  projectId: string | Types.ObjectId,
  environmentFilter: DictionaryFilters = {},
  onBeforeDelete?: (dictionaries: DictionaryDocument[]) => Promise<void>
): Promise<DictionaryDocument[]> => {
  const dictionaries = await DictionaryModel.find({
    ...environmentFilter,
    _id: { $in: dictionaryIds },
    projectIds: projectId,
  });

  if (dictionaries.length === 0) return [];

  await onBeforeDelete?.(dictionaries);
  await DictionaryModel.deleteMany({
    _id: { $in: dictionaries.map((dictionary) => dictionary._id) },
  });

  return dictionaries;
};

// Function to extract the numeric part of the version
const getVersionNumber = (version: string): number => {
  const match = version.match(/^v(\d+)$/);
  if (!match) {
    throw new Error(`Invalid version format: ${version}`);
  }
  return parseInt(match[1], 10);
};

export const incrementVersion = (dictionary: Dictionary): string => {
  const VERSION_PREFIX = 'v';

  const versions = [...(dictionary.content.keys() ?? [])];
  const lastVersion = versions[versions.length - 1];

  // Start with the next version number
  let newNumber = getVersionNumber(lastVersion) + 1;
  let newVersion = `${VERSION_PREFIX}${newNumber}`;

  // Loop until a unique version is found
  while (versions.includes(newVersion)) {
    newNumber += 1;
    newVersion = `${VERSION_PREFIX}${newNumber}`;
  }

  return newVersion;
};

/**
 * Creates demo dictionaries for a project.
 * @param projectIds - List of project IDs.
 * @param creatorId - The ID of the user creating the demo content.
 */
export const createDemoDictionaries = async (
  projectIds: string[],
  creatorId: Types.ObjectId | string
): Promise<void> => {
  const demoDictionaries = getDemoDictionaries(projectIds, creatorId);

  for (const dictionary of demoDictionaries) {
    await createDictionary(dictionary);
  }
};
