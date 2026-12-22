import type { KeyPath } from '@intlayer/types/keyPath';
import { escapeHTMLAttribute } from '../utils/escapeHTML';

/**
 * Wraps HTML in the selector element of the visual editor, which makes the
 * content at `keyPath` selectable and editable inside the editor frame.
 *
 * @param html - HTML of the content, already escaped.
 * @param keyPath - Path of the content in its dictionary.
 * @param dictionaryKey - Key of the dictionary holding the content.
 * @returns The wrapped HTML.
 */
export const wrapInContentSelector = (
  html: string,
  keyPath: KeyPath[] | undefined,
  dictionaryKey: string | undefined
): string =>
  `<intlayer-content-selector-wrapper key-path="${escapeHTMLAttribute(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHTMLAttribute(String(dictionaryKey ?? ''))}">${html}</intlayer-content-selector-wrapper>`;
