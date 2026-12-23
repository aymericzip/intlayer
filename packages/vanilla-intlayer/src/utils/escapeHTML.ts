/** Escapes a text for an HTML text node. */
export const escapeHTMLText = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Escapes a text for a double-quoted HTML attribute value. */
export const escapeHTMLAttribute = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
