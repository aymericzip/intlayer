import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import type { Flag, FlagAPI } from '@/types/flag.types';

/**
 * Maps a flag to an API response.
 *
 * @param flag - The flag to map.
 */
export const mapFlagToAPI = (flag: Flag | FlagAPI): FlagAPI => {
  const flagObject = ensureMongoDocumentToObject(flag) as Flag | FlagAPI;

  return {
    ...flagObject,
    id: String(flagObject.id),
    projectId: String(flagObject.projectId),
    organizationId: String(flagObject.organizationId),
    environmentId: flagObject.environmentId
      ? String(flagObject.environmentId)
      : null,
    creatorId: String(flagObject.creatorId),
    updaterId: flagObject.updaterId ? String(flagObject.updaterId) : undefined,
  } as FlagAPI;
};

/**
 * Maps a list of flags to an API response.
 *
 * @param flags - The flags to map.
 */
export const mapFlagsToAPI = (flags: (Flag | FlagAPI)[]): FlagAPI[] =>
  flags.map(mapFlagToAPI);
