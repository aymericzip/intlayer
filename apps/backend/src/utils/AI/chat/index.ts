import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type AIConfig,
  type AITokenUsage,
  type ChatCompletionRequestMessage,
  stepCountIs,
  streamText,
  toAITokenUsage,
} from '@intlayer/ai';
import { getAIModelIdentity } from '@utils/aiCredits';
import { loadMCPToolsInProcess } from './mcpInProcessTools';

export type ChatOptions = {
  onMessage?: (chunk: string) => void;
  tools?: Record<string, any>;
};

export type ChatTokenUsage = {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

/** Answer, with the usage of each model call it took. */
export type ChatCompletion = {
  result: ChatResultData;
  /** One entry per step: a call is priced on its own prompt length. */
  stepUsages: AITokenUsage[];
};

export type ChatResultData = {
  response: string;
  /** Token consumption of the whole answer, every step included. */
  tokenUsage?: ChatTokenUsage;
  /** AI model identifier used for this completion. */
  aiModel?: string;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROMPT = readFileSync(join(__dirname, './PROMPT.md'), 'utf-8');

/**
 * Steps (model calls) of one answer. Setting up an A/B test chains reads, the
 * variants, the flag and the experiment.
 */
const MAX_STEPS = 15;

/** Messages sent to the model. Each approved change takes two or three. */
const MAX_MESSAGES = 20;

// Keeps the last messages, always starting on a 'user' turn (required by Anthropic).
// Injects a user-role note so the model knows earlier context was dropped.
const truncateMessages = (
  messages: ChatCompletionRequestMessage[]
): ChatCompletionRequestMessage[] => {
  if (messages.length <= MAX_MESSAGES) return messages;
  const tail = messages.slice(1 - MAX_MESSAGES);
  if (tail[0]?.role !== 'user') tail.shift();
  const note: ChatCompletionRequestMessage = {
    role: 'user',
    content: `[Note: ${messages.length - tail.length} earlier message(s) were omitted to stay within the context limit.]`,
  };
  return [note, ...tail];
};

let cachedMCPTools: Record<string, any> | undefined;

const getMCPTools = async (): Promise<Record<string, any>> => {
  if (!cachedMCPTools) {
    cachedMCPTools = await loadMCPToolsInProcess();
  }
  return cachedMCPTools;
};

export const chat = async (
  messages: ChatCompletionRequestMessage[],
  aiConfig: AIConfig,
  options?: ChatOptions
): Promise<ChatCompletion> => {
  if (!aiConfig) {
    throw new Error('Failed to initialize AI configuration');
  }

  const mcpTools = await getMCPTools();

  const allTools: Record<string, any> = {
    ...mcpTools,
    ...(options?.tools ?? {}),
  };
  const hasTools = Object.keys(allTools).length > 0;

  let fullResponse = '';

  const stream = streamText({
    ...aiConfig,
    system: PROMPT,
    messages: truncateMessages(messages),
    ...(hasTools && {
      tools: allTools,
      stopWhen: stepCountIs(MAX_STEPS),
    }),
  });

  const appendText = (text: string) => {
    fullResponse += text;
    options?.onMessage?.(text);
  };

  for await (const part of stream.stream) {
    // Each step writes its own text: separate them as paragraphs
    if (part.type === 'text-start' && fullResponse) appendText('\n\n');
    if (part.type === 'text-delta') appendText(part.text);
  }

  const [usage, steps] = await Promise.all([stream.usage, stream.steps]);

  const result: ChatResultData = {
    response: fullResponse || 'Error: No result found',
    tokenUsage: usage
      ? {
          inputTokens:
            (usage as any).inputTokens ?? (usage as any).promptTokens ?? 0,
          outputTokens:
            (usage as any).outputTokens ?? (usage as any).completionTokens ?? 0,
          totalTokens: usage.totalTokens ?? 0,
        }
      : undefined,
    aiModel: getAIModelIdentity(aiConfig).model,
  };

  return {
    result,
    stepUsages: steps.map((step) => toAITokenUsage(step.usage)),
  };
};
