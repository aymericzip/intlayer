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

/** Output line with the escape codes a terminal turns into colours. */
export const colorizeOutput = (line: string): string =>
  line.replace(HIGHLIGHT_PATTERN, (match, ...groups) => {
    const index = groups.slice(0, HIGHLIGHTS.length).indexOf(match);

    return `${HIGHLIGHTS[index].color}${match}${RESET}`;
  });
