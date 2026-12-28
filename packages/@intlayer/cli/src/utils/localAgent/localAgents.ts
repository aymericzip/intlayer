import type { LocalAgentProvider } from '@intlayer/types/config';

/** Token usage reported by an agent CLI, when it reports one. */
export type LocalAgentUsage = {
  inputTokens?: number;
  outputTokens?: number;
};

/** Answer read from the output of an agent CLI. */
export type LocalAgentOutput = {
  text?: string;
  /** Failure reported by the agent itself (signed out, unknown model…). */
  error?: string;
  usage?: LocalAgentUsage;
};

type LocalAgentRunOptions = {
  model?: string;
  systemPrompt: string;
  /** File holding `systemPrompt`, for the CLIs reading it from disk. */
  systemPromptPath: string;
  /** File holding the JSON Schema of the answer, when one is enforced. */
  schemaPath?: string;
};

type LocalAgentCommand = {
  args: string[];
  env?: Record<string, string>;
};

/** How to run a coding agent CLI as a plain, tool-less text model. */
export type LocalAgent = {
  label: string;
  command: string;
  installUrl: string;
  /** Model used when none is configured; else the CLI picks its own. */
  defaultModel?: string;
  /** Whether the CLI enforces a JSON Schema; else the prompt describes it. */
  supportsSchema: boolean;
  /** Builds the command. The prompt itself always goes through stdin. */
  getCommand: (options: LocalAgentRunOptions) => LocalAgentCommand;
  parseOutput: (stdout: string) => LocalAgentOutput;
};

/** Fields read from the JSON lines of the three CLIs. */
type AgentEvent = {
  type?: string;
  // Claude Code
  result?: string;
  is_error?: boolean;
  // Codex
  message?: string;
  item?: { type?: string; text?: string };
  // Claude Code and Codex
  usage?: {
    input_tokens?: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
    output_tokens?: number;
  };
  // OpenCode
  part?: { text?: string; tokens?: { input?: number; output?: number } };
  // Codex and OpenCode
  error?: { name?: string; message?: string; data?: { message?: string } };
};

/** Parses the JSON lines of an output, skipping the warnings around them. */
const parseEvents = (stdout: string): AgentEvent[] =>
  stdout.split('\n').flatMap((line) => {
    if (!line.startsWith('{')) return [];

    try {
      return [JSON.parse(line) as AgentEvent];
    } catch {
      return [];
    }
  });

const getModelArgs = (model?: string): string[] =>
  model ? ['--model', model] : [];

/** Agent CLIs usable as AI provider, with the session the user signed in to. */
export const LOCAL_AGENTS: Record<LocalAgentProvider, LocalAgent> = {
  'claude-code': {
    label: 'Claude Code',
    command: 'claude',
    installUrl: 'https://code.claude.com/docs/en/setup',
    defaultModel: 'haiku',
    // `--json-schema` makes the model escape the text: `&` becomes `&amp;`
    supportsSchema: false,
    getCommand: ({ model, systemPromptPath }) => ({
      args: [
        '--print',
        '--output-format',
        'json',
        // Ignores the hooks, skills, plugins and CLAUDE.md of the user.
        // `--bare` would also ignore the subscription login.
        '--safe-mode',
        '--strict-mcp-config',
        '--no-session-persistence',
        '--tools',
        '',
        '--system-prompt-file',
        systemPromptPath,
        ...getModelArgs(model),
      ],
    }),
    parseOutput: (stdout) => {
      const event = parseEvents(stdout).findLast(
        ({ type }) => type === 'result'
      );

      if (!event) return {};
      if (event.is_error) return { error: event.result };

      const { usage } = event;

      return {
        text: event.result,
        usage: {
          inputTokens:
            (usage?.input_tokens ?? 0) +
            (usage?.cache_creation_input_tokens ?? 0) +
            (usage?.cache_read_input_tokens ?? 0),
          outputTokens: usage?.output_tokens,
        },
      };
    },
  },
  codex: {
    label: 'Codex',
    command: 'codex',
    installUrl: 'https://developers.openai.com/codex/cli',
    supportsSchema: true,
    getCommand: ({ model, systemPromptPath, schemaPath }) => ({
      args: [
        'exec',
        '--ephemeral',
        '--skip-git-repo-check',
        '--ignore-user-config',
        '--ignore-rules',
        '--json',
        '--color',
        'never',
        '--sandbox',
        'read-only',
        // Codex refuses unknown features: keep to the long-standing ones
        '--disable',
        'shell_tool',
        '--disable',
        'apps',
        '--disable',
        'plugins',
        '-c',
        'approval_policy=never',
        '-c',
        'web_search=disabled',
        '-c',
        'project_doc_max_bytes=0',
        '-c',
        'model_reasoning_effort=low',
        '-c',
        `model_instructions_file=${systemPromptPath}`,
        ...(schemaPath ? ['--output-schema', schemaPath] : []),
        ...getModelArgs(model),
        '-',
      ],
    }),
    parseOutput: (stdout) => {
      const events = parseEvents(stdout);
      const usage = events.findLast(
        ({ type }) => type === 'turn.completed'
      )?.usage;

      return {
        text: events.findLast(({ item }) => item?.type === 'agent_message')
          ?.item?.text,
        error: events.findLast(({ type }) => type === 'turn.failed')?.error
          ?.message,
        usage: {
          inputTokens: usage?.input_tokens,
          outputTokens: usage?.output_tokens,
        },
      };
    },
  },
  opencode: {
    label: 'OpenCode',
    command: 'opencode',
    installUrl: 'https://opencode.ai/docs',
    supportsSchema: false,
    getCommand: ({ model, systemPrompt }) => ({
      args: [
        'run',
        '--pure',
        '--format',
        'json',
        // Set, so that no model call is spent on naming the session
        '--title',
        'intlayer',
        '--agent',
        'intlayer',
        ...getModelArgs(model),
      ],
      env: {
        OPENCODE_CONFIG_CONTENT: JSON.stringify({
          share: 'disabled',
          agent: {
            intlayer: {
              mode: 'primary',
              prompt: systemPrompt,
              permission: { '*': 'deny' },
            },
          },
        }),
      },
    }),
    parseOutput: (stdout) => {
      const events = parseEvents(stdout);
      const texts = events.filter(({ type }) => type === 'text');
      const error = events.find(({ type }) => type === 'error')?.error;
      const tokens = events.findLast(({ type }) => type === 'step_finish')?.part
        ?.tokens;

      return {
        text:
          texts.length > 0
            ? texts.map(({ part }) => part?.text ?? '').join('')
            : undefined,
        error: error?.data?.message ?? error?.message ?? error?.name,
        usage: { inputTokens: tokens?.input, outputTokens: tokens?.output },
      };
    },
  },
};
