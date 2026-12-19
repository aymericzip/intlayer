import { describe, expect, it } from 'bun:test';
import { quoteWindowsArgument, toWindowsCommandLine } from './spawnCommand';

describe('quoteWindowsArgument', () => {
  it('keeps plain tokens unquoted', () => {
    expect(quoteWindowsArgument('intlayer-editor@9.9.3')).toBe(
      'intlayer-editor@9.9.3'
    );
    expect(quoteWindowsArgument('--env-file=.env.local')).toBe(
      '--env-file=.env.local'
    );
    expect(quoteWindowsArgument('C:\\projects\\app')).toBe('C:\\projects\\app');
  });

  it('quotes arguments with spaces or shell metacharacters', () => {
    expect(quoteWindowsArgument('C:\\My Project')).toBe('"C:\\My Project"');
    expect(quoteWindowsArgument('a&b')).toBe('"a&b"');
    expect(quoteWindowsArgument('')).toBe('""');
  });

  it('doubles embedded quotes', () => {
    expect(quoteWindowsArgument('say "hi"')).toBe('"say ""hi"""');
  });
});

describe('toWindowsCommandLine', () => {
  it('joins the command and its quoted arguments', () => {
    expect(
      toWindowsCommandLine('npx', ['-y', 'intlayer-editor', '--env', 'my env'])
    ).toBe('npx -y intlayer-editor --env "my env"');
  });
});
