/**
 * Reader and editor of JSON, JSONC and JSON5 documents that keeps the source
 * text: a change only rewrites the values that differ, so comments, key
 * order, indentation and the layout of the other values survive.
 */

type JSONPrimitive = string | number | boolean | null;

type JSONPrimitiveNode = {
  type: 'primitive';
  start: number;
  end: number;
  value: JSONPrimitive;
};

type JSONArrayNode = {
  type: 'array';
  start: number;
  end: number;
  items: JSONNode[];
};

type JSONProperty = {
  key: string;
  start: number;
  value: JSONNode;
};

type JSONObjectNode = {
  type: 'object';
  start: number;
  end: number;
  properties: JSONProperty[];
};

type JSONNode = JSONPrimitiveNode | JSONArrayNode | JSONObjectNode;

/** Replacement of a range of the source text. */
type TextEdit = { start: number; end: number; text: string };

const ESCAPED_CHARACTERS: Record<string, string> = {
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
  v: '\v',
  '0': '\0',
};

const IDENTIFIER_EXPRESSION =
  /[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*/uy;

const NUMBER_EXPRESSION =
  /[+-]?(?:Infinity|NaN|0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/y;

const DEFAULT_INDENTATION = '  ';

/**
 * Position of the next character that is neither a blank nor in a comment,
 * `undefined` when a comment is not closed.
 */
const skipBlanksFrom = (text: string, start: number): number | undefined => {
  let position = start;

  while (position < text.length) {
    if (/\s/.test(text[position]!)) {
      position++;
    } else if (text.startsWith('//', position)) {
      const lineEnd = text.indexOf('\n', position);
      position = lineEnd === -1 ? text.length : lineEnd;
    } else if (text.startsWith('/*', position)) {
      const commentEnd = text.indexOf('*/', position + 2);
      if (commentEnd === -1) return undefined;
      position = commentEnd + 2;
    } else {
      return position;
    }
  }

  return position;
};

/** Parses a document into nodes holding their position in the source. */
const parseNodes = (text: string): JSONNode => {
  let position = text.startsWith('\uFEFF') ? 1 : 0;

  const fail = (message: string): never => {
    const lines = text.slice(0, position).split('\n');

    throw new SyntaxError(
      `${message} at line ${lines.length}, column ${lines.at(-1)!.length + 1}`
    );
  };

  const skipBlanks = (): void => {
    position = skipBlanksFrom(text, position) ?? fail('Unterminated comment');
  };

  const readString = (): string => {
    const quote = text[position]!;
    let value = '';
    position++;

    while (text[position] !== quote) {
      const character = text[position];

      if (character === undefined || character === '\n') {
        fail('Unterminated string');
      }

      if (character !== '\\') {
        value += character;
        position++;
        continue;
      }

      const escaped = text[position + 1] ?? '';

      if (escaped === 'u' || escaped === 'x') {
        const length = escaped === 'u' ? 4 : 2;
        const code = text.slice(position + 2, position + 2 + length);
        if (!new RegExp(`^[\\da-fA-F]{${length}}$`).test(code)) {
          fail('Invalid escape sequence');
        }
        value += String.fromCharCode(Number.parseInt(code, 16));
        position += 2 + length;
      } else if (escaped === '\r' || escaped === '\n') {
        // Line continuation
        position += text.startsWith('\r\n', position + 1) ? 3 : 2;
      } else {
        value += ESCAPED_CHARACTERS[escaped] ?? escaped;
        position += 2;
      }
    }

    position++;

    return value;
  };

  const readIdentifier = (): string | undefined => {
    IDENTIFIER_EXPRESSION.lastIndex = position;
    const identifier = IDENTIFIER_EXPRESSION.exec(text)?.[0];
    if (identifier) position += identifier.length;

    return identifier;
  };

  const readPrimitive = (): JSONPrimitiveNode => {
    const start = position;
    const character = text[position];

    if (character === '"' || character === "'") {
      const value = readString();

      return { type: 'primitive', start, end: position, value };
    }

    NUMBER_EXPRESSION.lastIndex = position;
    const number = NUMBER_EXPRESSION.exec(text)?.[0];

    if (number) {
      position += number.length;
      const isNegative = number.startsWith('-');
      const absoluteValue = Number(number.replace(/^[+-]/, ''));

      return {
        type: 'primitive',
        start,
        end: position,
        value: isNegative ? -absoluteValue : absoluteValue,
      };
    }

    const keyword = readIdentifier();
    const keywords: Record<string, JSONPrimitive> = {
      true: true,
      false: false,
      null: null,
    };

    if (keyword === undefined || !Object.hasOwn(keywords, keyword)) {
      position = start;
      fail(
        character === undefined
          ? 'Unexpected end of file'
          : `Unexpected \`${character}\``
      );
    }

    return {
      type: 'primitive',
      start,
      end: position,
      value: keywords[keyword!]!,
    };
  };

  const readArray = (): JSONArrayNode => {
    const start = position;
    const items: JSONNode[] = [];
    position++;
    skipBlanks();

    while (text[position] !== ']') {
      items.push(readValue());
      skipBlanks();

      if (text[position] === ',') {
        position++;
        skipBlanks();
      } else if (text[position] !== ']') {
        fail('Expected `,` or `]`');
      }
    }

    position++;

    return { type: 'array', start, end: position, items };
  };

  const readObject = (): JSONObjectNode => {
    const start = position;
    const properties: JSONProperty[] = [];
    position++;
    skipBlanks();

    while (text[position] !== '}') {
      const propertyStart = position;
      const isQuoted = text[position] === '"' || text[position] === "'";
      const key = isQuoted ? readString() : readIdentifier();

      if (key === undefined) fail('Expected a property name');

      skipBlanks();
      if (text[position] !== ':') fail('Expected `:`');
      position++;
      skipBlanks();

      properties.push({
        key: key!,
        start: propertyStart,
        value: readValue(),
      });
      skipBlanks();

      if (text[position] === ',') {
        position++;
        skipBlanks();
      } else if (text[position] !== '}') {
        fail('Expected `,` or `}`');
      }
    }

    position++;

    return { type: 'object', start, end: position, properties };
  };

  const readValue = (): JSONNode => {
    if (text[position] === '{') return readObject();
    if (text[position] === '[') return readArray();

    return readPrimitive();
  };

  skipBlanks();
  const node = readValue();
  skipBlanks();
  if (position < text.length) fail(`Unexpected \`${text[position]}\``);

  return node;
};

const toValue = (node: JSONNode): unknown => {
  if (node.type === 'primitive') return node.value;
  if (node.type === 'array') return node.items.map(toValue);

  return Object.fromEntries(
    node.properties.map(({ key, value }) => [key, toValue(value)])
  );
};

/**
 * Parses a JSON, JSONC or JSON5 document.
 *
 * @throws A `SyntaxError` with the line and column of the problem.
 */
export const parseJSONDocument = (text: string): unknown =>
  toValue(parseNodes(text));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Unit of indentation of a document: that of its first indented line. */
const getIndentationUnit = (text: string): string | undefined =>
  /[{[][^\S\r\n]*\r?\n([ \t]+)/.exec(text)?.[1];

/**
 * Edits a JSON, JSONC or JSON5 document so it holds another value.
 *
 * @param text - Source of the document.
 * @param nextValue - Value the document must hold.
 * @returns The same text when the value is already the one of the document.
 */
export const editJSONDocument = (text: string, nextValue: unknown): string => {
  const root = parseNodes(text);
  const lineEnding = text.includes('\r\n') ? '\r\n' : '\n';
  const indentationUnit = getIndentationUnit(text) ?? DEFAULT_INDENTATION;
  const isMinified = !text.trim().includes('\n') && root.end - root.start > 2;
  const edits: TextEdit[] = [];

  const getLineIndentation = (position: number): string => {
    const lineStart = text.lastIndexOf('\n', position - 1) + 1;

    return /^[ \t]*/.exec(text.slice(lineStart))![0];
  };

  const stringify = (value: unknown, indentation: string): string =>
    isMinified
      ? JSON.stringify(value)
      : JSON.stringify(value, null, indentationUnit).replaceAll(
          '\n',
          `${lineEnding}${indentation}`
        );

  /** Position after the comma following a value, if it has one. */
  const getCommaEnd = (position: number): number | undefined => {
    const nextPosition = skipBlanksFrom(text, position);

    return nextPosition !== undefined && text[nextPosition] === ','
      ? nextPosition + 1
      : undefined;
  };

  const editObject = (
    node: JSONObjectNode,
    nextObject: Record<string, unknown>
  ): void => {
    const keptProperties = node.properties.filter(({ key }) =>
      Object.hasOwn(nextObject, key)
    );
    const existingKeys = new Set(keptProperties.map(({ key }) => key));
    const addedEntries = Object.entries(nextObject).filter(
      ([key, value]) => !existingKeys.has(key) && value !== undefined
    );
    const lastKeptProperty = keptProperties.at(-1);
    const firstProperty = node.properties[0];

    if (!lastKeptProperty || !firstProperty) {
      if (node.properties.length > 0 || addedEntries.length > 0) {
        edits.push({
          start: node.start,
          end: node.end,
          text: stringify(nextObject, getLineIndentation(node.start)),
        });
      }
      return;
    }

    for (const property of keptProperties) {
      editValue(property.value, nextObject[property.key]);
    }

    const getPropertyEnd = ({ value }: JSONProperty): number =>
      getCommaEnd(value.end) ?? value.end;

    /** End of the removed properties following each other from an index. */
    const getRemovedEnd = (firstIndex: number): number => {
      let end = getPropertyEnd(node.properties[firstIndex]!);

      for (const nextProperty of node.properties.slice(firstIndex + 1)) {
        const isFollowing =
          !existingKeys.has(nextProperty.key) &&
          text.slice(end, nextProperty.start).trim() === '';

        if (!isFollowing) break;

        end = getPropertyEnd(nextProperty);
      }

      return end;
    };

    for (const [index, property] of node.properties.entries()) {
      if (existingKeys.has(property.key)) continue;

      const previousProperty = node.properties[index - 1];
      const textBefore = text.slice(
        previousProperty?.value.end ?? node.start,
        property.start
      );
      const blankLength = /\s*$/.exec(textBefore)![0].length;
      // What follows would join a comment ending with the removed line
      const isCommentOpen =
        /\/\/[^\n]*$/.test(textBefore.trimEnd()) &&
        !/^[^\S\n]*\n/.test(text.slice(getRemovedEnd(index)));

      edits.push({
        start: property.start - blankLength,
        end: getPropertyEnd(property),
        text: isCommentOpen ? lineEnding : '',
      });
    }

    const commaEnd = getCommaEnd(lastKeptProperty.value.end);
    const hasRemovedAfter =
      node.properties.at(-1) !== lastKeptProperty && commaEnd !== undefined;
    const isTrailingCommaKept =
      commaEnd !== undefined &&
      getCommaEnd(node.properties.at(-1)!.value.end) !== undefined;

    if (addedEntries.length === 0) {
      // The comma separated the last property from a removed one
      if (hasRemovedAfter && !isTrailingCommaKept) {
        edits.push({ start: commaEnd - 1, end: commaEnd, text: '' });
      }
      return;
    }

    const isInline = !text
      .slice(node.start, firstProperty.start)
      .includes('\n');
    const indentation = getLineIndentation(firstProperty.start);
    const separator = isInline
      ? isMinified && !/,\s/.test(text)
        ? ''
        : ' '
      : `${lineEnding}${indentation}`;
    const addedText = addedEntries
      .map(
        ([key, value]) =>
          `${separator}${JSON.stringify(key)}:${isMinified && !/":\s/.test(text) ? '' : ' '}${stringify(value, isInline ? '' : indentation)}`
      )
      .join(',');

    edits.push(
      commaEnd === undefined
        ? {
            start: lastKeptProperty.value.end,
            end: lastKeptProperty.value.end,
            text: `,${addedText}`,
          }
        : {
            start: commaEnd,
            end: commaEnd,
            text: `${addedText}${isTrailingCommaKept ? ',' : ''}`,
          }
    );
  };

  const editValue = (node: JSONNode, nextNodeValue: unknown): void => {
    if (node.type === 'object' && isRecord(nextNodeValue)) {
      editObject(node, nextNodeValue);
      return;
    }

    if (
      node.type === 'array' &&
      Array.isArray(nextNodeValue) &&
      node.items.length === nextNodeValue.length
    ) {
      for (const [index, item] of node.items.entries()) {
        editValue(item, nextNodeValue[index]);
      }
      return;
    }

    if (node.type === 'primitive' && Object.is(node.value, nextNodeValue)) {
      return;
    }

    edits.push({
      start: node.start,
      end: node.end,
      text: stringify(nextNodeValue, getLineIndentation(node.start)),
    });
  };

  editValue(root, nextValue);

  // At the same position, the additions pushed last come before the removals
  const orderedEdits = edits
    .sort((first, second) => second.start - first.start)
    .reverse();
  const editedParts: string[] = [];
  let position = 0;

  for (const edit of orderedEdits) {
    editedParts.push(text.slice(position, edit.start), edit.text);
    position = edit.end;
  }

  return editedParts.join('') + text.slice(position);
};

/** Source of a new JSON document. */
export const createJSONDocument = (value: unknown): string =>
  `${JSON.stringify(value, null, DEFAULT_INDENTATION)}\n`;
