/**
 * Credentials the alternation rule can't see: multi-line keys, short human
 * passwords in connection strings, and tokens made of long digit runs.
 */
const CREDENTIAL_PATTERNS: readonly RegExp[] = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /(?<=\b[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^\s/:@]+:)[^\s/@]+(?=@)/g, // URL password
  /\bxox[abposr]-[A-Za-z0-9-]{10,}/g, // Slack token
];

/** Words of a code or content: base64 and separator characters included. */
const TOKEN_PATTERN = /[A-Za-z0-9_+/=-]{16,}/g;

/** Letter ↔ digit switches from which an alphanumeric run looks random. */
const MIN_ALTERNATIONS = 3;

/**
 * Counts the switches between letters and digits in an alphanumeric run.
 *
 * @param run - Letters and digits only.
 * @returns The number of letter ↔ digit switches.
 */
const countAlternations = (run: string): number => {
  let alternations = 0;
  let wasDigit: boolean | undefined;

  for (const character of run) {
    const isDigit = character >= '0' && character <= '9';

    if (wasDigit !== undefined && isDigit !== wasDigit) alternations++;
    wasDigit = isDigit;
  }

  return alternations;
};

/**
 * Whether a token looks like a generated credential: 16+ characters with an
 * alphanumeric run alternating letters and digits several times. Separators
 * split the runs, so readable ids (`i18n-using-next-i18next`, `text-gray-500`,
 * `effect1_blur_1065`) are kept.
 *
 * @param token - A match of {@link TOKEN_PATTERN}.
 */
const isSecretToken = (token: string): boolean =>
  token
    .split(/[^A-Za-z0-9]+/)
    .some((run) => countAlternations(run) >= MIN_ALTERNATIONS);

/**
 * Replaces the credentials found in a code or content text.
 *
 * @param text - The text to scan.
 * @param replaceSecret - Returns the text that takes the place of a secret.
 * @returns The text with every secret replaced, and the number of secrets.
 */
export const replaceSecrets = (
  text: string,
  replaceSecret: (secret: string) => string
): { text: string; secretCount: number } => {
  let secretCount = 0;

  const replace = (secret: string): string => {
    secretCount++;
    return replaceSecret(secret);
  };

  const withoutCredentials = CREDENTIAL_PATTERNS.reduce(
    (currentText, pattern) => currentText.replace(pattern, replace),
    text
  );

  const result = withoutCredentials.replace(TOKEN_PATTERN, (token) =>
    isSecretToken(token) ? replace(token) : token
  );

  return { text: result, secretCount };
};

/** Marker that takes the place of a secret in code sent to the AI. */
export const REDACTED_SECRET = '[REDACTED]';
