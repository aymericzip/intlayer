import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  formatAgentPrompt,
  stripTextAroundJson,
} from './createLocalAgentModel';
import { LOCAL_AGENTS, type LocalAgent } from './localAgents';
import { runLocalAgent } from './runLocalAgent';

const toLines = (...events: object[]): string =>
  events.map((event) => JSON.stringify(event)).join('\n');

describe('parseOutput', () => {
  it('reads the answer and the errors of Claude Code', () => {
    const { parseOutput } = LOCAL_AGENTS['claude-code'];

    expect(
      parseOutput(
        toLines({
          type: 'result',
          is_error: false,
          result: '{"cta":"S\'inscrire"}',
          usage: {
            input_tokens: 2,
            cache_creation_input_tokens: 1243,
            cache_read_input_tokens: 0,
            output_tokens: 28,
          },
        })
      )
    ).toEqual({
      text: '{"cta":"S\'inscrire"}',
      usage: { inputTokens: 1245, outputTokens: 28 },
    });
    // The exit subtype stays `success` on an API error
    expect(
      parseOutput(
        `[claude-code:unrecognized_model]\n${toLines({
          type: 'result',
          subtype: 'success',
          is_error: true,
          result: 'Unknown model',
        })}`
      )
    ).toEqual({ error: 'Unknown model' });
    expect(parseOutput('')).toEqual({});
  });

  it('reads the answer and the errors of Codex', () => {
    const { parseOutput } = LOCAL_AGENTS.codex;

    expect(
      parseOutput(
        `WARNING: ignored\n${toLines(
          { type: 'thread.started' },
          { type: 'item.completed', item: { type: 'error', message: 'warn' } },
          {
            type: 'item.completed',
            item: { type: 'agent_message', text: 'Bonjour' },
          },
          {
            type: 'turn.completed',
            usage: { input_tokens: 10, output_tokens: 5 },
          }
        )}`
      )
    ).toEqual({
      text: 'Bonjour',
      error: undefined,
      usage: { inputTokens: 10, outputTokens: 5 },
    });
    expect(
      parseOutput(
        toLines({ type: 'turn.failed', error: { message: 'Unknown model' } })
      ).error
    ).toBe('Unknown model');
  });

  it('reads the answer and the errors of OpenCode', () => {
    const { parseOutput } = LOCAL_AGENTS.opencode;

    expect(
      parseOutput(
        toLines(
          { type: 'step_start', part: {} },
          { type: 'text', part: { text: 'Bon' } },
          { type: 'text', part: { text: 'jour' } },
          { type: 'step_finish', part: { tokens: { input: 10, output: 5 } } }
        )
      )
    ).toEqual({
      text: 'Bonjour',
      error: undefined,
      usage: { inputTokens: 10, outputTokens: 5 },
    });
    expect(
      parseOutput(
        toLines({
          type: 'error',
          error: { name: 'APIError', data: { message: 'Invalid key' } },
        })
      ).error
    ).toBe('Invalid key');
  });
});

describe('getCommand', () => {
  it('gives the schema file to Codex, only when there is one', () => {
    const { getCommand } = LOCAL_AGENTS.codex;
    const options = {
      systemPrompt: 'Translate',
      systemPromptPath: '/tmp/system-prompt.md',
    };
    const schemaPath = '/tmp/schema.json';
    const { args } = getCommand({ ...options, schemaPath });

    expect(args[args.indexOf('--output-schema') + 1]).toBe(schemaPath);
    // Codex reads the prompt from stdin through a trailing dash
    expect(args.at(-1)).toBe('-');
    expect(getCommand(options).args).not.toContain('--output-schema');
  });
});

describe('stripTextAroundJson', () => {
  it('keeps the JSON only', () => {
    const json = '{"list":["a"],"nested":{"b":"c"}}';

    expect(stripTextAroundJson(json)).toBe(json);
    expect(stripTextAroundJson(`\`\`\`json\n${json}\n\`\`\``)).toBe(json);
    expect(stripTextAroundJson(`Here it is:\n${json}\nDone.`)).toBe(json);
    expect(stripTextAroundJson('No JSON')).toBe('No JSON');
  });
});

describe('formatAgentPrompt', () => {
  it('sends a single message as is', () => {
    expect(
      formatAgentPrompt({
        prompt: [
          { role: 'system', content: 'Translate' },
          { role: 'user', content: [{ type: 'text', text: 'Hello' }] },
        ],
      })
    ).toEqual({ systemPrompt: 'Translate', prompt: 'Hello' });
  });

  it('never gives an empty system prompt, which Codex refuses', () => {
    expect(
      formatAgentPrompt({
        prompt: [{ role: 'user', content: [{ type: 'text', text: 'ping' }] }],
      }).systemPrompt
    ).not.toBe('');
  });

  it('keeps the earlier turns and asks for JSON', () => {
    const { systemPrompt, prompt } = formatAgentPrompt({
      prompt: [
        { role: 'user', content: [{ type: 'text', text: 'Example' }] },
        { role: 'assistant', content: [{ type: 'text', text: 'Exemple' }] },
        { role: 'user', content: [{ type: 'text', text: 'Hello' }] },
      ],
      responseFormat: { type: 'json', schema: { type: 'object' } },
    });

    expect(systemPrompt).toContain('{"type":"object"}');
    expect(prompt).toStartWith('<user>\nExample\n</user>');
    expect(prompt).toContain('<assistant>\nExemple\n</assistant>');
  });
});

// The fake agents are shell scripts
describe.skipIf(process.platform === 'win32')('runLocalAgent', () => {
  let directory: string;

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-fake-agent-'));
  });

  afterAll(() => rm(directory, { recursive: true, force: true }));

  const createAgent = async (
    name: string,
    script: string
  ): Promise<LocalAgent> => {
    const command = join(directory, name);
    await writeFile(command, `#!/bin/sh\n${script}\n`);
    await chmod(command, 0o755);

    return {
      label: 'Fake',
      command,
      installUrl: 'https://example.com',
      supportsSchema: true,
      getCommand: ({ systemPromptPath }) => ({ args: [systemPromptPath] }),
      parseOutput: (stdout) => ({ text: stdout || undefined }),
    };
  };

  it('gives the system prompt as a file and the prompt through stdin', async () => {
    const agent = await createAgent('echo', 'cat "$1"; cat');

    await expect(
      runLocalAgent(agent, {
        systemPrompt: 'System. ',
        prompt: 'It\'s "$HOME"',
      })
    ).resolves.toEqual({ text: 'System. It\'s "$HOME"', usage: undefined });
  });

  it('writes the schema to a file', async () => {
    const agent = await createAgent('schema', 'cat "$1"');

    await expect(
      runLocalAgent(
        {
          ...agent,
          getCommand: ({ schemaPath = '' }) => ({ args: [schemaPath] }),
        },
        { systemPrompt: '', prompt: '', schema: '{"type":"object"}' }
      )
    ).resolves.toEqual({ text: '{"type":"object"}', usage: undefined });
  });

  it('reports the error output of a failed agent', async () => {
    const agent = await createAgent('fail', 'echo "Not logged in" >&2; exit 1');

    await expect(
      runLocalAgent(agent, { systemPrompt: '', prompt: 'Hello' })
    ).rejects.toThrow('Fake: Not logged in');
  });

  it('tells how to install a missing agent', async () => {
    const agent = await createAgent('missing', '');

    await expect(
      runLocalAgent(
        { ...agent, command: 'intlayer-missing-agent' },
        { systemPrompt: '', prompt: 'Hello' }
      )
    ).rejects.toThrow('https://example.com');
  });

  it('stops an agent that never answers', async () => {
    const agent = await createAgent('hang', 'exec sleep 30');

    await expect(
      runLocalAgent(agent, { systemPrompt: '', prompt: 'Hello', timeout: 100 })
    ).rejects.toThrow('did not answer');
  });
});
