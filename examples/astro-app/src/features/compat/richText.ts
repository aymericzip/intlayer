/** A run of an i18next message: plain text, or the text inside a tag. */
export type TaggedTextPart = {
  text: string;
  /** Name of the tag around the text, such as `bold`. */
  tag?: string;
};

/** A tag without attributes and its content: `<bold>Intlayer</bold>`. */
const TAG_PATTERN = /<([a-z][a-z0-9-]*)>([\s\S]*?)<\/\1>/gi;

/**
 * Splits a message on its tags, as `<Trans components>` of react-i18next
 * does, so each tag renders as an element and the text stays text.
 *
 * @example
 * splitTaggedText('Read <bold>this</bold>.');
 * // [{ text: 'Read ' }, { text: 'this', tag: 'bold' }, { text: '.' }]
 */
export const splitTaggedText = (message: string): TaggedTextPart[] => {
  const parts: TaggedTextPart[] = [];
  let lastIndex = 0;

  for (const match of message.matchAll(TAG_PATTERN)) {
    if (match.index > lastIndex) {
      parts.push({ text: message.slice(lastIndex, match.index) });
    }

    parts.push({ text: match[2] ?? '', tag: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < message.length) {
    parts.push({ text: message.slice(lastIndex) });
  }

  return parts;
};
