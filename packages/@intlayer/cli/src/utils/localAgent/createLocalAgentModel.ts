import type { AIConfig } from '@intlayer/ai';
import type { LocalAgentProvider } from '@intlayer/types/config';
import { LOCAL_AGENTS } from './localAgents';
import { runLocalAgent } from './runLocalAgent';

/** Language model interface of the AI SDK. */
export type LocalAgentModel = Extract<
  AIConfig['model'],
  { specificationVersion: 'v4' }
>;

type CallOptions = Parameters<LocalAgentModel['doGenerate']>[0];
type PromptMessage = CallOptions['prompt'][number];

/** Codex refuses to start without instructions. */
const DEFAULT_SYSTEM_PROMPT = 'Answer the user concisely.';

/** Reads the text of a message; the agents are only sent text. */
const getMessageText = ({ content }: PromptMessage): string =>
  typeof content === 'string'
    ? content
    : content.map((part) => (part.type === 'text' ? part.text : '')).join('');

const getJsonInstructions = (
  responseFormat: CallOptions['responseFormat']
): string => {
  if (responseFormat?.type !== 'json') return '';

  const schemaInstructions = responseFormat.schema
    ? ` It must match this JSON Schema: ${JSON.stringify(responseFormat.schema)}`
    : '';

  return `Reply with raw JSON only, without a code block or any other text.${schemaInstructions}`;
};

/**
 * Turns an AI SDK prompt into the system prompt and the single text prompt a
 * CLI takes. Earlier turns are kept as a tagged transcript.
 */
export const formatAgentPrompt = ({
  prompt,
  responseFormat,
}: Pick<CallOptions, 'prompt' | 'responseFormat'>): {
  systemPrompt: string;
  prompt: string;
} => {
  const systemPrompt =
    [
      ...prompt.filter(({ role }) => role === 'system').map(getMessageText),
      getJsonInstructions(responseFormat),
    ]
      .filter(Boolean)
      .join('\n\n') || DEFAULT_SYSTEM_PROMPT;

  const messages = prompt.filter(({ role }) => role !== 'system');

  if (messages.length === 1) {
    return { systemPrompt, prompt: getMessageText(messages[0]!) };
  }

  const transcript = messages
    .map(
      (message) =>
        `<${message.role}>\n${getMessageText(message)}\n</${message.role}>`
    )
    .join('\n\n');

  return {
    systemPrompt,
    prompt: `${transcript}\n\nReply to the last <user> message only, without any tag.`,
  };
};

/** Drops the code block or the sentences some models put around their JSON. */
export const stripTextAroundJson = (text: string): string =>
  text.match(/[{[][\s\S]*[}\]]/)?.[0] ?? text;

/**
 * Creates an AI SDK model answering through a coding agent CLI (Claude Code,
 * Codex, OpenCode), with the account the user is signed in to.
 *
 * Kept in the CLI rather than in `@intlayer/ai`, which the backend also runs:
 * a server must never start a process picked by a client.
 *
 * @param provider - Agent to run.
 * @param model - Model id or alias; the default of the agent when omitted.
 */
export const createLocalAgentModel = (
  provider: LocalAgentProvider,
  model?: string
): LocalAgentModel => {
  const agent = LOCAL_AGENTS[provider];

  return {
    specificationVersion: 'v4',
    provider,
    modelId: model ?? agent.defaultModel ?? 'default',
    supportedUrls: {},
    doGenerate: async ({ prompt, responseFormat, abortSignal }) => {
      const schema =
        agent.supportsSchema && responseFormat?.type === 'json'
          ? responseFormat.schema
          : undefined;

      const { text, usage } = await runLocalAgent(agent, {
        ...formatAgentPrompt({
          prompt,
          // An enforced schema does not need to be described as well
          responseFormat: schema ? { type: 'json' } : responseFormat,
        }),
        model,
        schema: schema && JSON.stringify(schema),
        abortSignal,
      });

      return {
        content: [
          {
            type: 'text',
            text:
              responseFormat?.type === 'json'
                ? stripTextAroundJson(text)
                : text,
          },
        ],
        finishReason: { unified: 'stop', raw: undefined },
        usage: {
          inputTokens: {
            total: usage?.inputTokens,
            noCache: undefined,
            cacheRead: undefined,
            cacheWrite: undefined,
          },
          outputTokens: {
            total: usage?.outputTokens,
            text: undefined,
            reasoning: undefined,
          },
        },
        warnings: [],
      };
    },
    doStream: async () => {
      throw new Error(`${agent.label} does not support streaming.`);
    },
  };
};
