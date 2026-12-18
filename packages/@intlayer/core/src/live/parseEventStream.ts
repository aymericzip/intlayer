export type ServerSentEvent = {
  /** Lines of `data:`, joined with `\n`. */
  data: string;
  /** Last `id:` received, if any. */
  id: string | undefined;
};

/**
 * Parses a `text/event-stream` body chunk by chunk (for runtimes without
 * `EventSource`). Comments (`: ping`) are skipped.
 *
 * @param onEvent - Called once per complete event.
 * @returns The function to call with each decoded chunk.
 *
 * @example
 * const parse = createEventStreamParser(({ data }) => console.log(data));
 * parse('id: a1\ndata: {"flags":{}}\n\n'); // logs '{"flags":{}}'
 */
export const createEventStreamParser = (
  onEvent: (event: ServerSentEvent) => void
): ((chunk: string) => void) => {
  let buffer = '';
  let dataLines: string[] = [];
  let eventId: string | undefined;

  return (chunk) => {
    buffer += chunk;

    const lines = buffer.split(/\r\n|\r|\n/);
    // The last piece may be an incomplete line
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line === '') {
        if (dataLines.length > 0) {
          onEvent({ data: dataLines.join('\n'), id: eventId });
        }

        dataLines = [];
        continue;
      }

      if (line.startsWith(':')) continue;

      const separatorIndex = line.indexOf(':');
      const field =
        separatorIndex === -1 ? line : line.slice(0, separatorIndex);
      const rawValue =
        separatorIndex === -1 ? '' : line.slice(separatorIndex + 1);
      const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;

      if (field === 'data') dataLines.push(value);
      else if (field === 'id') eventId = value;
    }
  };
};
