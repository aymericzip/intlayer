import type { MessageDescriptor } from '@lingui/core';
import type * as runtimeMacro from '@lingui/core/runtime-macro';
import { generateMessageId } from './generateMessageId';

type Values = Record<string, unknown>;
type Choice = ReturnType<typeof runtimeMacro.plural>;

/** A message with the values it interpolates; choices are one as well. */
type MessageSource = { message?: string; values?: Values };

type DescriptorInput = {
  id?: string;
  message?: string | MessageSource;
  comment?: string;
  context?: string;
};

/** Brand shared with lingui, so choices of both libraries are accepted. */
const CHOICE_BRAND = Symbol.for('lingui.runtime.marker');

/** Case names lingui reads as metadata unless prefixed with `_`. */
const ESCAPED_CASE_NAMES = ['_id', '_comment', '_props'];

const isObject = (value: unknown): value is object =>
  typeof value === 'object' && value !== null;

const isChoice = (value: unknown): value is MessageSource =>
  isObject(value) && Reflect.get(value, CHOICE_BRAND) === true;

const isDescriptor = (value: unknown): value is MessageSource =>
  isObject(value) && 'id' in value && 'message' in value;

/**
 * Name and value of a `{ name: value }` placeholder.
 *
 * @param labeled - The placeholder to read.
 * @param location - Where it was passed, for the error message.
 * @throws When it is anything else than a plain object with one named key.
 */
const readLabeledValue = (
  labeled: unknown,
  location: string
): [name: string, value: unknown] => {
  const isPlainObject =
    isObject(labeled) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(labeled));
  const entries = isPlainObject ? Object.entries(labeled) : [];
  const [entry] = entries;

  if (entry?.[0] && entries.length === 1) return entry;

  const received = isPlainObject
    ? `an object with ${entries.length} keys`
    : `a bare value (${labeled === null ? 'null' : typeof labeled})`;

  throw new Error(
    `${location} must be an object naming one value, like { name: value }, but got ${received}.`
  );
};

/** Adds `values` to a descriptor, unless there are none. */
const withValues = (
  descriptor: MessageDescriptor,
  values: Values | undefined
): MessageDescriptor =>
  values && Object.keys(values).length > 0
    ? { ...descriptor, values }
    : descriptor;

/** ICU selector of a case: `0` → `=0`, `_id` → `id`. */
const toCaseSelector = (name: string): string => {
  if (ESCAPED_CASE_NAMES.includes(name)) return name.slice(1);
  return /^\d+$/.test(name) ? `=${name}` : name;
};

/** Creates the macro of an ICU choice format. */
const createChoiceMacro =
  (format: Choice['format']) =>
  (labeled: unknown, cases: Values): Choice => {
    const [labeledName, value] = readLabeledValue(
      labeled,
      `${format}: the first argument`
    );
    const nestedValues: Values = {};
    const parts: string[] = [];
    let unnamedValueCount = 0;

    /** ICU text of a case, moving the values it needs to `nestedValues`. */
    const toCaseText = (content: unknown): string => {
      if (typeof content === 'string') return content;

      if (isDescriptor(content)) {
        Object.assign(nestedValues, content.values);
        return content.message ?? '';
      }

      const name = `_opt${unnamedValueCount++}`;
      nestedValues[name] = content;
      return `{${name}}`;
    };

    for (const [name, content] of Object.entries(cases)) {
      // ICU wants the offset first; `select` has none, so it is a plain case.
      if (name === 'offset' && format !== 'select') {
        parts.unshift(`offset:${content}`);
      } else {
        parts.push(`${toCaseSelector(name)} {${toCaseText(content)}}`);
      }
    }

    const formattedOptions = parts.join(' ');
    const message = `{${labeledName}, ${format}, ${formattedOptions}}`;

    return {
      [CHOICE_BRAND]: true,
      format,
      labeledName,
      value,
      formattedOptions,
      nestedValues,
      id: generateMessageId(message),
      message,
      values: { [labeledName]: value, ...nestedValues },
    } as unknown as Choice;
  };

/** Descriptor of a tagged template: each placeholder is named or a choice. */
const describeTemplate = (
  literals: TemplateStringsArray,
  placeholders: unknown[]
): MessageDescriptor => {
  const values: Values = {};

  const texts = placeholders.map((placeholder, index) => {
    if (isChoice(placeholder)) {
      Object.assign(values, placeholder.values);
      return placeholder.message;
    }

    const [name, value] = readLabeledValue(
      placeholder,
      `msg: placeholder ${index}`
    );
    values[name] = value;
    return `{${name}}`;
  });
  const message = literals
    .map((literal, index) => `${literal}${texts[index] ?? ''}`)
    .join('');

  return withValues({ id: generateMessageId(message), message }, values);
};

/** Creates a descriptor from a labeled template or a descriptor object. */
const msg = (
  input: TemplateStringsArray | Values,
  ...placeholders: unknown[]
): MessageDescriptor => {
  if (Array.isArray(input) && 'raw' in input) {
    return describeTemplate(
      input as unknown as TemplateStringsArray,
      placeholders
    );
  }

  const { id, message: content, comment, context } = input as DescriptorInput;
  const source: MessageSource = isObject(content)
    ? content
    : { message: content };
  const message = source.message ?? '';

  return withValues(
    {
      id: id ?? generateMessageId(message, context),
      ...(message && { message }),
      ...(comment && { comment }),
      ...(context && { context }),
    },
    source.values
  );
};

const defineMessage = msg;
const plural = createChoiceMacro('plural');
const select = createChoiceMacro('select');
const selectOrdinal = createChoiceMacro('selectordinal');

export { defineMessage, msg, plural, select, selectOrdinal };
