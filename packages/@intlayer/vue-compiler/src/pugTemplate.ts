import { createRequire } from 'node:module';
import type { ComponentExtraction, TextPart } from '@intlayer/config/extract';

/** Token of `pug-lexer`, located by 1-based line and column. */
type PugToken = {
  type: string;
  val?: unknown;
  name?: string;
  loc: {
    start: { line: number; column: number };
    end: { line: number; column: number };
  };
};

/** `lex` of `pug-lexer`. */
export type PugLexer = (source: string) => PugToken[];

/**
 * Lexer of the `pug` the project compiles its templates with. `pug-lexer`
 * is resolved from `pug`, which depends on it.
 *
 * @param filePath - Component file, where the resolution starts.
 */
export const loadPugLexer = (filePath: string): PugLexer | undefined => {
  try {
    const pugPath = createRequire(filePath).resolve('pug');

    return createRequire(pugPath)('pug-lexer') as PugLexer;
  } catch {
    return undefined;
  }
};

/** Elements whose text is code, not copy. */
const CODE_TAGS = new Set<string>(['script', 'style']);

/** `{{ expression }}` of a Vue text. */
const MUSTACHE_REGEX = /\{\{([\s\S]+?)\}\}/g;

/** JavaScript string literal of a Pug attribute, without escapes. */
const STRING_ATTRIBUTE_REGEX = /^(["'])([^"'\\]*)\1$/;

/** `settings-row` → `SettingsRow`, the name a component prop rule uses. */
const toPascalCase = (tagName: string): string =>
  tagName.replace(/(?:^|-)([a-z\d])/g, (_match, character: string) =>
    character.toUpperCase()
  );

/** Element state along the Pug indentation. */
type PugElement = { name: string; isSkipped: boolean };

type PugTemplateOptions = {
  lex: PugLexer;
  extraction: ComponentExtraction;
  /** Content of `<template lang="pug">`. */
  template: string;
  /** Offset of that content in the component. */
  offset: number;
  isOffsetIgnored: (offset: number) => boolean;
  isExtractedAttribute: (
    elementName: string | undefined,
    attributeName: string,
    value: string
  ) => boolean;
  /** Extracts the strings of a Vue expression between two offsets. */
  addExpression: (start: number, end: number) => void;
};

/**
 * Adds the texts and attributes of a Pug template to an extraction. Each
 * line of text is read on its own, its `{{ }}` interpolations kept in place.
 *
 * @returns The Vue expressions of the template, for the names they read.
 */
export const addPugTemplate = ({
  lex,
  extraction,
  template,
  offset,
  isOffsetIgnored,
  isExtractedAttribute,
  addExpression,
}: PugTemplateOptions): string[] => {
  const lineStarts = [0];

  for (const match of template.matchAll(/\n/g))
    lineStarts.push(match.index + 1);

  const toOffset = ({ line, column }: { line: number; column: number }) =>
    offset + (lineStarts[line - 1] ?? 0) + column - 1;

  const expressions: string[] = [];
  /** Elements opened by the indentation. */
  const blockElements: PugElement[] = [];
  /** Elements nested on one line (`li: a Text`). */
  let lineElements: PugElement[] = [];
  let current: PugElement | undefined;
  let isInPipelessText = false;

  const getEnclosingElement = (): PugElement | undefined =>
    current ?? lineElements.at(-1) ?? blockElements.at(-1);

  const addText = (text: string, start: number, end: number): void => {
    const parts: TextPart[] = [];
    let cursor = 0;

    for (const match of text.matchAll(MUSTACHE_REGEX)) {
      const rawExpression = match[1]!;
      const expression = rawExpression.trim();
      const expressionStart =
        start +
        match.index +
        2 +
        rawExpression.length -
        rawExpression.trimStart().length;

      parts.push(
        { text: text.slice(cursor, match.index) },
        {
          expression,
          start: expressionStart,
          end: expressionStart + expression.length,
        }
      );
      expressions.push(expression);
      addExpression(expressionStart, expressionStart + expression.length);
      cursor = match.index + match[0].length;
    }

    if (parts.length === 0) {
      extraction.addText(text, start, end, { prefix: '{{ ', suffix: ' }}' });
      return;
    }

    parts.push({ text: text.slice(cursor) });
    extraction.addInsertion(parts, start, end, {
      prefix: '{{ ',
      suffix: ' }}',
    });
  };

  const addAttribute = (token: PugToken): void => {
    const name = token.name ?? '';
    const value = typeof token.val === 'string' ? token.val : '';
    const start = toOffset(token.loc.start);
    const end = toOffset(token.loc.end);
    const element = getEnclosingElement();

    if (!element || element.isSkipped || isOffsetIgnored(start)) return;

    // `:title="…"`: the string holds a Vue expression
    if (/^(?::|v-bind:)/.test(name)) {
      const quote = value[0];

      if (
        (quote === '"' || quote === "'") &&
        !value.slice(1, -1).includes(quote)
      ) {
        const valueStart = end - value.length + 1;

        expressions.push(value.slice(1, -1));
        addExpression(valueStart, end - 1);
      }
      return;
    }

    const text = STRING_ATTRIBUTE_REGEX.exec(value)?.[2];
    const elementName = /^[A-Z]|-/.test(element.name)
      ? toPascalCase(element.name)
      : element.name;

    if (text !== undefined && isExtractedAttribute(elementName, name, text))
      extraction.addText(text, start, end, {
        prefix: `:${name}="`,
        suffix: '"',
      });
  };

  for (const token of lex(template)) {
    switch (token.type) {
      case 'tag': {
        const name = String(token.val);
        const parent = lineElements.at(-1) ?? blockElements.at(-1);

        current = {
          name,
          isSkipped: Boolean(parent?.isSkipped) || CODE_TAGS.has(name),
        };
        break;
      }
      case 'attribute': {
        // `translate="no"` and `v-pre` keep the element as written
        if (
          current &&
          ((token.name === 'translate' &&
            /^["']no["']$/.test(String(token.val))) ||
            token.name === 'v-pre')
        )
          current.isSkipped = true;

        addAttribute(token);
        break;
      }
      case ':':
        if (current) lineElements.push(current);
        current = undefined;
        break;
      case 'start-pipeless-text':
        isInPipelessText = true;
        break;
      case 'end-pipeless-text':
        isInPipelessText = false;
        break;
      case 'indent': {
        const element = getEnclosingElement();

        blockElements.push(element ?? { name: '', isSkipped: false });
        lineElements = [];
        current = undefined;
        break;
      }
      case 'outdent':
        blockElements.pop();
        lineElements = [];
        current = undefined;
        break;
      case 'newline':
        if (isInPipelessText) break;

        lineElements = [];
        current = undefined;
        break;
      case 'text': {
        const text = String(token.val ?? '');
        const start = toOffset(token.loc.start);
        const element = getEnclosingElement();

        if (text.trim() && !element?.isSkipped && !isOffsetIgnored(start))
          addText(text, start, toOffset(token.loc.end));
        break;
      }
      default:
        break;
    }
  }

  return expressions;
};
