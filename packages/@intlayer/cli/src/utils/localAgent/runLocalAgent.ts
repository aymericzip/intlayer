import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isCommandNotFoundExitCode, spawnCommand } from '../spawnCommand';
import type { LocalAgent, LocalAgentOutput } from './localAgents';

/** Time after which an agent that never answers is stopped. */
const AGENT_TIMEOUT_MS = 5 * 60 * 1000;

/** Length of the raw error output kept in error messages. */
const MAXIMUM_ERROR_LENGTH = 500;

export type RunLocalAgentOptions = {
  systemPrompt: string;
  prompt: string;
  model?: string;
  /** JSON Schema of the answer, for the agents able to enforce one. */
  schema?: string;
  abortSignal?: AbortSignal;
  timeout?: number;
};

export type LocalAgentAnswer = LocalAgentOutput & { text: string };

type PromptFiles = {
  systemPromptPath: string;
  schemaPath?: string;
};

type ProcessResult = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
};

const getNotFoundMessage = ({ label, command, installUrl }: LocalAgent) =>
  `${label} is not installed: the \`${command}\` command was not found. Install it from ${installUrl}, then sign in.`;

/** Runs the agent command in `cwd`, writing the prompt to its stdin. */
const runProcess = (
  agent: LocalAgent,
  cwd: string,
  { systemPromptPath, schemaPath }: PromptFiles,
  {
    systemPrompt,
    prompt,
    model = agent.defaultModel,
    abortSignal,
    timeout = AGENT_TIMEOUT_MS,
  }: RunLocalAgentOptions
): Promise<ProcessResult> =>
  new Promise((resolve, reject) => {
    const { args, env } = agent.getCommand({
      model,
      systemPrompt,
      systemPromptPath,
      schemaPath,
    });
    const child = spawnCommand(agent.command, args, {
      cwd,
      env: { ...process.env, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';

    const stop = (error: Error): void => {
      child.kill();
      reject(error);
    };
    const onAbort = (): void => stop(new Error(`${agent.label} was aborted.`));
    const timer = setTimeout(
      () =>
        stop(
          new Error(
            `${agent.label} did not answer within ${timeout / 1000} seconds.`
          )
        ),
      timeout
    );
    const cleanUp = (): void => {
      clearTimeout(timer);
      abortSignal?.removeEventListener('abort', onAbort);
    };

    child.stdout?.setEncoding('utf8').on('data', (chunk: string) => {
      stdout += chunk;
    });
    child.stderr?.setEncoding('utf8').on('data', (chunk: string) => {
      stderr += chunk;
    });
    child.on('error', (error: NodeJS.ErrnoException) => {
      cleanUp();
      reject(
        error.code === 'ENOENT' ? new Error(getNotFoundMessage(agent)) : error
      );
    });
    child.on('close', (exitCode) => {
      cleanUp();
      resolve({ stdout, stderr, exitCode });
    });

    if (abortSignal?.aborted) {
      onAbort();
      return;
    }

    abortSignal?.addEventListener('abort', onAbort, { once: true });

    // The agent can exit before reading its input: `close` reports why
    child.stdin?.on('error', () => {});
    child.stdin?.end(prompt);
  });

/**
 * Asks a question to a coding agent CLI installed on this machine. The agent
 * runs signed in as the user: Intlayer never reads its credentials. It starts
 * in an empty folder, without tools, so it can only answer.
 *
 * @throws When the CLI is missing, signed out, fails or never answers.
 */
export const runLocalAgent = async (
  agent: LocalAgent,
  options: RunLocalAgentOptions
): Promise<LocalAgentAnswer> => {
  const workingDirectory = await mkdtemp(join(tmpdir(), 'intlayer-agent-'));

  try {
    const systemPromptPath = join(workingDirectory, 'system-prompt.md');
    await writeFile(systemPromptPath, options.systemPrompt);

    const schemaPath = options.schema
      ? join(workingDirectory, 'schema.json')
      : undefined;
    if (schemaPath && options.schema) {
      await writeFile(schemaPath, options.schema);
    }

    const { stdout, stderr, exitCode } = await runProcess(
      agent,
      workingDirectory,
      { systemPromptPath, schemaPath },
      options
    );

    if (isCommandNotFoundExitCode(exitCode)) {
      throw new Error(getNotFoundMessage(agent));
    }

    const { text, error, usage } = agent.parseOutput(stdout);

    if (error || exitCode !== 0 || text === undefined) {
      const reason =
        error ||
        stderr.trim().slice(-MAXIMUM_ERROR_LENGTH) ||
        `no answer (exit code ${exitCode})`;

      throw new Error(`${agent.label}: ${reason}`);
    }

    return { text, usage };
  } finally {
    await rm(workingDirectory, {
      recursive: true,
      force: true,
      maxRetries: 3,
    }).catch(() => {});
  }
};
