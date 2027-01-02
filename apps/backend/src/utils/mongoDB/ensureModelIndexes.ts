import { logger } from '@logger';

/** MongoDB `IndexOptionsConflict`: the keys are indexed under another name. */
const INDEX_OPTIONS_CONFLICT_CODE = 85;

/** The part of a Mongoose model its indexes are checked with. */
type IndexedModel = {
  modelName: string;
  init: () => Promise<unknown>;
  diffIndexes: () => Promise<{ toCreate: unknown[] }>;
};

/**
 * Waits for the indexes Mongoose builds on connection (`autoIndex`).
 *
 * An index created by hand, with the keys and options of the schema but
 * another name, does the same work: it is kept, and only logged.
 *
 * @throws The MongoDB error when an index of the schema has no equivalent.
 */
export const ensureModelIndexes = async (
  model: IndexedModel
): Promise<void> => {
  try {
    await model.init();
  } catch (error) {
    const { code, message } = error as { code?: number; message: string };

    if (code !== INDEX_OPTIONS_CONFLICT_CODE) throw error;

    // Mongoose goes on after a refused index, so only real gaps are left here
    const { toCreate } = await model.diffIndexes();

    if (toCreate.length > 0) throw error;

    logger.warn(
      `MongoDB index of ${model.modelName} kept under its existing name - ${message}`
    );
  }
};
