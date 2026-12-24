import { describe, expect, it } from 'bun:test';
import { getSpawnCommand, quoteWindowsArgument } from './getSpawnCommand';

describe('getSpawnCommand', () => {
  it('leaves a command line to the shell', () => {
    const commandLine = `next dev && echo "it's done"`;

    for (const command of [commandLine, [commandLine]]) {
      expect(getSpawnCommand(command, 'win32')).toEqual({
        file: commandLine,
        args: [],
        shell: true,
      });
      expect(getSpawnCommand(command, 'linux')).toEqual({
        file: commandLine,
        args: [],
        shell: process.env.SHELL ?? true,
      });
    }
  });

  it('spawns tokens without a shell on POSIX', () => {
    expect(getSpawnCommand(['next', 'dev', 'my app'], 'linux')).toEqual({
      file: 'next',
      args: ['dev', 'my app'],
      shell: false,
    });
  });

  it('joins quoted tokens for the shell on Windows', () => {
    expect(
      getSpawnCommand(
        ['C:\\Program Files\\node.exe', 'server.js', '--port=3000', 'my app'],
        'win32'
      )
    ).toEqual({
      file: '"C:\\Program Files\\node.exe" server.js --port=3000 "my app"',
      args: [],
      shell: true,
    });
  });
});

describe('quoteWindowsArgument', () => {
  it.each([
    ['--port=3000', '--port=3000'],
    ['src\\server.ts', 'src\\server.ts'],
    ['', '""'],
    ['a&b', '"a&b"'],
    ['say "hi"', '"say \\"hi\\""'],
    ['C:\\my folder\\', '"C:\\my folder\\\\"'],
  ])('quotes %s', (argument, expected) => {
    expect(quoteWindowsArgument(argument)).toBe(expected);
  });
});
