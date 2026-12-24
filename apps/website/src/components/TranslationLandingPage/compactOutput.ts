/** Setup and repeated totals, left out on the screens with no room for them. */
const SECONDARY_LINE =
  /^(@intlayer\/ai |Provider: |Affected |Locales: |Required locales: |Missing required |Total missing required |Global Concurrency)|\] {2}(Processing|Split into) /;

/** File at the end of a line, already named by the last one. */
const TRAILING_FILE = / +(Preparing) \S+$| for \S+$/;

/**
 * Shortens the output of the CLI for phones: the lines that tell the result
 * stay, each one on a single line when possible.
 *
 * @param lines - Lines printed by the CLI.
 */
export const getCompactOutput = (lines: readonly string[]): string[] =>
  lines
    .filter((line) => !SECONDARY_LINE.test(line))
    .map((line) =>
      line.replace(TRAILING_FILE, (_match, verb?: string) =>
        verb ? ` ${verb}` : ''
      )
    );
