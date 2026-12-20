import { FetcherError } from '@intlayer/api';
import type { Dictionary } from '@intlayer/types/dictionary';

/** Point to the exact declaration when Studio no longer recognizes its ID. */
export const formatPushError = (
  { key, id, filePath }: Dictionary,
  error: unknown
) => {
  if (
    error instanceof FetcherError &&
    error.code === 'DICTIONARY_NOT_FOUND' &&
    id
  ) {
    const source = filePath || 'the corresponding .content.* file';
    return [
      `Cannot push "${key}" (DICTIONARY_NOT_FOUND). Studio could not find a dictionary with ID "${id}".`,
      `Check that you are using the correct Studio project. To recreate this dictionary, remove the "id" field from ${source} and run "intlayer dic push" again.`,
    ].join('\n');
  }

  return `Error pushing dictionary ${key}: ${error}`;
};
