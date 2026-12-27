import { generateText, type SystemModelMessage } from 'ai';
import type { AIConfig, AIOptions, Messages } from './aiSdk';
import { type AITokenUsage, toAITokenUsage } from './utils/tokenUsage';

export type CustomQueryOptions = {
  messages: Messages;
  system?: string | SystemModelMessage | SystemModelMessage[];
  aiConfig: AIConfig;
};

export type CustomQueryResultData = {
  fileContent: string;
  tokenUsed: number;
  /** Same tokens, split by what providers price differently. */
  tokenUsage: AITokenUsage;
};

export const aiDefaultOptions: AIOptions = {
  model: 'gpt-6-luna',
  // Keep default options
};

/**
 * CustomQuery a content declaration file by constructing a prompt for AI models.
 * The prompt includes details about the project's locales, file paths of content declarations,
 * and requests for identifying issues or inconsistencies.
 */
export const customQuery = async ({
  messages,
  system,
  aiConfig,
}: CustomQueryOptions): Promise<CustomQueryResultData | undefined> => {
  // Use the AI SDK to generate the completion
  const { text: newContent, usage } = await generateText({
    ...aiConfig,
    system,
    messages,
  });

  return {
    fileContent: newContent,
    tokenUsed: usage?.totalTokens ?? 0,
    tokenUsage: toAITokenUsage(usage),
  };
};
