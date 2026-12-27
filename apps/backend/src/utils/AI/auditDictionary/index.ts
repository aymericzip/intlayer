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
import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import { fillPromptTemplate } from '@intlayer/config/utils';
import { getLocaleName } from '@intlayer/core/localization';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import type { Tag } from '@/types/tag.types';

export type AuditOptions = {
  fileContent: string;
  filePath?: string;
  locales: Locale[];
  defaultLocale: Locale;
  tags: Tag[];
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
  tokenUsage: AITokenUsage;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// The prompt template to send to the AI model
const CHAT_GPT_PROMPT = readFileSync(join(__dirname, './PROMPT.md'), 'utf-8');

export const aiDefaultOptions: AIOptions = {
  // Keep default options
};

/**
 * Format a locale with its name.
 *
 * @param locale - The locale to format.
 * @returns A string in the format "locale: name", e.g. "en: English".
 */
const formatLocaleWithName = (locale: Locale): string => {
  return `${locale}: ${getLocaleName(locale, DEFAULT_LOCALE)}`;
};

/**
 * Formats tag instructions for the AI prompt.
 * Creates a string with all available tags and their descriptions.
 *
 * @param tags - The list of tags to format.
 * @returns A formatted string with tag instructions.
 */
const formatTagInstructions = (tags: Tag[]): string => {
  if (!tags || tags.length === 0) return '';

  // Prepare the tag instructions.
  return [
    `Based on the dictionary content, identify specific tags from the list below that would be relevant:`,
    tags.map(({ key, description }) => `- ${key}: ${description}`).join('\n\n'),
  ].join('\n\n');
};

/**
 * Audits a content declaration file by constructing a prompt for AI models.
 * The prompt includes details about the project's locales, file paths of content declarations,
 * and requests for identifying issues or inconsistencies.
 */
export const auditDictionary = async ({
  fileContent,
  filePath,
  locales,
  defaultLocale,
  tags,
  aiConfig,
  applicationContext,
}: AuditOptions): Promise<AuditFileResultData | undefined> => {
  const otherLocales = locales.filter((locale) => locale !== defaultLocale);

  // Prepare the prompt for AI by replacing placeholders with actual values.
  const prompt = fillPromptTemplate(CHAT_GPT_PROMPT, {
    defaultLocale: formatLocaleWithName(defaultLocale),
    otherLocales: `{${otherLocales.map(formatLocaleWithName).join(', ')}}`,
    filePath: filePath ?? '',
    applicationContext: applicationContext ?? '',
    tagsInstructions: formatTagInstructions(tags),
  });

  // Use the AI SDK to generate the completion
  const { text: newContent, usage } = await generateText({
    ...aiConfig,
    system: prompt,
    messages: [
      {
        role: 'user',
        content: ['**File to Audit:**', fileContent].join('\n'),
      },
    ],
  });

  logger.info(`${usage?.totalTokens ?? 0} tokens used in the request`);

  return {
    fileContent: extractJson(newContent),
    tokenUsed: usage?.totalTokens ?? 0,
    tokenUsage: toAITokenUsage(usage),
  };
};
