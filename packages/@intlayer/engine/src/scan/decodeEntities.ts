const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

const MAX_CODE_POINT = 0x10ffff;

/**
 * Decode the numeric entities and the predefined named ones of HTML or XML
 * text, in a single pass so that `&amp;lt;` stays `&lt;`. Others are kept.
 */
export const decodeEntities = (text: string): string =>
  text.replace(
    /&(?:#x([\da-f]{1,6})|#(\d{1,7})|([a-z]+));/gi,
    (
      entity: string,
      hexadecimal: string | undefined,
      decimal: string | undefined,
      name: string | undefined
    ) => {
      if (name) return NAMED_ENTITIES[name.toLowerCase()] ?? entity;

      const codePoint = hexadecimal
        ? Number.parseInt(hexadecimal, 16)
        : Number(decimal);

      return codePoint > 0 && codePoint <= MAX_CODE_POINT
        ? String.fromCodePoint(codePoint)
        : entity;
    }
  );
