import { getHTMLTextDir, type LocalesValues } from 'intlayer';

const FIRST_STRONG_ISOLATE = '\u2068';
const POP_DIRECTIONAL_ISOLATE = '\u2069';

const RIGHT_TO_LEFT_CHARACTER = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/**
 * Tokens whose first or last character has no direction of its own, so it jumps
 * to the other side of the word in right-to-left text.
 */
const TECHNICAL_TOKEN = new RegExp(
  [
    // Scoped package: @intlayer/cli
    String.raw`@[a-z][\w-]*\/(?:\*|[\w.-]*\w)`,
    // Function call: track(), id('author')
    String.raw`[A-Za-z_$][\w$.]*\([^()\u0590-\u08FF]*\)`,
    // File extension or hidden folder: .content.ts, .intlayer/flags.json
    String.raw`(?<![\w/.:])\.[a-z][\w-]*(?:[./][\w-]+)*(?:\(\))?`,
    // Path: /fr
    String.raw`(?<![\w/.:<)])\/[a-z][\w-]*(?:\/[\w-]+)*`,
    // Quoted value: '>5'
    String.raw`(?<=^|\s)'[^'\s\u0590-\u08FF]+'`,
    // JSX tag: <MyButton />
    String.raw`<[A-Z]\w*\s*\/?>`,
  ].join('|'),
  'g'
);

const isolate = (text: string): string =>
  `${FIRST_STRONG_ISOLATE}${text}${POP_DIRECTIONAL_ISOLATE}`;

/**
 * Keeps package names, paths, extensions and calls readable in a right-to-left
 * page. A text without any right-to-left letter is isolated as a whole.
 */
export const isolateTechnicalTokens = (
  text: string,
  locale: LocalesValues
): string => {
  if (!text || getHTMLTextDir(locale) !== 'rtl') return text;
  if (text.includes(FIRST_STRONG_ISOLATE)) return text;
  if (!RIGHT_TO_LEFT_CHARACTER.test(text)) return isolate(text);

  return text.replace(TECHNICAL_TOKEN, isolate);
};
