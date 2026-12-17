import { getFlagDefaultValue, isValidFlagValue } from '@intlayer/core/flags';
import type {
  FlagDeclaration,
  FlagsConfig,
  FlagValue,
} from '@intlayer/types/flag';
import { FlagModel } from '@schemas/flag.schema';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type { Flag, FlagDocument } from '@/types/flag.types';

/** Project environment the flags belong to. */
export type FlagScope = {
  organizationId: Types.ObjectId;
  projectId: Types.ObjectId;
  /** `null` for production. */
  environmentId: Types.ObjectId | null;
};

/**
 * Filter of the flags of a scope. `environmentId: null` also matches a
 * missing field (production).
 *
 * @param scope - Project environment.
 */
const getScopeFilter = ({ projectId, environmentId }: FlagScope) => ({
  projectId,
  environmentId,
});

/**
 * Declaration of a stored flag, to validate a value against it.
 *
 * @param flag - Stored flag.
 */
export const getStoredFlagDeclaration = (
  flag: Pick<Flag, 'type' | 'values' | 'defaultValue'>
): FlagDeclaration =>
  flag.type === 'boolean'
    ? { type: 'boolean', default: flag.defaultValue === true }
    : {
        type: 'string',
        values: flag.values ?? [],
        default: String(flag.defaultValue),
      };

/**
 * Flags of an environment, by key.
 *
 * @param scope - Project environment.
 */
export const findFlags = async (scope: FlagScope): Promise<FlagDocument[]> =>
  await FlagModel.find(getScopeFilter(scope)).sort({ key: 1 });

/**
 * Flag of an environment by key.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @throws GenericError `FLAG_NOT_FOUND`.
 */
export const getFlagByKey = async (
  scope: FlagScope,
  key: string
): Promise<FlagDocument> => {
  const flag = await FlagModel.findOne({ ...getScopeFilter(scope), key });

  if (!flag) throw new GenericError('FLAG_NOT_FOUND', { key });

  return flag;
};

/**
 * Changes the value of a flag.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @param value - New value, valid for the declaration of the flag.
 * @param updaterId - User changing the value.
 * @throws GenericError `FLAG_NOT_FOUND`, `FLAG_VALUE_INVALID`.
 */
export const updateFlagValue = async (
  scope: FlagScope,
  key: string,
  value: FlagValue,
  updaterId: Types.ObjectId | string
): Promise<FlagDocument> => {
  const flag = await getFlagByKey(scope, key);

  if (!isValidFlagValue(getStoredFlagDeclaration(flag), value)) {
    throw new GenericError('FLAG_VALUE_INVALID', { key, value });
  }

  flag.set({ value, updaterId });

  return await flag.save();
};

/**
 * Deletes a flag.
 *
 * @param scope - Project environment.
 * @param key - Key of the flag.
 * @returns The deleted flag.
 * @throws GenericError `FLAG_NOT_FOUND`.
 */
export const deleteFlag = async (
  scope: FlagScope,
  key: string
): Promise<FlagDocument> => {
  const flag = await getFlagByKey(scope, key);

  await flag.deleteOne();

  return flag;
};

export type SyncFlagDeclarationsResult = {
  /** Every flag of the environment, after the synchronization. */
  flags: FlagDocument[];
  /** Flags created, or whose value fell back to the default. */
  changedFlags: FlagDocument[];
};

/**
 * Synchronizes the flags of an environment with the `flags` of a pushed
 * configuration (spec §6.2):
 * - a new key is created with its default value;
 * - an existing key gets the new declaration but keeps its value, unless the
 *   value is no longer valid (it then falls back to the default);
 * - a key absent from `declarations` is marked `isDeclared: false`, never
 *   deleted: another branch may still read it.
 *
 * @param scope - Project environment.
 * @param declarations - The `flags` of the configuration.
 * @param creatorId - User pushing the configuration.
 */
export const syncFlagDeclarations = async (
  scope: FlagScope,
  declarations: FlagsConfig,
  creatorId: Types.ObjectId | string
): Promise<SyncFlagDeclarationsResult> => {
  const existingFlags = await FlagModel.find(getScopeFilter(scope));
  const existingFlagsByKey = new Map(
    existingFlags.map((flag) => [flag.key, flag])
  );
  const changedFlags: FlagDocument[] = [];

  for (const [key, declaration] of Object.entries(declarations)) {
    const defaultValue = getFlagDefaultValue(declaration);
    const declarationFields = {
      type: declaration.type,
      values:
        declaration.type === 'string' ? [...declaration.values] : undefined,
      defaultValue,
      description: declaration.description,
      isDeclared: true,
    };
    const existingFlag = existingFlagsByKey.get(key);

    if (!existingFlag) {
      changedFlags.push(
        await FlagModel.create({
          ...scope,
          ...declarationFields,
          key,
          value: defaultValue,
          creatorId,
        })
      );
      continue;
    }

    const isValueStillValid = isValidFlagValue(declaration, existingFlag.value);

    existingFlag.set({
      ...declarationFields,
      ...(isValueStillValid ? {} : { value: defaultValue }),
    });
    await existingFlag.save();

    if (!isValueStillValid) changedFlags.push(existingFlag);
  }

  await FlagModel.updateMany(
    {
      ...getScopeFilter(scope),
      key: { $nin: Object.keys(declarations) },
      isDeclared: true,
    },
    { $set: { isDeclared: false } }
  );

  return { flags: await findFlags(scope), changedFlags };
};
