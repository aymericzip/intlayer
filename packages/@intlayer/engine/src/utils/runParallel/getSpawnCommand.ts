export type SpawnCommand = {
  file: string;
  args: string[];
  /** Shell to run the command with, `true` for the default one. */
  shell: boolean | string;
};

/**
 * Quotes an argument for `cmd.exe`, following the rules Windows programs parse
 * their command line with: backslashes are only special before a quote.
 */
export const quoteWindowsArgument = (argument: string): string => {
  if (/^[\w\-./\\:=@+,]+$/.test(argument)) return argument;

  const escapedArgument = argument
    .replace(/(\\*)"/g, '$1$1\\"')
    .replace(/(\\+)$/, '$1$1');

  return `"${escapedArgument}"`;
};

/**
 * Resolves how to spawn a command.
 *
 * - A command line (string, or array of one element) is run by the shell.
 * - Tokens are spawned as they are. Windows still needs the shell, the only one
 *   able to start the `.cmd` files of `node_modules/.bin`.
 */
export const getSpawnCommand = (
  command: string | string[],
  platform: NodeJS.Platform = process.platform
): SpawnCommand => {
  const [file = '', ...args] = Array.isArray(command) ? command : [command];
  const isWindows = platform === 'win32';

  if (args.length === 0) {
    return {
      file,
      args,
      shell: isWindows ? true : (process.env.SHELL ?? true),
    };
  }

  if (isWindows) {
    return {
      file: [file, ...args].map(quoteWindowsArgument).join(' '),
      args: [],
      shell: true,
    };
  }

  return { file, args, shell: false };
};
