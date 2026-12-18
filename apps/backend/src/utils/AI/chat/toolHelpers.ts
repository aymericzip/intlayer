import { isDatabaseError } from '@intlayer/db/core';
import { AppError } from '@utils/errors';
import { z } from 'zod/mini';

/**
 * Runs the body of a chat tool. Its result, or its error, is always returned
 * as text: the model reads the error and can correct its call.
 *
 * @param work - Body of the tool.
 */
export const runTool = async (
  work: () => Promise<unknown>
): Promise<string> => {
  try {
    return JSON.stringify(await work());
  } catch (error) {
    if (error instanceof AppError) {
      return JSON.stringify({
        error: error.errorKey,
        message: error.message,
        details: error.messageDetails,
      });
    }

    if (isDatabaseError(error)) {
      return JSON.stringify({ error: error.code, message: error.message });
    }

    if (error instanceof z.core.$ZodError) {
      return JSON.stringify({
        error: 'INVALID_ARGUMENTS',
        details: error.issues.map(({ path, message }) => ({ path, message })),
      });
    }

    return JSON.stringify({
      error: 'TOOL_EXECUTION_FAILED',
    });
  }
};
