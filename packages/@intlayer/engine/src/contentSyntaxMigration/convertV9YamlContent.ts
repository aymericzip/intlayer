import { isDeepStrictEqual } from 'node:util';
import {
  hasV9ContentNodes,
  V9_NODE_TYPE_KEY,
  v9ToV10Content,
} from '@intlayer/core/messageFormat';
import { parseYaml, stringifyYaml } from '@intlayer/core/utils';
import {
  COMPUTED_NODE_ATTRIBUTES,
  type ContentNodeType,
  escapeFieldKey,
  getNodeAttributeKey,
  getNodeKey,
  isEscapedFieldKey,
  isNodeAttributeKey,
  isNodeKey,
  NESTED,
  NODE_ATTRIBUTES,
  NODE_KEY_PREFIX,
  NODE_KEYS,
  type NodeAttributeName,
} from '@intlayer/types/nodeType';

/** Result of the conversion of a YAML content file. */
export type ConvertedYamlContent = {
  /** New source of the file. */
  fileContent: string;
  /** Whether the file was printed again from its data (comments lost). */
  isReformatted: boolean;
  /** Nodes the conversion refused (unknown node type, misplaced attribute…). */
  errors: Error[];
};

/** `  - key: value` → indent, dashes and key of a line. */
const KEY_LINE_EXPRESSION =
  /^(?<indent>[ ]*)(?<dashes>(?:-[ ]+)*)(?<quote>["']?)(?<key>[^\s"':#][^"':#]*?)\k<quote>[ ]*:(?=\s|$)(?<rest>.*)$/;

/** A YAML line holding a key. */
type KeyLine = {
  /** Column of the key, after the sequence dashes. */
  column: number;
  /** Text before the key: indentation and sequence dashes. */
  prefix: string;
  key: string;
  /** Text after the colon. */
  rest: string;
};

const parseKeyLine = (line: string): KeyLine | undefined => {
  const match = KEY_LINE_EXPRESSION.exec(line);

  if (!match?.groups) return undefined;

  const { indent = '', dashes = '', key = '', rest = '' } = match.groups;

  return {
    column: indent.length + dashes.length,
    prefix: `${indent}${dashes}`,
    key,
    rest,
  };
};

/** Column of the first character of a line, `undefined` when blank or a comment. */
const getContentColumn = (line: string): number | undefined => {
  const trimmedLine = line.trimStart();

  if (trimmedLine === '' || trimmedLine.startsWith('#')) return undefined;

  return line.length - trimmedLine.length;
};

/** Writes a key line with another key, the indentation kept. */
const withKey = (keyLine: KeyLine, key: string): string =>
  `${keyLine.prefix}${key}:${keyLine.rest}`;

/** Scalar written after a key (`key: value # comment`), unquoted. */
const getScalar = (rest: string): string =>
  rest
    .replace(/[ ]+#.*$/, '')
    .trim()
    .replace(/^(["'])(.*)\1$/, '$2');

/** Siblings of a mapping: index of each key line at `column`, in `[start, end)`. */
type Sibling = { index: number; keyLine: KeyLine };

/**
 * Rewrites the first v9 node of `lines` in place.
 *
 * @returns Whether a node was rewritten.
 */
const convertFirstV9Node = (lines: string[]): boolean => {
  const nodeTypeIndex = lines.findIndex((line) => {
    const keyLine = parseKeyLine(line);

    return (
      keyLine?.key === V9_NODE_TYPE_KEY &&
      Object.hasOwn(NODE_KEYS, getScalar(keyLine.rest))
    );
  });

  if (nodeTypeIndex === -1) return false;

  const nodeTypeLine = parseKeyLine(lines[nodeTypeIndex]!)!;
  const { column } = nodeTypeLine;
  const nodeType = getScalar(nodeTypeLine.rest) as ContentNodeType;

  // Bounds of the mapping holding `nodeType`
  let start = nodeTypeIndex;

  while (start > 0 && !nodeTypeLine.prefix.trimStart().startsWith('-')) {
    const previousLine = lines[start - 1]!;
    const previousColumn = getContentColumn(previousLine);

    if (previousColumn === undefined || previousColumn > column) {
      start--;
      continue;
    }

    const previousKeyLine = parseKeyLine(previousLine);

    if (previousKeyLine?.column !== column) break;

    start--;

    // First key of a sequence item
    if (previousKeyLine.prefix.trimStart().startsWith('-')) break;
  }

  let end = nodeTypeIndex + 1;

  while (end < lines.length) {
    const lineColumn = getContentColumn(lines[end]!);

    if (lineColumn !== undefined && lineColumn < column) break;

    const keyLine = parseKeyLine(lines[end]!);

    // Next item of the sequence
    if (
      keyLine?.column === column &&
      keyLine.prefix.trimStart().startsWith('-')
    ) {
      break;
    }

    end++;
  }

  const siblings: Sibling[] = [];

  for (let index = start; index < end; index++) {
    const keyLine = parseKeyLine(lines[index]!);

    if (keyLine?.column === column) siblings.push({ index, keyLine });
  }

  /** Lines of a sibling: its key line and the deeper lines below it. */
  const getSiblingEnd = (siblingIndex: number): number =>
    siblings[siblingIndex + 1]?.index ?? end;

  const nodeKey = getNodeKey(nodeType);
  const replacement: string[] = [];
  const isSequenceItem = siblings[0]?.keyLine.prefix
    .trimStart()
    .startsWith('-');
  const indentation = ' '.repeat(column);

  for (const [siblingIndex, { index, keyLine }] of siblings.entries()) {
    const siblingLines = lines.slice(index + 1, getSiblingEnd(siblingIndex));

    if (keyLine.key === V9_NODE_TYPE_KEY) continue;

    if (keyLine.key === nodeType) {
      if (nodeType !== NESTED) {
        replacement.push(withKey(keyLine, nodeKey), ...siblingLines);
        continue;
      }

      // `nested:` + `dictionaryKey:` / `path:` below → `$nest:` + `$path:`
      const nestedFields = new Map(
        siblingLines.flatMap((line) => {
          const nestedKeyLine = parseKeyLine(line);

          return nestedKeyLine
            ? [[nestedKeyLine.key, getScalar(nestedKeyLine.rest)] as const]
            : [];
        })
      );
      const dictionaryKey = nestedFields.get('dictionaryKey');

      if (dictionaryKey === undefined) return false;

      replacement.push(
        `${indentation}${nodeKey}: ${JSON.stringify(dictionaryKey)}`
      );

      const path = nestedFields.get('path');

      if (path !== undefined) {
        replacement.push(
          `${indentation}${getNodeAttributeKey('path')}: ${JSON.stringify(path)}`
        );
      }
      continue;
    }

    const isKeptAttribute =
      NODE_ATTRIBUTES[nodeType]?.includes(keyLine.key as NodeAttributeName) &&
      !COMPUTED_NODE_ATTRIBUTES.includes(keyLine.key as NodeAttributeName);

    if (isKeptAttribute) {
      replacement.push(
        withKey(keyLine, getNodeAttributeKey(keyLine.key as NodeAttributeName)),
        ...siblingLines
      );
    }
  }

  if (replacement.length === 0) return false;

  // The sequence dash belonged to the first key of the item
  if (isSequenceItem) {
    const firstKeyLine = parseKeyLine(replacement[0]!);

    if (firstKeyLine && !firstKeyLine.prefix.trimStart().startsWith('-')) {
      replacement[0] = `${siblings[0]!.keyLine.prefix}${replacement[0]!.trimStart()}`;
    }
  }

  lines.splice(start, end - start, ...replacement);

  return true;
};

/** Escapes the content fields starting with `$` (`$price` → `$$price`). */
const escapeDollarFields = (lines: string[], isDeclaration: boolean): void => {
  let isInContent = !isDeclaration;

  for (const [index, line] of lines.entries()) {
    const keyLine = parseKeyLine(line);

    if (!keyLine) continue;

    if (isDeclaration && keyLine.column === 0) {
      isInContent = keyLine.key === 'content';
      continue;
    }

    if (
      isInContent &&
      keyLine.key.startsWith(NODE_KEY_PREFIX) &&
      !isEscapedFieldKey(keyLine.key) &&
      !isNodeKey(keyLine.key) &&
      !isNodeAttributeKey(keyLine.key)
    ) {
      lines[index] = withKey(keyLine, escapeFieldKey(keyLine.key));
    }
  }
};

/** A `nodeType` naming a known node type, anywhere in a YAML source. */
const V9_NODE_TYPE_EXPRESSION = new RegExp(
  `(?:^|[\\s{,-])["']?${V9_NODE_TYPE_KEY}["']?[ ]*:[ ]*["']?(?:${Object.keys(NODE_KEYS).join('|')})["']?(?=[\\s,}]|$)`,
  'm'
);

/** Whether the YAML lines declare a dictionary (`key:` and `content:` at the root). */
const isDeclarationSource = (lines: string[]): boolean => {
  const rootKeys = new Set(
    lines.flatMap((line) => {
      const keyLine = parseKeyLine(line);

      return keyLine?.column === 0 ? [keyLine.key] : [];
    })
  );

  return rootKeys.has('key') && rootKeys.has('content');
};

/** Data of a YAML source, `undefined` when the in-house parser cannot read it. */
const tryParseYaml = (fileContent: string): unknown => {
  try {
    return parseYaml(fileContent) ?? undefined;
  } catch {
    return undefined;
  }
};

/**
 * Converts the v9 content nodes of a `.content.yaml` (`.yml`) or of a YAML
 * content rule file to the v10 syntax. Block mappings are rewritten line by
 * line, so comments, key order and quoting are kept. The computed attributes
 * (`fields`, `tags`…) are left out.
 *
 * A node the line rewrite cannot reach, such as one written in a flow mapping
 * (`{ nodeType: translation, … }`), is converted by printing the file again
 * from its data (`isReformatted`: comments and layout are lost).
 *
 * @returns `undefined` when the file holds no v9 node.
 */
export const convertV9YamlContent = (
  fileContent: string
): ConvertedYamlContent | undefined => {
  if (!V9_NODE_TYPE_EXPRESSION.test(fileContent)) return undefined;

  const lines = fileContent.split(/\r?\n/);
  const lineSeparator = fileContent.includes('\r\n') ? '\r\n' : '\n';
  const isDeclaration = isDeclarationSource(lines);
  // One pass per node at most
  const maximumPasses = lines.length;

  for (let pass = 0; pass < maximumPasses; pass++) {
    if (!convertFirstV9Node(lines)) break;
  }

  escapeDollarFields(lines, isDeclaration);

  const convertedFileContent = lines.join(lineSeparator);
  const errors: Error[] = V9_NODE_TYPE_EXPRESSION.test(convertedFileContent)
    ? [
        new Error(
          `"${V9_NODE_TYPE_KEY}" left in a flow mapping or an unexpected layout: convert it by hand`
        ),
      ]
    : [];

  // Checked against the converter when the in-house parser reads the file
  // (it misreads deep block mappings: then the nodes it finds are not these)
  const source = tryParseYaml(fileContent);

  if (source === undefined || !hasV9ContentNodes(source)) {
    return { fileContent: convertedFileContent, isReformatted: false, errors };
  }

  const sourceRecord = source as Record<string, unknown>;
  const conversionErrors: Error[] = [];
  const convertContent = (content: unknown): unknown =>
    v9ToV10Content(content, {
      omitComputedAttributes: true,
      onError: (error) => {
        conversionErrors.push(error);
      },
    });
  const expected = isDeclaration
    ? { ...sourceRecord, content: convertContent(sourceRecord.content) }
    : convertContent(source);

  if (isDeepStrictEqual(tryParseYaml(convertedFileContent), expected)) {
    return {
      fileContent: convertedFileContent,
      isReformatted: false,
      errors: [...errors, ...conversionErrors],
    };
  }

  return {
    fileContent: stringifyYaml(expected),
    isReformatted: true,
    errors: conversionErrors,
  };
};
