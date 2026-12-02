/** A CSS utility class once Tailwind arbitrary values are reduced to `x`. */
const CSS_CLASS_TOKEN_PATTERN =
  /^!?([a-z0-9*@-]+:)*-?[a-z][a-z0-9.-]*(\/[a-z0-9.]+)?!?$/;

/**
 * Whether a string is a CSS / Tailwind class list rather than text: several
 * tokens, all shaped like utility classes (lowercase, optional `sm:` /
 * `hover:` prefixes, optional `/50` modifier), at least one hyphenated.
 * Arbitrary values (`border-[1.3px]`, `[corner-shape:squircle]`) are reduced
 * to `x` first.
 *
 * @param text - The trimmed string to test.
 * @returns `true` for `"flex items-center gap-2"`, `false` for `"Save file"`.
 */
export const isCssClassList = (text: string): boolean => {
  const tokens = text.trim().split(/\s+/);

  return (
    tokens.length > 1 &&
    tokens.every((token) =>
      CSS_CLASS_TOKEN_PATTERN.test(token.replace(/\[[^\]]*\]/g, 'x'))
    ) &&
    tokens.some((token) => token.includes('-'))
  );
};
