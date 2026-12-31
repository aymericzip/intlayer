import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type AIConfig,
  type AIOptions,
  type AITokenUsage,
  extractJson,
  generateText,
  toAITokenUsage,
} from '@intlayer/ai';
import type { AuditTagResultData } from '@intlayer/backend-contract/ai';
import type { ListedTagAPI } from '@intlayer/backend-contract/tag';
import { fillPromptTemplate } from '@intlayer/config/utils';
import { logger } from '@logger';
import type { Dictionary } from '@/types/dictionary.types';

export type AuditOptions = {
  dictionaries: Dictionary[];
  tag: ListedTagAPI;
  aiConfig: AIConfig;
  applicationContext?: string;
};

export type TranslateJSONResultData = AuditTagResultData & {
  tokenUsage: AITokenUsage;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// The prompt template to send to AI models
const CHAT_GPT_PROMPT = readFileSync(join(__dirname, './PROMPT.md'), 'utf-8');

export const aiDefaultOptions: AIOptions = {
  // Keep default options
};

/**
 * Audits a tag by constructing a prompt for AI models.
 * The prompt includes details about the tag and related dictionaries.
 */
export const auditTag = async ({
  dictionaries,
  tag,
  aiConfig,
  applicationContext,
}: AuditOptions): Promise<TranslateJSONResultData | undefined> => {
  // The tag itself is sent in the user message
  const prompt = fillPromptTemplate(CHAT_GPT_PROMPT, {
    applicationContext: applicationContext ?? '',
  });

  // Use the AI SDK to generate the completion
  const { text: newContent, usage } = await generateText({
    ...aiConfig,
    system: prompt,
    messages: [
      {
        role: 'user',
        content: [
          '**Tag to audit:**',
          'This is the tag that you should consider to audit:',
          JSON.stringify(tag),
        ].join('\n'),
      },
    ],
  });

  logger.info(`${usage?.totalTokens ?? 0} tokens used in the request`);

  return {
    fileContent: extractJson<AuditTagResultData['fileContent']>(newContent),
    tokenUsed: usage?.totalTokens ?? 0,
    tokenUsage: toAITokenUsage(usage),
  };
};
