import {
  type ContentSyntaxError,
  v9ToV10Content,
  validateContentSyntax,
  withComputedAttributes,
} from '@intlayer/core/messageFormat';
import type { ContentNode } from '@intlayer/types/dictionary';
import {
  ENUMERATION,
  getNodeAttributeKey,
  getNodeKey,
  INSERTION,
  MARKDOWN,
  PLURAL,
  TRANSLATION,
} from '@intlayer/types/nodeType';

/** Most syntax errors listed back to the model. */
const MAX_REPORTED_ERRORS = 5;

/** How the model writes a dictionary content, appended to tool descriptions. */
export const DICTIONARY_CONTENT_SYNTAX_GUIDE = [
  'Content nodes use the $ syntax:',
  `translation { "${getNodeKey(TRANSLATION)}": { "en": "Hi", "fr": "Salut" } },`,
  `enumeration { "${getNodeKey(ENUMERATION)}": { "0": "None", ">1": "Many" } },`,
  `plural { "${getNodeKey(PLURAL)}": { "one": "1 item", "other": "{{count}} items" }, "${getNodeAttributeKey('variable')}": "count" },`,
  `insertion { "${getNodeKey(INSERTION)}": "Hello {{name}}" }, markdown { "${getNodeKey(MARKDOWN)}": "# Title" }.`,
  'Nodes nest (a translation inside an insertion). A field whose name starts with $ is written $$.',
].join(' ');

/** Content ready to store, or the errors to send back to the model. */
export type PreparedChatContent =
  | { content: ContentNode; error?: undefined }
  | { content?: undefined; error: string };

/**
 * Prepares a content written by the model: v9 nodes it may still write
 * (`{ nodeType: 'translation', … }`) are converted, the `$` syntax is checked
 * and the computed attributes are added. Errors come back with their path so
 * the model can fix them.
 *
 * @example
 * prepareChatContent({ title: { $t: { en: 'Hi' }, extra: 'x' } });
 * // { error: 'Invalid content: … at content.title' }
 */
export const prepareChatContent = (
  content: Record<string, unknown>
): PreparedChatContent => {
  const errors: ContentSyntaxError[] = [];
  const collectError = (error: ContentSyntaxError) => {
    errors.push(error);
  };

  const convertedContent = v9ToV10Content<ContentNode>(content, {
    onError: collectError,
  });
  validateContentSyntax(convertedContent, { onError: collectError });

  if (errors.length === 0) {
    // Same shape as a JSON declaration: `$fields` / `$tags` computed
    return { content: withComputedAttributes(convertedContent) };
  }

  const reportedErrors = [
    ...new Set(errors.map((error) => error.message)),
  ].slice(0, MAX_REPORTED_ERRORS);

  return {
    error: `Invalid content: ${reportedErrors.join('; ')}. ${DICTIONARY_CONTENT_SYNTAX_GUIDE}`,
  };
};
