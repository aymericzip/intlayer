import {
  isMovedEditorKey,
  MOVED_EDITOR_KEYS,
  type MovedEditorKeySection,
} from '@intlayer/config/node';
import * as recast from 'recast';
import { typescriptParser } from '../../utils/babelParser';
import {
  findProperty,
  getPropertyName,
  type ObjectExpression,
} from './configObjectProperties';
import { genericRecastVisit } from './configObjectVisitor';
import {
  type ContentMigrationReport,
  type MigrateContentRulesOptions,
  migrateContentRules,
  removeUnusedPluginImports,
} from './migrateContentRules';

const { builders: b, namedTypes: n } = recast.types;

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
  /** What to check or do by hand once the file is migrated. */
  notes: string[];
  /** Packages of sync plugins the file no longer imports. */
  removedPackages: string[];
};

export type MigrateIntlayerConfigOptions = Pick<
  MigrateContentRulesOptions,
  'installedPackages' | 'declarationFormat'
>;

/** Order of the sections created by the migration, around `editor`. */
const SECTION_ORDER: MovedEditorKeySection[] = [
  'auth',
  'editor',
  'studio',
  'liveContent',
];

/** Prefix turning a JSON configuration into a parsable module. */
const JSON_MODULE_PREFIX = 'export default ';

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
 * Renames `cms` to `studio` and moves v9 editor fields to their v10 sections.
 * Keeps each value node and its comments as written.
 */
const migrateConfigObject = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const cmsProperty = findProperty(configObject, 'cms');

  if (cmsProperty && 'key' in cmsProperty) {
    if (findProperty(configObject, 'studio')) {
      result.skippedKeys.push({
        path: 'cms',
        reason: 'studio is already set, merge the sections by hand',
      });
    } else {
      cmsProperty.key = isJSON
        ? b.stringLiteral('studio')
        : b.identifier('studio');
      if ('shorthand' in cmsProperty) cmsProperty.shorthand = false;
      result.movedKeys.push({ from: 'cms', to: 'studio' });
    }
  }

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
 * `editor` that now live in `auth`, `studio` and `liveContent`, renames
 * `editor.editorURL` to `editor.url`, and turns `content`, `compiler.output`,
 * `dictionary.fill` and the sync plugins into content rules. Running it again
 * changes nothing.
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
  extension: string,
  options: MigrateIntlayerConfigOptions = {}
): MigrateIntlayerConfigResult => {
  const isJSON = /^json[c5]?$/.test(extension);
  const result: MigrateIntlayerConfigResult & ContentMigrationReport = {
    content,
    movedKeys: [],
    skippedKeys: [],
    notes: [],
    removedPackages: [],
    removedPluginFunctions: new Set(),
  };

  const source = isJSON ? `${JSON_MODULE_PREFIX}${content}` : content;
  const ast = recast.parse(source, { parser: typescriptParser });

  let hasConfigObject = false;

  genericRecastVisit(ast, (configObject) => {
    if (n.ObjectExpression.check(configObject)) {
      hasConfigObject = true;
      migrateConfigObject(configObject, isJSON, result);
      migrateContentRules(
        configObject,
        {
          ...options,
          isJSON,
          isTypeScript: /^[mc]?tsx?$/.test(extension),
        },
        result
      );
    }
  });

  if (!hasConfigObject) {
    result.skippedKeys.push({
      path: 'The configuration',
      reason: 'the file does not export an object literal, migrate it by hand',
    });
  }

  const { removedPluginFunctions, ...report } = result;

  if (report.movedKeys.length === 0) return report;

  report.removedPackages = removeUnusedPluginImports(
    ast,
    removedPluginFunctions
  );

  // Reprinted objects follow the indentation of the file: recast would guess
  // it from every line, JSDoc ` * ` lines included
  const indentation = source.match(/\n([ \t]+)[^\s*]/)?.[1] ?? '  ';
  const indentationOptions: recast.Options = indentation.startsWith('\t')
    ? { useTabs: true }
    : { tabWidth: indentation.length };

  // Reprinted objects follow the trailing comma style of the file
  const printOptions: recast.Options = isJSON
    ? { quote: 'double', ...indentationOptions }
    : {
        ...indentationOptions,
        trailingComma: /,\s*\n\s*[}\]]/.test(source),
        // The strings created follow the quotes of the file
        quote:
          (source.match(/'/g)?.length ?? 0) >= (source.match(/"/g)?.length ?? 0)
            ? 'single'
            : 'double',
      };
  const printed = removeInsertedBlankLines(
    source,
    recast.print(ast, printOptions).code
  );

  report.content = isJSON
    ? // Reprinted, the module statement gets a semicolon JSON cannot hold
      printed.slice(JSON_MODULE_PREFIX.length).replace(/;(\s*)$/, '$1')
    : printed;

  return report;
};
