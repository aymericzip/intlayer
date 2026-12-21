/** Fields of a log entry, as winston hands them to a formatter. */
export type LogEntry = {
  level: string;
  message?: unknown;
  timestamp?: unknown;
  stack?: unknown;
  [key: string]: unknown;
};

/**
 * Serializes details on a single line, leaving out the undefined, null and
 * empty string ones.
 *
 * @returns The JSON of the details, or an empty string when nothing is left.
 */
export const formatLogDetails = (details: Record<string, unknown>): string => {
  const filledEntries = Object.entries(details).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );

  if (filledEntries.length === 0) return '';

  try {
    return JSON.stringify(Object.fromEntries(filledEntries));
  } catch {
    // Circular values or BigInt must never make a log call throw
    return `{${filledEntries.map(([key, value]) => `${key}: ${String(value)}`).join(', ')}}`;
  }
};

/**
 * Formats a log entry as `<timestamp> <level> <message> <details>`. Only an
 * error stack goes on the lines below.
 */
export const formatLogLine = ({
  level,
  message,
  timestamp,
  stack,
  ...details
}: LogEntry): string => {
  const text =
    typeof message === 'object' && message !== null
      ? formatLogDetails(message as Record<string, unknown>)
      : String(message ?? '');

  const line = [timestamp, level, text, formatLogDetails(details)]
    .filter(Boolean)
    .join(' ');

  return stack ? `${line}\n${String(stack)}` : line;
};
