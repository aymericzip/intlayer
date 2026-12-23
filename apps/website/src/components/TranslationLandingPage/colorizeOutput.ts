const RESET = '\x1b[0m';

/** Colours of the CLI (`@intlayer/config` `colors`). */
const HIGHLIGHTS = [
  {
    color: '\x1b[32m',
    pattern: /✔|✓|(?:Translation|Batch) completed successfully/,
  },
  // `French (fr)`
  { color: '\x1b[32m', pattern: /\p{L}+ \([a-z]{2}\)/u },
  // `[booking-card]`, `'booking-card'`, or the last word of the first line
  {
    color: '\x1b[38;5;3m',
    pattern: /(?<=^ - )\[?[\w-]+\]?|'[\w-]+'|(?<=processing: ).+/,
  },
  { color: '\x1b[90m', pattern: /[\w./-]+\.(?:content\.ts|json|md)/ },
  { color: '\x1b[36m', pattern: /(?<=: |to |into )\d+\b|\b[\d.]+s\b/ },
] as const;

const HIGHLIGHT_PATTERN = new RegExp(
  HIGHLIGHTS.map(({ pattern }) => `(${pattern.source})`).join('|'),
  'gu'
);

// oxlint-disable-next-line no-control-regex -- escape codes of the terminal
const ESCAPE_CODES = /\x1b\[[\d;]+m/g;

/** Text of an output line, without its colours. */
export const removeColors = (line: string): string =>
  line.replaceAll(ESCAPE_CODES, '');

/**
 * Output line with the escape codes a terminal turns into colours. A line that
 * already has some keeps its own.
 */
export const colorizeOutput = (line: string): string => {
  if (line.includes('\x1b[')) return line;

  return line.replace(HIGHLIGHT_PATTERN, (match, ...groups) => {
    const index = groups.slice(0, HIGHLIGHTS.length).indexOf(match);

    return `${HIGHLIGHTS[index].color}${match}${RESET}`;
  });
};
