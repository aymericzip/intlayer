import { describe, expect, it } from 'bun:test';
import { createHighlighter } from '@intlayer/design-system/shiki-bundle';
import {
  SHIKI_COLOR_REPLACEMENTS,
  SHIKI_THEMES,
} from '@intlayer/design-system/shiki-themes';
import { highlightCommand } from './highlightCommand';

const COMMANDS = [
  'npx intlayer init',
  'npx intlayer fill --output-locales fr ja --provider openai --model gpt-5.6-terra --api-key $OPENAI_API_KEY',
  'npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en',
];

/** Colour of every visible character, however the tokens are cut. */
const toCharacterColors = (
  tokens: readonly { content: string; style?: unknown }[]
) =>
  tokens.flatMap(({ content, style }) =>
    [...content]
      .filter((character) => character !== ' ')
      .map((character) => [character, style])
  );

describe('highlightCommand', () => {
  it('keeps the whole text', () => {
    for (const command of COMMANDS) {
      const tokens = highlightCommand(command);

      expect(tokens.map(({ content }) => content).join('')).toBe(command);
    }
  });

  it('gives the colours of Shiki', async () => {
    const highlighter = await createHighlighter({
      langs: ['bash'],
      themes: Object.values(SHIKI_THEMES),
    });

    for (const command of COMMANDS) {
      const { tokens } = highlighter.codeToTokens(command, {
        lang: 'bash',
        themes: SHIKI_THEMES,
        colorReplacements: SHIKI_COLOR_REPLACEMENTS,
        defaultColor: false,
      });

      expect(toCharacterColors(highlightCommand(command))).toEqual(
        toCharacterColors(
          tokens
            .flat()
            .map(({ content, htmlStyle }) => ({ content, style: htmlStyle }))
        )
      );
    }
  });
});
