import { describe, expect, it } from 'bun:test';
import { splitCommands } from './splitCommands';

const getCommands = (text: string) =>
  splitCommands(text)
    .filter(({ isCommand }) => isCommand)
    .map(({ content }) => content);

describe('splitCommands', () => {
  it('finds commands and options, whatever the language', () => {
    expect(getCommands('intlayer extract déplace les textes.')).toEqual([
      'intlayer extract',
    ]);
    expect(getCommands('프로덕션에서 intlayer live를 실행')).toEqual([
      'intlayer live',
    ]);
    expect(
      getCommands('Run npx intlayer fill, or intlayer doc translate.')
    ).toEqual(['npx intlayer fill', 'intlayer doc translate']);
    expect(
      getCommands('With --git-diff, intlayer fill --mode review checks all.')
    ).toEqual(['--git-diff', 'intlayer fill --mode review']);
  });

  it('drops the backticks around a command', () => {
    expect(splitCommands('Run `npx intlayer fill` to translate')).toEqual([
      { content: 'Run ', isCommand: false },
      { content: 'npx intlayer fill', isCommand: true },
      { content: ' to translate', isCommand: false },
    ]);
  });

  it('leaves other texts alone', () => {
    const text = 'Intlayer fills intlayer.config.ts - and intlayer filled it';

    expect(splitCommands(text)).toEqual([{ content: text, isCommand: false }]);
  });

  it('keeps the whole text', () => {
    const text = 'Then intlayer test lists what is missing.';

    expect(
      splitCommands(text)
        .map(({ content }) => content)
        .join('')
    ).toBe(text);
    expect(getCommands(text)).toEqual(['intlayer test']);
  });
});
