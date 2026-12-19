import {
  isMovedEditorKey,
  MOVED_EDITOR_KEYS,
  type MovedEditorKeySection,
} from '@intlayer/config/node';
import * as recast from 'recast';
import { typescriptParser } from '../../utils/babelParser';
import { genericRecastVisit } from './configObjectVisitor';

const { builders: b, namedTypes: n } = recast.types;

type ObjectExpression = recast.types.namedTypes.ObjectExpression;
type ObjectMember = ObjectExpression['properties'][number];

/** A v9 key moved by the migration, as `editor.clientId` → `auth.clientId`. */
export type MovedConfigurationKey = {
  from: string;
  to: string;
};

/** A v9 key the migration left in place, with the reason. */
export type SkippedConfigurationKey = {
  path: string;
  reason: string;
};

export type MigrateIntlayerConfigResult = {
  /** The migrated file content, unchanged when nothing moved. */
  content: string;
  movedKeys: MovedConfigurationKey[];
  skippedKeys: SkippedConfigurationKey[];
};

/** Order of the sections created by the migration, around `editor`. */
const SECTION_ORDER: MovedEditorKeySection[] = [
  'auth',
  'editor',
  'cms',
  'liveSync',
];

/** Prefix turning a JSON configuration into a parsable module. */
const JSON_MODULE_PREFIX = 'export default ';

/**
 * Name of a property key (`clientId`, `'clientId'`), or `undefined` for a
 * computed key or a spread element.
 */
const getPropertyName = (property: ObjectMember): string | undefined => {
  if (!('key' in property) || ('computed' in property && property.computed)) {
    return undefined;
  }

  const { key } = property;

  if (n.Identifier.check(key)) return key.name;
  if (n.StringLiteral.check(key)) return key.value;
  if (n.Literal.check(key) && typeof key.value === 'string') return key.value;

  return undefined;
};

/** Finds a property of an object literal by key name. */
const findProperty = (
  objectExpression: ObjectExpression,
  name: string
): ObjectMember | undefined =>
  objectExpression.properties.find(
    (property) => getPropertyName(property) === name
  );

/**
 * Returns the object literal of a section, creating it next to the other
 * sections when absent.
 *
 * @returns The section object, or `undefined` when the section holds an
 * expression that cannot be edited (an identifier, a call…).
 */
const ensureSectionObject = (
  configObject: ObjectExpression,
  section: MovedEditorKeySection,
  isJSON: boolean
): ObjectExpression | undefined => {
  const existingProperty = findProperty(configObject, section);

  if (existingProperty) {
    return 'value' in existingProperty &&
      n.ObjectExpression.check(existingProperty.value)
      ? existingProperty.value
      : undefined;
  }

  const sectionObject = b.objectExpression([]);
  const sectionProperty = b.property(
    'init',
    isJSON ? b.stringLiteral(section) : b.identifier(section),
    sectionObject
  );

  const sectionIndex = SECTION_ORDER.indexOf(section);
  const precedingSections = SECTION_ORDER.slice(0, sectionIndex).reverse();
  const followingSections = SECTION_ORDER.slice(sectionIndex + 1);
  const { properties } = configObject;

  const precedingIndex = precedingSections
    .map((name) =>
      properties.findIndex((property) => getPropertyName(property) === name)
    )
    .find((index) => index !== -1);

  const followingIndex = followingSections
    .map((name) =>
      properties.findIndex((property) => getPropertyName(property) === name)
    )
    .find((index) => index !== -1);

  const insertionIndex =
    precedingIndex !== undefined
      ? precedingIndex + 1
      : (followingIndex ?? properties.length);

  properties.splice(insertionIndex, 0, sectionProperty);

  return sectionObject;
};

/**
 * Moves the v9 `editor` keys of one configuration object to their v10
 * section, keeping each value node (and its comments) as written.
 */
const migrateConfigObject = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const editorProperty = findProperty(configObject, 'editor');

  if (!editorProperty || !('value' in editorProperty)) return;

  const editorObject = editorProperty.value;

  if (!n.ObjectExpression.check(editorObject)) {
    result.skippedKeys.push({
      path: 'editor',
      reason: 'not an object literal: move its keys by hand',
    });
    return;
  }

  if (editorObject.properties.some((property) => !('key' in property))) {
    result.skippedKeys.push({
      path: 'editor',
      reason: 'holds a spread: move the keys it brings by hand',
    });
  }

  // Removed from `editor` after the loop, which must not skip entries
  const propertiesLeavingEditor = new Set<
    (typeof editorObject.properties)[number]
  >();

  for (const property of editorObject.properties) {
    const name = getPropertyName(property);

    if (!name || !isMovedEditorKey(name) || !('key' in property)) continue;

    const [section, field] = MOVED_EDITOR_KEYS[name];
    const targetPath = `${section}.${field}`;
    // `editor.editorURL` → `editor.url` stays in the same object
    const sectionObject: ObjectExpression | undefined =
      section === 'editor'
        ? editorObject
        : ensureSectionObject(configObject, section, isJSON);

    if (!sectionObject) {
      result.skippedKeys.push({
        path: `editor.${name}`,
        reason: `\`${section}\` is not an object literal`,
      });
      continue;
    }

    if (findProperty(sectionObject, field)) {
      result.skippedKeys.push({
        path: `editor.${name}`,
        reason: `\`${targetPath}\` is already set`,
      });
      continue;
    }

    if (field !== name) {
      property.key = isJSON ? b.stringLiteral(field) : b.identifier(field);

      // `{ liveSyncURL }` would read another variable once renamed
      if ('shorthand' in property) property.shorthand = false;
    }

    if (sectionObject !== editorObject) {
      propertiesLeavingEditor.add(property);
      sectionObject.properties.push(property);
    }

    result.movedKeys.push({ from: `editor.${name}`, to: targetPath });
  }

  for (const property of propertiesLeavingEditor) {
    editorObject.properties.splice(
      editorObject.properties.indexOf(property),
      1
    );
  }

  // An emptied `editor` goes, unless comments are attached to it: they may
  // describe other sections (a commented-out block after it), so it stays
  const hasComments = Boolean(
    (editorProperty as { comments?: unknown[] }).comments?.length
  );

  if (editorObject.properties.length === 0 && !hasComments) {
    configObject.properties.splice(
      configObject.properties.indexOf(editorProperty),
      1
    );
  }
};

/**
 * Drops the blank lines recast adds around the multi-line properties of a
 * reprinted object. A blank line of the output is kept only when it lines up
 * with one of the source, through the longest common subsequence of lines.
 *
 * @param source - Content before the migration.
 * @param output - Content printed by recast.
 * @returns The output without the blank lines it added.
 */
const removeInsertedBlankLines = (source: string, output: string): string => {
  // Trailing spaces and `\r` are ignored, so CRLF files still line up
  const sourceLines = source.split('\n').map((line) => line.trimEnd());
  const outputLines = output.split('\n');
  const comparedOutputLines = outputLines.map((line) => line.trimEnd());

  // commonLengths[i][j]: common subsequence length of sourceLines[i..] and
  // outputLines[j..]
  const commonLengths = Array.from(
    { length: sourceLines.length + 1 },
    () => new Uint32Array(outputLines.length + 1)
  );

  for (let i = sourceLines.length - 1; i >= 0; i--) {
    for (let j = outputLines.length - 1; j >= 0; j--) {
      commonLengths[i]![j] =
        sourceLines[i] === comparedOutputLines[j]
          ? commonLengths[i + 1]![j + 1]! + 1
          : Math.max(commonLengths[i + 1]![j]!, commonLengths[i]![j + 1]!);
    }
  }

  const keptLines: string[] = [];
  let sourceIndex = 0;

  for (let outputIndex = 0; outputIndex < outputLines.length;) {
    const outputLine = outputLines[outputIndex]!;

    if (sourceLines[sourceIndex] === comparedOutputLines[outputIndex]) {
      keptLines.push(outputLine);
      sourceIndex++;
      outputIndex++;
    } else if (
      sourceIndex < sourceLines.length &&
      commonLengths[sourceIndex + 1]![outputIndex]! >=
        commonLengths[sourceIndex]![outputIndex + 1]!
    ) {
      // Source line removed or moved away
      sourceIndex++;
    } else {
      // Line added by the migration
      if (outputLine.trim() !== '') keptLines.push(outputLine);
      outputIndex++;
    }
  }

  return keptLines.join('\n');
};

/**
 * Migrates an Intlayer configuration file from v9 to v10: moves the keys of
 * `editor` that now live in `auth`, `cms` and `liveSync`, and renames
 * `editor.editorURL` to `editor.url`.
 *
 * The file is edited in place through its syntax tree, not regenerated: values
 * keep their source (`process.env.INTLAYER_CLIENT_SECRET` stays a reference,
 * never the secret it resolves to), and the rest of the file (imports, plugins,
 * comments) is printed as written.
 *
 * @param content - Content of the configuration file.
 * @param extension - Extension of the file (`ts`, `mjs`, `cjs`, `js`, `json`…).
 * @returns The migrated content, and the keys moved or left in place.
 */
export const migrateIntlayerConfig = (
  content: string,
  extension: string
): MigrateIntlayerConfigResult => {
  const isJSON = /^json[c5]?$/.test(extension);
  const result: MigrateIntlayerConfigResult = {
    content,
    movedKeys: [],
    skippedKeys: [],
  };

  const source = isJSON ? `${JSON_MODULE_PREFIX}${content}` : content;
  const ast = recast.parse(source, { parser: typescriptParser });

  genericRecastVisit(ast, (configObject) => {
    if (n.ObjectExpression.check(configObject)) {
      migrateConfigObject(configObject, isJSON, result);
    }
  });

  if (result.movedKeys.length === 0) return result;

  // Reprinted objects follow the trailing comma style of the file
  const printOptions: recast.Options = isJSON
    ? { quote: 'double' }
    : { trailingComma: /,\s*\n\s*[}\]]/.test(source) };
  const printed = removeInsertedBlankLines(
    source,
    recast.print(ast, printOptions).code
  );

  result.content = isJSON ? printed.slice(JSON_MODULE_PREFIX.length) : printed;

  return result;
};
