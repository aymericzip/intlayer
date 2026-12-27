import { fillPromptTemplate } from '@intlayer/config/utils';
import { generateText, Output } from 'ai';
import { readAsset } from 'utils:asset';
import { z } from 'zod/mini';
import type { AIConfig, AIOptions } from '../aiSdk';
import { type AITokenUsage, toAITokenUsage } from '../utils/tokenUsage';

type Tag = {
  key: string;
  description?: string;
};

export type AuditDictionaryMetadataOptions = {
  fileContent: string;
  tags?: Tag[];
  aiConfig: AIConfig;
  applicationContext?: string;
};

export type AuditFileResultData = {
  fileContent: {
    title: string;
    description: string;
    tags: string[];
  };
  tokenUsed: number;
  /** Same tokens, split by what providers price differently. */
  tokenUsage: AITokenUsage;
};

export const aiDefaultOptions: AIOptions = {
  // Keep default options
};

/**
 * Audits a content declaration file by constructing a prompt for AI models.
 * The prompt includes details about the project's locales, file paths of content declarations,
 * and requests for identifying issues or inconsistencies.
 */
export const auditDictionaryMetadata = async ({
  fileContent,
  tags,
  aiConfig,
  applicationContext,
}: AuditDictionaryMetadataOptions): Promise<
  AuditFileResultData | undefined
> => {
  const CHAT_GPT_PROMPT = readAsset('./PROMPT.md');
  const EXAMPLE_REQUEST = readAsset('./EXAMPLE_REQUEST.md');
  const EXAMPLE_RESPONSE = readAsset('./EXAMPLE_RESPONSE.md');

  // Prepare the prompt for AI by replacing placeholders with actual values.
  const prompt = fillPromptTemplate(CHAT_GPT_PROMPT, {
    applicationContext: applicationContext ?? '',
    tags: tags
      ? JSON.stringify(
          tags
            .map(({ key, description }) => `- ${key}: ${description}`)
            .join('\n\n'),
          null,
          2
        )
      : '',
  });

  const {
    dataSerialization: _, // not used
    ...restAiConfig
  } = aiConfig;
  const { output: _unusedOutput, ...validAiConfig } = restAiConfig;

  // Use the AI SDK to generate the completion
  const { output, usage } = await generateText({
    ...validAiConfig,
    output: Output.object({
      schema: z.object({
        title: z.string(),
        description: z.string(),
        tags: z.array(z.string()),
      }),
    }),
    system: prompt,
    messages: [
      { role: 'user', content: EXAMPLE_REQUEST },
      { role: 'assistant', content: EXAMPLE_RESPONSE },
      {
        role: 'user',
        content: fileContent,
      },
    ],
  });

  return {
    fileContent: output,
    tokenUsed: usage?.totalTokens ?? 0,
    tokenUsage: toAITokenUsage(usage),
  };
};
