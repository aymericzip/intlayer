import { AsyncLocalStorage } from 'node:async_hooks';
import { stripVTControlCharacters } from 'node:util';
import { checkCMSAuth } from '@intlayer/cli';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';

type CommandLogs = { errors: string[]; warnings: string[] };

const commandLogs = new AsyncLocalStorage<CommandLogs>();

const formatLog = (content: unknown[]): string =>
  stripVTControlCharacters(
    content
      .map((part) => (part instanceof Error ? part.message : String(part)))
      .join(' ')
  );

/** Module-level, as the configuration is cached with its log functions. */
const logFunctions: GetConfigurationOptions['logFunctions'] = {
  error: (...content: unknown[]) => {
    const message = formatLog(content);
    const logs = commandLogs.getStore();

    // Reported while the configuration loads, without stopping the command
    if (message.includes('Invalid configuration:')) {
      logs?.warnings.push(message);
    } else {
      logs?.errors.push(message);
    }
    console.error(...content);
  },
  warn: (...content: unknown[]) => {
    commandLogs.getStore()?.warnings.push(formatLog(content));
    console.error(...content);
  },
};

/**
 * Runs a CLI command calling Intlayer Studio. The commands log their failures
 * instead of throwing, and open a browser when signed out: here both are
 * errors the assistant can read.
 *
 * @param configOptions - Configuration options of the tool call.
 * @param command - The command, given the options to run with.
 * @returns The warnings of the command.
 */
export const runStudioCommand = async (
  configOptions: GetConfigurationOptions | undefined,
  command: (configOptions: GetConfigurationOptions) => Promise<unknown>
): Promise<string[]> => {
  const logs: CommandLogs = { errors: [], warnings: [] };
  const options: GetConfigurationOptions = { ...configOptions, logFunctions };
  const previousExitCode = process.exitCode;

  try {
    await commandLogs.run(logs, async () => {
      const isSignedIn = await checkCMSAuth(
        getConfiguration(options),
        false,
        false
      );

      if (!isSignedIn) {
        throw new Error(
          `Not signed in to Intlayer Studio, call intlayer-login first. ${logs.errors.join(' ')}`
        );
      }

      await command(options);
    });
  } finally {
    // Set by the commands for the shell: it would fail the server on exit
    process.exitCode = previousExitCode;
  }

  if (logs.errors.length > 0) throw new Error(logs.errors.join('\n'));

  return logs.warnings;
};
