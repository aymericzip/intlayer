import { insert } from '@intlayer/core/transpiler';
import type { Dictionary, DictionaryFormat } from '@intlayer/types/dictionary';
import { isContentNode } from '@intlayer/types/nodeType';
import type { ResolvedContentRule } from '../contentRules/resolveContentRules';
import { formatDictionary, formatDictionaryOutput } from '../formatDictionary';

const GETTEXT_VARIABLE_EXPRESSION = /%\((\w[\w-]*)\)[sdf]/g;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Plain JSON data: prototypes and `undefined` fields are dropped. */
const toPlainContent = (content: unknown): unknown =>
  content === undefined ? undefined : JSON.parse(JSON.stringify(content));

/** Applies a conversion to each message of a catalog, nodes left whole. */
const mapMessages = (
  content: unknown,
  convert: (message: unknown) => unknown
): unknown =>
  isRecord(content) && !isContentNode(content)
    ? Object.fromEntries(
        Object.entries(content).map(([key, value]) => [
          key,
          mapMessages(value, convert),
        ])
      )
    : convert(content);

/**
 * Converts the messages of a file to Intlayer content.
 *
 * @param messages - Messages in the syntax of the file.
 * @param hasTextVariables - Leave the variables of a PO message as text.
 */
export const toIntlayerContent = (
  messages: unknown,
  syntax: DictionaryFormat,
  hasTextVariables = false
): unknown => {
  if (hasTextVariables) return messages;

  // Only variables are converted: the tags of a PO message belong to the
  // library displaying it
  if (syntax === 'po') {
    return mapMessages(messages, (message) =>
      typeof message === 'string' && message.match(GETTEXT_VARIABLE_EXPRESSION)
        ? insert(message.replace(GETTEXT_VARIABLE_EXPRESSION, '{{$1}}'))
        : message
    );
  }

  return formatDictionary({
    key: '',
    content: messages,
    format: syntax,
  } as Dictionary).content;
};

/** Variant of a message syntax read by one library. */
export type MessageDialect = {
  /** Whether the library parses tags (formatjs), quoted when they are text. */
  hasTagSyntax: boolean;
  /** Whether a `#` of a plural case can be quoted. */
  canQuoteHash: boolean;
};

/**
 * Dialect of the messages of a rule: Lingui reads ICU without tags (`<Trans>`
 * renders them), and without quoting `#`.
 */
export const getMessageDialect = (
  rule: Pick<ResolvedContentRule, 'rule'>,
  syntax: DictionaryFormat
): MessageDialect => {
  const isLingui = rule.rule.format === 'lingui';

  return {
    hasTagSyntax: syntax === 'icu' && !isLingui,
    canQuoteHash: !isLingui,
  };
};

/**
 * Converts Intlayer content of a single locale to the messages of a file.
 *
 * @param content - Content without translation nodes.
 */
export const toMessages = (
  content: unknown,
  syntax: DictionaryFormat,
  dialect?: MessageDialect
): unknown => {
  if (syntax === 'po') {
    return toPlainContent(
      mapMessages(content, (message) => {
        // A string is already a message
        if (!isRecord(message)) return message;

        const portableObject = formatDictionaryOutput(
          { key: '', content: message, format: syntax } as Dictionary,
          syntax
        ).content as { msgstr?: string[] };

        return portableObject?.msgstr?.[0];
      })
    );
  }

  return toPlainContent(
    formatDictionaryOutput(
      { key: '', content, format: syntax } as Dictionary,
      syntax,
      { shouldEscapeTags: dialect?.hasTagSyntax ?? true }
    ).content
  );
};
