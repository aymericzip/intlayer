import { V9_NODE_TYPE_KEY } from '@intlayer/core/messageFormat';
import {
  isContentNode,
  isEscapedFieldKey,
  NODE_KEY_PREFIX,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';
import { findDictionaryKeyDeclaration } from './dictionaryKeyOccurrences';
import { isPlainObject, parseJsonDocument } from './jsonDocument';
import {
  getPropertyKeyName,
  type OxcNode,
  parseText,
  walkAst,
} from './oxcUtils';

// Group 2: quoted value   — key: "foo" | key: 'foo' | key: `foo`  (TS/JS/JSON)
// Group 3: unquoted value — key: foo-bar                           (YAML / Markdown frontmatter)
const KEY_DECLARATION_REGULAR_EXPRESSION =
  /(?:^|[{,\s])"?key"?\s*:\s*(?:(['"`])([^'"`\r\n]+)\1|([^ \t'"`{},\r\n]+))/g;

/**
 * If `offset` falls within the `key:` declaration of a content file,
 * return the declared key string; otherwise return null.
 * Handles:
 * - Quoted values: key: "foo" | key: 'foo' | key: `foo`  (TS/JS)
 * - JSON values:   "key": "foo"                          (JSON/JSON5/JSONC)
 * - Bare values:   key: foo-bar                          (YAML / Markdown frontmatter)
 *
 * @param filePath - Path of the content file: tells its dictionary key from a
 * content field named `key`.
 */
export const findKeyInContentFile = (
  text: string,
  offset: number,
  filePath?: string
): string | null => {
  const declaration = filePath
    ? findDictionaryKeyDeclaration(text, filePath)
    : null;

  for (const match of text.matchAll(KEY_DECLARATION_REGULAR_EXPRESSION)) {
    const start = match.index!;
    const end = start + match[0].length;

    if (offset < start || offset > end) continue;

    const isContentField =
      declaration && (declaration.start < start || declaration.start > end);

    return isContentField ? null : (match[2] ?? match[3] ?? null);
  }

  return null;
};

/**
 * If `offset` falls on a content field property key inside an intlayer content
 * file, return the dictionary key, the leaf field name, and the full field path.
 *
 * The `fileExtension` parameter controls which parser is used:
 *
 * - `.json` / `.json5` / `.jsonc` → dedicated JSON parser
 * - `.yaml` / `.yml`              → YAML regex heuristic
 * - `.md` / `.mdx`                → always null (body is the content value)
 * - everything else               → Oxc AST (TS/JS/TSX/JSX)
 *
 * When `fileExtension` is omitted the function falls back to Oxc, then to
 * JSON/YAML heuristics based on text shape.
 */
export const findContentFieldAtOffset = (
  text: string,
  offset: number,
  fileExtension?: string
): FieldResult | null => {
  const ext = fileExtension?.toLowerCase() ?? '';

  // Markdown has no individual navigable content fields
  if (ext === '.md' || ext === '.mdx') return null;

  // JSON / JSON5 / JSONC
  if (ext === '.json' || ext === '.json5' || ext === '.jsonc') {
    return findContentFieldAtOffsetJson(text, offset);
  }

  // YAML / YML
  if (ext === '.yaml' || ext === '.yml') {
    return findContentFieldAtOffsetYaml(text, offset);
  }

  // TS / JS / TSX / JSX — use Oxc AST
  const program = parseText(text);
  if (program) {
    return findContentFieldAtOffsetOxc(text, offset, program);
  }

  // Oxc failed to parse — fall back on content-shape heuristics
  // JSON: starts with optional whitespace then `{`
  if (/^\s*\{/.test(text)) {
    return findContentFieldAtOffsetJson(text, offset);
  }

  // Markdown: YAML frontmatter fence with no `content:` block
  if (/^---\s*\r?\n/.test(text)) {
    if (!/^content\s*:/m.test(text)) return null;
  }

  // YAML (or anything else with a content: block)
  return findContentFieldAtOffsetYaml(text, offset);
};

// ---------------------------------------------------------------------------
// Helpers shared by the Oxc and YAML/JSON fallback paths
// ---------------------------------------------------------------------------

/**
 * All Intlayer helper function names whose arguments are locale-map or
 * control-flow data — NOT navigable content field names.  The walker must
 * treat these calls as opaque leaf values and never descend into them.
 *
 * `t`      – translation    ({ en: "…", fr: "…" })
 * `enu`    – enumeration    ({ "0": "…", ">5": "…" })
 * `cond`   – condition      ({ true: "…", false: "…" })
 * `plural` – plural rules   ({ one: "…", other: "…" })
 * `gender` – gender rules   ({ male: "…", female: "…", other: "…" })
 * `select` – select cases    ({ Draft: "…", Published: "…", fallback: "…" })
 * `insert` – insertion      ("Hello {{name}}!")
 * `nest`   – nested dict    ("navbar")
 * `md`     – markdown       ("# …")
 * `file`   – file reference ("./path/to/file.txt")
 * `html`   – html content   ("<p>…</p>")
 */
const INTLAYER_LEAF_CALL_NAMES: ReadonlySet<string> = new Set([
  't',
  'enu',
  'cond',
  'plural',
  'gender',
  'select',
  'insert',
  'nest',
  'md',
  'file',
  'html',
]);

/** Returns true when `node` is a call to any intlayer leaf helper function. */
const isIntlayerLeafCall = (node: OxcNode): boolean => {
  if (node['type'] !== 'CallExpression') return false;
  const callee = node['callee'] as OxcNode | undefined;
  return (
    callee?.['type'] === 'Identifier' &&
    INTLAYER_LEAF_CALL_NAMES.has(callee['name'] as string)
  );
};

/** Extract a string value from a Literal / StringLiteral / TemplateLiteral node. */
const getStringValue = (node: OxcNode): string | null => {
  if (
    (node['type'] === 'Literal' || node['type'] === 'StringLiteral') &&
    typeof node['value'] === 'string'
  ) {
    return node['value'] as string;
  }
  if (node['type'] === 'TemplateLiteral') {
    const quasis = node['quasis'] as OxcNode[] | undefined;
    const valueNode = quasis?.[0]?.['value'] as OxcNode | undefined;
    return (
      (valueNode?.['cooked'] as string | undefined) ??
      (valueNode?.['raw'] as string | undefined) ??
      null
    );
  }
  return null;
};

// ---------------------------------------------------------------------------
// JSON content-file support
// ---------------------------------------------------------------------------

/**
 * Whether a key belongs to the `$` content syntax (`$t`, `$variable`…): not a
 * navigable content field. Escaped fields (`$$price`) are fields.
 */
const isContentSyntaxKey = (key: string): boolean =>
  key.startsWith(NODE_KEY_PREFIX) && !isEscapedFieldKey(key);

/** Whether a value is a content node, in the v10 or the v9 syntax. */
const isNode = (value: Record<string, unknown>): boolean =>
  isContentNode(value) || typeof value[V9_NODE_TYPE_KEY] === 'string';

type FieldResult = {
  dictionaryKey: string;
  fieldName: string;
  fieldPath: string[];
};

/** A content field of a JSON content file, with the span of its key. */
export type JsonContentField = {
  dottedKey: string;
  fieldPath: string[];
  start: number;
  end: number;
};

/**
 * Every content field declared in a JSON/JSON5/JSONC content file, nested
 * ones as dotted keys, each with the span of its quoted key. Typed nodes
 * (`translation`, `insertion`, …) are leaves. Returns `[]` for invalid JSON.
 */
export const collectJsonContentFields = (text: string): JsonContentField[] => {
  const document = parseJsonDocument(text);
  const contentObject = document?.value['content'];

  if (!document || !isPlainObject(contentObject)) return [];

  const fields: JsonContentField[] = [];

  const walk = (
    objectValue: Record<string, unknown>,
    parentPath: string[]
  ): void => {
    for (const [fieldName, fieldValue] of Object.entries(objectValue)) {
      // A `$` syntax key (`$t`, `$variable`) is not a content field
      if (isContentSyntaxKey(fieldName)) continue;

      const fieldPath = [...parentPath, fieldName];
      const span = document.getKeySpan(['content', ...fieldPath]);

      if (!span) continue;

      // Fields are named as read: `$$price` is the field `$price`
      const readFieldPath = fieldPath.map(unescapeFieldKey);

      fields.push({
        dottedKey: readFieldPath.join('.'),
        fieldPath: readFieldPath,
        ...span,
      });

      if (isPlainObject(fieldValue) && !isNode(fieldValue)) {
        walk(fieldValue, fieldPath);
      }
    }
  };

  walk(contentObject, []);

  return fields;
};

/**
 * Parse a JSON/JSON5/JSONC content file and, if `offset` falls on a content
 * field key, return the dictionary key, leaf field name, and full field path.
 *
 * Returns null when:
 * - The text is not valid JSON
 * - The cursor is not on a navigable content field key
 * - The key belongs to the `$` content syntax (`$t`, `$variable`, …)
 */
const findContentFieldAtOffsetJson = (
  text: string,
  offset: number
): FieldResult | null => {
  const dictionaryKey = parseJsonDocument(text)?.value['key'];

  if (typeof dictionaryKey !== 'string' || !dictionaryKey) return null;

  const field = collectJsonContentFields(text).find(
    ({ start, end }) => offset >= start && offset <= end
  );

  return field
    ? {
        dictionaryKey,
        fieldName: field.fieldPath.at(-1)!,
        fieldPath: field.fieldPath,
      }
    : null;
};

// ---------------------------------------------------------------------------
// YAML / Markdown frontmatter fallback
// ---------------------------------------------------------------------------

/**
 * Locale-code pattern — keys matching this inside YAML content blocks are
 * translation locale identifiers, not navigable content fields.
 */
const LOCALE_CODE_PATTERN = /^[a-z]{2}(-[A-Z]{2})?$/;

/**
 * Improved regex fallback for YAML and Markdown content files.
 *
 * Strategy:
 * 1. Extract the dictionary key from the frontmatter / top-level `key:` line.
 * 2. Locate the `content:` section (YAML files only; Markdown has no `content:` block).
 * 3. Within the content section, find all `fieldName:` patterns at consistent
 *    indentation levels, skipping `$` syntax keys and locale codes.
 * 4. Check whether `offset` falls within one of those key spans.
 * 5. Return a single-element `fieldPath` (deep path tracking is impractical
 *    without a full YAML parser, but single-level is enough for most use cases).
 *
 * For Markdown files, `findContentFieldAtOffset` always returns null because
 * the body text is the content value — individual content "fields" are not
 * declared as separate properties.
 */
const findContentFieldAtOffsetYaml = (
  text: string,
  offset: number
): FieldResult | null => {
  // Extract dictionary key
  const keyMatch =
    /^key\s*:\s*(?:(['"`])([^'"`\r\n]+)\1|([^\s'"`{},\r\n]+))/m.exec(text);
  if (!keyMatch) return null;
  const dictionaryKey = keyMatch[2] ?? keyMatch[3];
  if (!dictionaryKey) return null;

  // Find the content: section start
  const contentSectionMatch = /^content\s*:/m.exec(text);
  if (!contentSectionMatch) return null;
  const contentStart =
    contentSectionMatch.index + contentSectionMatch[0].length;

  // Find the end of the content section: next top-level key (no leading whitespace)
  // or end of file.
  const afterContent = text.slice(contentStart);
  const nextTopLevelMatch = /\r?\n[a-zA-Z_$][a-zA-Z0-9_$]*\s*:/m.exec(
    afterContent
  );
  const contentEnd = nextTopLevelMatch
    ? contentStart + nextTopLevelMatch.index
    : text.length;

  // The cursor must be within the content block
  if (offset < contentStart || offset > contentEnd) return null;

  // Find all `  fieldName:` patterns within the content block.
  // We look for lines that have at least 2 spaces of indentation and a
  // word-character key followed by a colon.
  const contentText = text.slice(contentStart, contentEnd);
  const fieldPattern = /^([ \t]+)([a-zA-Z_$][a-zA-Z0-9_$]*)[ \t]*:/gm;

  let bestMatch: FieldResult | null = null;
  let fieldMatch: RegExpExecArray | null;

  while (true) {
    fieldMatch = fieldPattern.exec(contentText);
    if (fieldMatch === null) break;

    const fieldKey = fieldMatch[2]!;

    // Skip the `$` syntax and locale codes
    if (isContentSyntaxKey(fieldKey)) continue;
    if (LOCALE_CODE_PATTERN.test(fieldKey)) continue;

    const fieldKeyStart =
      contentStart + fieldMatch.index + fieldMatch[1]!.length; // skip indentation
    const fieldKeyEnd = fieldKeyStart + fieldKey.length;

    if (offset >= fieldKeyStart && offset <= fieldKeyEnd) {
      const fieldName = unescapeFieldKey(fieldKey);
      bestMatch = { dictionaryKey, fieldName, fieldPath: [fieldName] };
      break;
    }
  }

  return bestMatch;
};

// ---------------------------------------------------------------------------
// Oxc (TS / JS) AST path
// ---------------------------------------------------------------------------

const findContentFieldAtOffsetOxc = (
  _text: string,
  offset: number,
  program: OxcNode
): FieldResult | null => {
  let foundResult: FieldResult | null = null;

  walkAst(program, (node) => {
    if (foundResult) return true;
    if (node['type'] !== 'ObjectExpression') return;

    const properties = node['properties'] as OxcNode[] | undefined;
    if (!properties?.length) return;

    // Look for sibling `key:` and `content:` properties in the same object
    let dictionaryKey: string | null = null;
    let contentNode: OxcNode | null = null;

    for (const prop of properties) {
      if (prop['type'] !== 'Property') continue;
      const propKey = prop['key'] as OxcNode | undefined;
      const propValue = prop['value'] as OxcNode | undefined;
      if (!propKey || !propValue) continue;

      const keyName =
        (propKey['name'] as string | undefined) ??
        (propKey['value'] as string | undefined);

      if (keyName === 'key') dictionaryKey = getStringValue(propValue);
      if (keyName === 'content') contentNode = propValue;
    }

    if (!dictionaryKey || !contentNode) return;

    // Walk the `content:` object tree, tracking the path to each property key
    const walkContent = (obj: OxcNode, path: string[]): boolean => {
      if (obj['type'] !== 'ObjectExpression') return false;
      const props = obj['properties'] as OxcNode[] | undefined;
      if (!props) return false;

      for (const prop of props) {
        if (prop['type'] !== 'Property') continue;
        const propKey = prop['key'] as OxcNode | undefined;
        const propValue = prop['value'] as OxcNode | undefined;
        if (!propKey) continue;

        // Fields are named as read: `$$price` is the field `$price`
        const fieldName = unescapeFieldKey(getPropertyKeyName(propKey) ?? '');
        if (!fieldName) continue;

        const keyStart = propKey['start'] as number;
        const keyEnd = propKey['end'] as number;

        // Cursor is on this property key
        if (offset >= keyStart && offset <= keyEnd) {
          const fieldPath = [...path, fieldName];
          foundResult = { dictionaryKey: dictionaryKey!, fieldName, fieldPath };
          return true;
        }

        if (!propValue) continue;
        // Skip all intlayer leaf calls — their arguments are not navigable content fields
        if (isIntlayerLeafCall(propValue)) continue;
        // Recurse into nested plain objects
        if (propValue['type'] === 'ObjectExpression') {
          if (walkContent(propValue, [...path, fieldName])) return true;
        }
      }

      return false;
    };

    if (walkContent(contentNode, [])) return true;
  });

  return foundResult;
};
