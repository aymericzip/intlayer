import { DEFAULT_LOCALE } from '@intlayer/config/defaultValues';
import { fillPromptTemplate } from '@intlayer/config/utils';
import { getLocaleName } from '@intlayer/core/localization';
import type { Locale } from '@intlayer/types/allLocales';
import type { GlossaryTerm } from '@intlayer/types/config';
import { decode, encode } from '@toon-format/toon';
import { generateText, Output } from 'ai';
import { readAsset } from 'utils:asset';
import { z } from 'zod/mini';
import { type AIConfig, type AIOptions, AIProvider } from '../aiSdk';
import { extractJson } from '../utils/extractJSON';
import { type AITokenUsage, toAITokenUsage } from '../utils/tokenUsage';
import {
  type ComponentContext,
  formatComponentContext,
  formatComponentSource,
} from './formatComponentContext';
import { formatGlossary } from './glossary';

export type { ComponentContext } from './formatComponentContext';

type Tag = {
  key: string;
  description?: string;
};

export type TranslateJSONOptions<T = JSON> = {
  entryFileContent: T;
  presetOutputContent: Partial<T>;
  dictionaryDescription?: string;
  entryLocale: Locale;
  outputLocale: Locale;
  tags?: Tag[];
  aiConfig: AIConfig;
  mode: 'complete' | 'review';
  applicationContext?: string;
  /** Component the content was extracted from, used as translation context. */
  componentContext?: ComponentContext;
  /** Terms to follow: only those the content uses are sent. */
  glossary?: readonly GlossaryTerm[];
};

export type TranslateJSONResultData<T = JSON> = {
  fileContent: T;
  tokenUsed: number;
  /** Same tokens, split by what providers price differently. */
  tokenUsage: AITokenUsage;
};

export const aiDefaultOptions: AIOptions = {
  provider: AIProvider.OPENAI,
  model: 'gpt-5.6-terra',
};

/**
 * Format a locale with its name.
 *
 * @param locale - The locale to format.
 * @returns A string in the format "locale: name", e.g. "en: English".
 */
const formatLocaleWithName = (locale: Locale): string =>
  `${locale}: ${getLocaleName(locale, DEFAULT_LOCALE)}`;

/**
 * Formats tag instructions for the AI prompt.
 * Creates a string with all available tags and their descriptions.
 *
 * @param tags - The list of tags to format.
 * @returns A formatted string with tag instructions.
 */
const formatTagInstructions = (tags: Tag[]): string => {
  if (!tags || tags.length === 0) {
    return '';
  }

  // Prepare the tag instructions.
  return `Based on the dictionary content, identify specific tags from the list below that would be relevant:
  
${tags.map(({ key, description }) => `- ${key}: ${description}`).join('\n\n')}`;
};

const getModeInstructions = (mode: 'complete' | 'review'): string => {
  if (mode === 'complete') {
    return 'Mode: "Complete" - Enrich the preset content with the missing keys and values in the output locale. Do not update existing keys. Everything should be returned in the output.';
  }

  return 'Mode: "Review" - Fill missing content and review existing keys from the preset content. If a key from the entry is missing in the output, it must be translated to the target language and added. If you detect misspelled content, or content that should be reformulated, correct it. If a translation is not coherent with the desired language, translate it.';
};

const jsonToZod = (content: any): z.ZodMiniType => {
  // Base case: content is a string (the translation target)
  if (typeof content === 'string') {
    return z.string();
  }

  // Base cases: primitives often preserved in i18n files (e.g. strict numbers/booleans)
  if (typeof content === 'number') {
    return z.number();
  }
  if (typeof content === 'boolean') {
    return z.boolean();
  }

  // Recursive case: Array
  if (Array.isArray(content)) {
    // If array is empty, we assume array of strings as default for i18n
    if (content.length === 0) {
      return z.array(z.string());
    }
    // We assume all items in the array share the structure of the first item
    return z.array(jsonToZod(content[0]));
  }

  // Recursive case: Object
  if (typeof content === 'object' && content !== null) {
    const shape: Record<string, z.ZodMiniType> = {};
    for (const key in content) {
      shape[key] = jsonToZod(content[key]);
    }
    return z.object(shape);
  }

  // Fallback
  return z.string();
};

const countKeys = (obj: any): number => {
  if (typeof obj !== 'object' || obj === null) return 0;
  let count = 0;
  for (const key in obj) {
    count += 1 + countKeys(obj[key]);
  }
  return count;
};

/**
 * TranslateJSONs a content declaration file by constructing a prompt for AI models.
 * The prompt includes details about the project's locales, file paths of content declarations,
 * and requests for identifying issues or inconsistencies.
 */
export const translateJSON = async <T>({
  entryFileContent,
  presetOutputContent,
  dictionaryDescription,
  aiConfig,
  entryLocale,
  outputLocale,
  tags,
  mode,
  applicationContext,
  componentContext,
  glossary,
}: TranslateJSONOptions<T>): Promise<
  TranslateJSONResultData<T> | undefined
> => {
  const { dataSerialization, ...restAiConfig } = aiConfig;
  const { output: _unusedOutput, ...validAiConfig } = restAiConfig;

  const formattedEntryLocale = formatLocaleWithName(entryLocale);
  const formattedOutputLocale = formatLocaleWithName(outputLocale);

  const isToon = dataSerialization === 'toon';
  const dataFormat = isToon ? 'TOON' : 'JSON';
  const entryContentStr = isToon
    ? encode(entryFileContent)
    : JSON.stringify(entryFileContent);
  const presetContentStr = isToon
    ? encode(presetOutputContent)
    : JSON.stringify(presetOutputContent);

  const schema = jsonToZod(entryFileContent);

  const prompt = fillPromptTemplate(readAsset('./PROMPT.md'), {
    dataFormat,
    dataFormatLowercase: dataFormat.toLowerCase(),
    entryLocale: formattedEntryLocale,
    outputLocale: formattedOutputLocale,
    presetOutputContent: presetContentStr,
    dictionaryDescription: dictionaryDescription ?? '',
    applicationContext: applicationContext ?? '',
    tagsInstructions: formatTagInstructions(tags ?? []),
    modeInstructions: getModeInstructions(mode),
    componentContext: formatComponentContext(componentContext),
    glossary: formatGlossary(glossary, entryFileContent, outputLocale),
  });

  // Untrusted code goes in the user message, never in the system prompt
  const componentSource = formatComponentSource(componentContext);
  const componentSourceLines = componentSource
    ? ['## Component Source (context only):', componentSource, '']
    : [];

  if (isToon) {
    const { text, usage } = await generateText({
      ...aiConfig,
      system: prompt,
      messages: [
        {
          role: 'user',
          content: [
            `# Translation Request`,
            `Please translate the following TOON content.`,
            `- **From:** ${formattedEntryLocale}`,
            `- **To:** ${formattedOutputLocale}`,
            ``,
            ...componentSourceLines,
            `## Entry Content:`,
            entryContentStr,
          ].join('\n'),
        },
      ],
    });

    // Strip markdown code blocks if present
    const cleanedText = text
      .replace(/^```(?:toon)?\n([\s\S]*?)\n```$/gm, '$1')
      .trim();

    const decodedJson = decode(cleanedText) as T;

    // schema.parse(decodedJson);

    return {
      fileContent: decodedJson,
      tokenUsed: usage?.totalTokens ?? 0,
      tokenUsage: toAITokenUsage(usage),
    };
  }

  const totalKeys = countKeys(entryFileContent);

  const MAX_SAFE_KEYS = 70; // You will need to tune this threshold based on testing

  const useStrictOutput = totalKeys <= MAX_SAFE_KEYS;

  // Use the AI SDK to generate the completion
  const { text, usage } = await generateText({
    ...validAiConfig,

    // Disable schema if Schema is too complex (Block with Anthropic)
    output: useStrictOutput ? Output.object({ schema }) : undefined,
    system: prompt,
    messages: [
      {
        role: 'user',
        content: [
          `# Translation Request`,
          `Please translate the following JSON content.`,
          `- **From:** ${formattedEntryLocale}`,
          `- **To:** ${formattedOutputLocale}`,
          ``,
          `CRITICAL INSTRUCTIONS:`,
          `- You MUST return ONLY raw, valid JSON.`,
          `- DO NOT wrap the response in Markdown code blocks (e.g., no \`\`\`json).`,
          `- DO NOT include any conversational text before or after the JSON object.`,
          ``,
          ...componentSourceLines,
          `## Entry Content:`,
          entryContentStr,
        ].join('\n'),
      },
    ],
  });

  // Extract and re-validate deeply
  const extractedJSON = extractJson(text);
  const validatedContent = schema.parse(extractedJSON) as T;

  return {
    fileContent: validatedContent,
    tokenUsed: usage?.totalTokens ?? 0,
    tokenUsage: toAITokenUsage(usage),
  };
};
