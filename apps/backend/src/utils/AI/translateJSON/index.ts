import {
  type AIConfig,
  type AIOptions,
  AIProvider,
  type ComponentContext,
  type TranslateJSONResultData,
  translateJSON as translateJSONAI,
} from '@intlayer/ai';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import type { Tag } from '@/types/tag.types';

export type TranslateJSONOptions<T = JSON> = {
  entryFileContent: T;
  presetOutputContent: Partial<T>;
  dictionaryDescription?: string;
  entryLocale: Locale;
  outputLocale: Locale;
  tags: Tag[];
  aiConfig: AIConfig;
  mode: 'complete' | 'review';
  applicationContext?: string;
  /** Component the content was extracted from, used as translation context. */
  componentContext?: ComponentContext;
};

export { AIProvider, type TranslateJSONResultData };

export const aiDefaultOptions: AIOptions = {
  provider: AIProvider.OPENAI,
  model: 'gpt-5.6-terra',
};

/**
 * TranslateJSONs a content declaration file by constructing a prompt for AI models.
 * The prompt includes details about the project's locales, file paths of content declarations,
 * and requests for identifying issues or inconsistencies.
 */
export const translateJSON = async <T = JSON>(
  options: TranslateJSONOptions<T>
): Promise<TranslateJSONResultData<T> | undefined> => {
  const result = await translateJSONAI(options);

  if (result) {
    logger.info(`${result.tokenUsed} tokens used in the request`);
  }

  return result;
};
