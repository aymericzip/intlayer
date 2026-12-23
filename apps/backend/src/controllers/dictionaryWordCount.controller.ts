import type {
  DictionaryRoutes,
  DictionaryWordCount,
} from '@intlayer/backend-contract/dictionary';
import {
  countWordsFromDictionaries,
  filterAccessibleDictionaryIds,
} from '@services/dictionaryWordCount.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';

/**
 * POST /api/dictionary/word-count
 * Counts the words of the requested dictionaries that belong to the user's
 * projects (e.g. to estimate a translation mission).
 */
export const countDictionaryWords = async (
  request: ContractRequest<DictionaryRoutes['countDictionaryWords']>,
  reply: FastifyReply
): Promise<void> => {
  const user = request.session?.user;

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'USER_NOT_AUTHENTICATED'
    );
  }

  const { dictionaryIds, locale } = request.body;

  try {
    const accessibleDictionaryIds = await filterAccessibleDictionaryIds(
      dictionaryIds,
      String(user.id)
    );
    const wordCount = await countWordsFromDictionaries(
      accessibleDictionaryIds,
      locale
    );

    return reply.send(
      formatResponse<DictionaryWordCount>({
        data: { dictionaryIds: accessibleDictionaryIds, wordCount },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
