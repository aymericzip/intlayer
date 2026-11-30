import type { MessageDescriptor } from '@lingui/core';
import type * as runtimeMacro from '@lingui/core/runtime-macro';
import { generateMessageId } from './generateMessageId';

type Values = Record<string, unknown>;
type Choice = ReturnType<typeof runtimeMacro.plural>;
type ChoiceFields = Pick<
  Choice,
  'format' | 'labeledName' | 'value' | 'formattedOptions' | 'nestedValues'
>;
type DescriptorInput = {
  id?: string;
  message?: string | (MessageDescriptor & { message: string }) | Choice;
  comment?: string;
  context?: string;
};

const RUNTIME_MACRO_BRAND = Symbol.for('lingui.runtime.marker');
const isMacroMarker = (value: unknown): value is Choice => {
  return (
    typeof value === 'object' &&
    value !== null &&
    Reflect.get(value, RUNTIME_MACRO_BRAND) === true
  );
};
const isPlainObject = (value: unknown): value is Values => {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return false;
  if (isMacroMarker(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};
const isLabeledExpression = (value: unknown): boolean => {
  if (!isPlainObject(value)) return false;
  return Object.keys(value).length === 1;
};
const validateExpression = (expression: unknown, position: number): void => {
  if (isMacroMarker(expression)) return;
  if (isLabeledExpression(expression)) return;
  if (isPlainObject(expression)) {
    const keys = Object.keys(expression);
    if (keys.length === 0) {
      throw new Error(
        `msg: Unexpected empty object at position ${position}. Use a labeled placeholder syntax: \${{ label: value }}.`
      );
    }
    throw new Error(
      `msg: Object with multiple keys (${keys.join(', ')}) at position ${position}. You probably put a value directly into the message. This is not supported. Use a labeled placeholder syntax: \${{ label: value }}.`
    );
  }
  if (typeof expression === 'function') {
    throw new Error(
      `msg: A function was passed at position ${position}. Did you forget to call it? Use a labeled placeholder syntax: \${{ label: myFn() }}.`
    );
  }
  const type = expression === undefined ? 'undefined' : typeof expression;
  throw new Error(
    `msg: A raw value (${type}) was passed at position ${position}. Passing values directly is not supported because variable names cannot be inferred at runtime. Use a labeled placeholder syntax: \${{ label: value }}.`
  );
};
const isMessageDescriptor = (value: unknown): value is MessageDescriptor => {
  if (typeof value !== 'object' || value === null) return false;
  if (isMacroMarker(value)) return false;
  return 'id' in value && 'message' in value;
};
const isTemplateStringsArray = (
  value: unknown
): value is TemplateStringsArray => {
  return Array.isArray(value) && 'raw' in value && Array.isArray(value.raw);
};
const ESCAPED_META_OPTION_RE = /^_(id|comment|props)$/;
const buildICUFragment = (marker: ChoiceFields, name: string): string => {
  return `{${name}, ${marker.format}, ${marker.formattedOptions}}`;
};
const validateChoiceValue = (
  format: Choice['format'],
  labeledValue: unknown
): void => {
  if (isLabeledExpression(labeledValue)) return;
  if (isPlainObject(labeledValue)) {
    const keys = Object.keys(labeledValue);
    if (keys.length === 0) {
      throw new Error(
        `${format}(): Unexpected empty object as first argument. Use a labeled placeholder syntax: ${format}({ label: value }, { ... }).`
      );
    }
    throw new Error(
      `${format}(): Object with multiple keys (${keys.join(', ')}) as first argument. You probably put a value directly. This is not supported. Use a labeled placeholder syntax: ${format}({ label: value }, { ... }).`
    );
  }
  if (labeledValue === undefined) {
    throw new Error(
      `${format}(): First argument is undefined. Use a labeled placeholder syntax: ${format}({ label: value }, { ... }).`
    );
  }
  const type = typeof labeledValue;
  throw new Error(
    `${format}(): A raw value (${type}) was passed as first argument. Passing values directly is not supported because variable names cannot be inferred at runtime. Use a labeled placeholder syntax: ${format}({ label: value }, { ... }).`
  );
};
const buildChoiceMarker = (
  format: Choice['format'],
  labeledValue: unknown,
  options: Values
): Choice => {
  validateChoiceValue(format, labeledValue);
  const labeled = labeledValue as Values;
  const labeledName = Object.keys(labeled)[0]!;
  const value = labeled[labeledName];
  const nestedValues: Values = {};
  let optionIndex = 0;
  const optionParts: string[] = [];
  let offset: string | undefined;
  for (const [key, optionValue] of Object.entries(options)) {
    if (key === 'offset' && format !== 'select') {
      offset = `offset:${optionValue}`;
      continue;
    }
    const formatKey = /^\d+$/.test(key)
      ? `=${key}`
      : key.replace(ESCAPED_META_OPTION_RE, '$1');
    if (isMacroMarker(optionValue)) {
      const nestedName = optionValue.labeledName;
      const fragment = buildICUFragment(optionValue, nestedName);
      nestedValues[nestedName] = optionValue.value;
      Object.assign(nestedValues, optionValue.nestedValues);
      optionParts.push(`${formatKey} {${fragment}}`);
    } else if (isMessageDescriptor(optionValue)) {
      const nested = optionValue;
      optionParts.push(`${formatKey} {${nested.message ?? ''}}`);
      if (nested.values) {
        Object.assign(nestedValues, nested.values);
      }
    } else if (typeof optionValue === 'string') {
      optionParts.push(`${formatKey} {${optionValue}}`);
    } else {
      const placeholder = `_opt${optionIndex++}`;
      nestedValues[placeholder] = optionValue;
      optionParts.push(`${formatKey} {{${placeholder}}}`);
    }
  }
  if (offset !== undefined) {
    optionParts.unshift(offset);
  }
  const formattedOptions = optionParts.join(' ');
  const marker = {
    [RUNTIME_MACRO_BRAND]: true as const,
    format,
    labeledName,
    value,
    formattedOptions,
    nestedValues,
  };
  const message = buildICUFragment(marker, labeledName);
  const allValues = {
    [labeledName]: value,
    ...nestedValues,
  };
  return Object.assign(marker, {
    id: generateMessageId(message),
    message,
    values: Object.keys(allValues).length > 0 ? allValues : undefined,
  }) as unknown as Choice;
};
/** Creates a descriptor from a labeled template or a descriptor object. */
const msg = (
  literalsOrDescriptor: TemplateStringsArray | Values,
  ...expressions: unknown[]
): MessageDescriptor => {
  if (!isTemplateStringsArray(literalsOrDescriptor)) {
    const descriptor = literalsOrDescriptor as DescriptorInput;
    const context = descriptor.context;
    let descriptorMessage: string;
    let descriptorValues: Values | undefined;
    const rawMessage = descriptor.message;
    if (isMacroMarker(rawMessage)) {
      descriptorMessage = buildICUFragment(rawMessage, rawMessage.labeledName);
      descriptorValues = {
        [rawMessage.labeledName]: rawMessage.value,
        ...rawMessage.nestedValues,
      };
    } else if (
      typeof rawMessage === 'object' &&
      rawMessage !== null &&
      'message' in rawMessage
    ) {
      const nested = rawMessage;
      descriptorMessage = nested.message ?? '';
      descriptorValues = nested.values;
    } else {
      descriptorMessage = (rawMessage as string | undefined) ?? '';
    }
    const descriptorId =
      descriptor.id ?? generateMessageId(descriptorMessage, context);
    const descriptorResult: MessageDescriptor & { context?: string } = {
      id: descriptorId,
    };
    if (descriptorMessage) descriptorResult.message = descriptorMessage;
    if (descriptor.comment) descriptorResult.comment = descriptor.comment;
    if (context) descriptorResult.context = context;
    if (descriptorValues && Object.keys(descriptorValues).length > 0)
      descriptorResult.values = descriptorValues;
    return descriptorResult;
  }
  const literals = literalsOrDescriptor;
  let message = '';
  const values: Values = {};
  for (let index = 0; index < literals.length; index++) {
    message += literals[index];
    if (index < expressions.length) {
      const expression = expressions[index];
      validateExpression(expression, index);
      if (isMacroMarker(expression)) {
        if (!expression.labeledName) {
          throw new Error(
            `msg: A macro marker (${expression.format}) without a labeled name at position ${index}. Use a labeled placeholder syntax: ${expression.format}({ label: value }, { ... }).`
          );
        }
        message += buildICUFragment(expression, expression.labeledName);
        values[expression.labeledName] = expression.value;
        Object.assign(values, expression.nestedValues);
      } else {
        const labeled = expression as Values;
        const key = Object.keys(labeled)[0]!;
        values[key] = labeled[key];
        message += `{${key}}`;
      }
    }
  }
  const id = generateMessageId(message);
  const result: MessageDescriptor = { id, message };
  if (Object.keys(values).length > 0) result.values = values;
  return result;
};
const plural = (value: unknown, options: Values): Choice => {
  return buildChoiceMarker('plural', value, options);
};
const select = (value: unknown, options: Values): Choice => {
  return buildChoiceMarker('select', value, options);
};
const selectOrdinal = (value: unknown, options: Values): Choice => {
  return buildChoiceMarker('selectordinal', value, options);
};
const defineMessage = msg;

export { defineMessage, msg, plural, select, selectOrdinal };
