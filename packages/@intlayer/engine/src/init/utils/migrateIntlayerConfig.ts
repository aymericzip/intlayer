import {
  INTLAYER_DIR,
  SYSTEM_DIRECTORIES,
} from '@intlayer/config/defaultValues';
import {
  isMovedEditorKey,
  MOVED_EDITOR_KEYS,
  type MovedEditorKeySection,
  V9_SYSTEM_DIRECTORY_KEYS,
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

/** Sections renamed during the v10 cycle, by their former name. */
const RENAMED_SECTIONS = { cms: 'studio', liveSync: 'liveContent' } as const;

/** Options of `build` that moved to another section, by target section. */
const BUILD_KEYS_MOVED = {
  system: ['codeDir', 'excludedPath', 'outputFormat'],
  dictionary: ['importMode'],
} as const satisfies Record<string, readonly string[]>;

/**
 * Renames a section, unless the new name is already set.
 *
 * @param from - Former name of the section.
 * @param to - New name of the section.
 */
const renameSection = (
  configObject: ObjectExpression,
  from: string,
  to: string,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const property = findProperty(configObject, from);

  if (!property || !('key' in property)) return;

  if (findProperty(configObject, to)) {
    result.skippedKeys.push({
      path: from,
      reason: `${to} is already set, merge the sections by hand`,
    });
    return;
  }

  property.key = isJSON ? b.stringLiteral(to) : b.identifier(to);
  if ('shorthand' in property) property.shorthand = false;
  result.movedKeys.push({ from, to });
};

/**
 * Moves the `build` options listed in {@link BUILD_KEYS_MOVED} to their
 * section (`build.outputFormat` → `system.outputFormat`, `build.importMode` →
 * `dictionary.importMode`…), and drops `build` once emptied.
 */
const moveBuildKeys = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const buildProperty = findProperty(configObject, 'build');

  if (
    !buildProperty ||
    !('value' in buildProperty) ||
    !n.ObjectExpression.check(buildProperty.value)
  ) {
    return;
  }

  const buildObject = buildProperty.value;

  for (const [section, keys] of Object.entries(BUILD_KEYS_MOVED)) {
    const movedKeys: readonly string[] = keys;
    const movedProperties = buildObject.properties.filter((property) =>
      movedKeys.includes(getPropertyName(property) ?? '')
    );

    if (movedProperties.length === 0) continue;

    const sectionProperty = findProperty(configObject, section);
    let sectionObject: ObjectExpression | undefined;

    if (!sectionProperty) {
      sectionObject = b.objectExpression([]);
      configObject.properties.splice(
        configObject.properties.indexOf(buildProperty),
        0,
        b.property(
          'init',
          isJSON ? b.stringLiteral(section) : b.identifier(section),
          sectionObject
        )
      );
    } else if (
      'value' in sectionProperty &&
      n.ObjectExpression.check(sectionProperty.value)
    ) {
      sectionObject = sectionProperty.value;
    }

    for (const property of movedProperties) {
      const name = getPropertyName(property) ?? '';

      if (!sectionObject) {
        result.skippedKeys.push({
          path: `build.${name}`,
          reason: `\`${section}\` is not an object literal`,
        });
        continue;
      }

      if (findProperty(sectionObject, name)) {
        result.skippedKeys.push({
          path: `build.${name}`,
          reason: `\`${section}.${name}\` is already set`,
        });
        continue;
      }

      buildObject.properties.splice(
        buildObject.properties.indexOf(property),
        1
      );
      sectionObject.properties.push(property);
      result.movedKeys.push({
        from: `build.${name}`,
        to: `${section}.${name}`,
      });
    }
  }

  const hasComments = Boolean(
    (buildProperty as { comments?: unknown[] }).comments?.length
  );

  if (buildObject.properties.length === 0 && !hasComments) {
    configObject.properties.splice(
      configObject.properties.indexOf(buildProperty),
      1
    );
  }
};

/**
 * Parent folder of a v9 `system` folder written as a string ending with its
 * v10 folder name: `'build/intlayer/dictionary'` → `'build/intlayer'`.
 *
 * @param value - Value node of the v9 key.
 * @param folderName - Name of the folder inside `system.dir`.
 * @returns The parent folder, or `undefined` when it cannot be derived.
 */
const getParentOfSystemFolder = (
  value: unknown,
  folderName: string
): string | undefined => {
  if (!n.StringLiteral.check(value) && !n.Literal.check(value)) return;
  if (typeof value.value !== 'string') return;

  const segments = value.value
    .replaceAll('\\', '/')
    .replace(/\/+$/, '')
    .split('/')
    .filter((segment, index) => segment !== '.' || index > 0);

  if (segments.length < 2 || segments.pop() !== folderName) return;

  return segments.join('/');
};

/**
 * Replaces the v9 `system` folders with `system.dir`, when they all sit in the
 * same parent under their v10 names. The default parent, `.intlayer`, needs no
 * `dir`.
 */
const migrateSystemFolders = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const systemProperty = findProperty(configObject, 'system');

  if (
    !systemProperty ||
    !('value' in systemProperty) ||
    !n.ObjectExpression.check(systemProperty.value)
  ) {
    return;
  }

  const systemObject = systemProperty.value;
  const folderProperties = systemObject.properties.filter((property) =>
    (V9_SYSTEM_DIRECTORY_KEYS as readonly string[]).includes(
      getPropertyName(property) ?? ''
    )
  );

  if (folderProperties.length === 0) return;

  const parents = new Set(
    folderProperties.map((property) => {
      const name = getPropertyName(
        property
      ) as (typeof V9_SYSTEM_DIRECTORY_KEYS)[number];

      return 'value' in property
        ? getParentOfSystemFolder(property.value, SYSTEM_DIRECTORIES[name])
        : undefined;
    })
  );
  const [parent] = parents;

  if (parents.size !== 1 || parent === undefined) {
    for (const property of folderProperties) {
      result.skippedKeys.push({
        path: `system.${getPropertyName(property)}`,
        reason:
          'replaced by `system.dir`: set it to the folder holding the generated files',
      });
    }
    return;
  }

  if (parent !== INTLAYER_DIR && !findProperty(systemObject, 'dir')) {
    systemObject.properties.splice(
      systemObject.properties.indexOf(folderProperties[0]!),
      0,
      b.property(
        'init',
        isJSON ? b.stringLiteral('dir') : b.identifier('dir'),
        b.stringLiteral(parent)
      )
    );
  }

  for (const property of folderProperties) {
    systemObject.properties.splice(
      systemObject.properties.indexOf(property),
      1
    );
    result.movedKeys.push({
      from: `system.${getPropertyName(property)}`,
      to: 'system.dir',
    });
  }

  const hasComments = Boolean(
    (systemProperty as { comments?: unknown[] }).comments?.length
  );

  if (systemObject.properties.length === 0 && !hasComments) {
    configObject.properties.splice(
      configObject.properties.indexOf(systemProperty),
      1
    );
  }
};

/**
 * Moves `studio.backendURL` to `auth.backendURL`, with the credentials it
 * issued, and drops `studio` once emptied.
 */
const moveStudioBackendURL = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  const studioProperty = findProperty(configObject, 'studio');

  if (
    !studioProperty ||
    !('value' in studioProperty) ||
    !n.ObjectExpression.check(studioProperty.value)
  ) {
    return;
  }

  const studioObject = studioProperty.value;
  const backendURLProperty = findProperty(studioObject, 'backendURL');

  if (!backendURLProperty) return;

  const authObject = ensureSectionObject(configObject, 'auth', isJSON);

  if (!authObject || findProperty(authObject, 'backendURL')) {
    result.skippedKeys.push({
      path: 'studio.backendURL',
      reason: authObject
        ? '`auth.backendURL` is already set and wins: remove this one'
        : '`auth` is not an object literal',
    });
    return;
  }

  studioObject.properties.splice(
    studioObject.properties.indexOf(backendURLProperty),
    1
  );
  authObject.properties.push(backendURLProperty);
  result.movedKeys.push({
    from: 'studio.backendURL',
    to: 'auth.backendURL',
  });

  const hasComments = Boolean(
    (studioProperty as { comments?: unknown[] }).comments?.length
  );

  if (studioObject.properties.length === 0 && !hasComments) {
    configObject.properties.splice(
      configObject.properties.indexOf(studioProperty),
      1
    );
  }
};

/**
 * Renames `cms` to `studio` and `liveSync` to `liveContent`, moves
 * `studio.backendURL` to `auth`, the v9 editor fields to their v10 sections and
 * the `build` paths to `system`.
 * Keeps each value node and its comments as written.
 */
const migrateConfigObject = (
  configObject: ObjectExpression,
  isJSON: boolean,
  result: Pick<MigrateIntlayerConfigResult, 'movedKeys' | 'skippedKeys'>
): void => {
  for (const [from, to] of Object.entries(RENAMED_SECTIONS)) {
    renameSection(configObject, from, to, isJSON, result);
  }

  moveStudioBackendURL(configObject, isJSON, result);
  moveBuildKeys(configObject, isJSON, result);
  migrateSystemFolders(configObject, isJSON, result);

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

    // `cmsURL`, renamed to `url`, is still in `editor` until the loop ends: it
    // does not set `editor.url`
    const isAlreadySet = sectionObject.properties.some(
      (candidate) =>
        !propertiesLeavingEditor.has(candidate) &&
        getPropertyName(candidate) === field
    );

    if (isAlreadySet) {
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
 * `editor` that now live in `auth`, `studio` and `liveContent`, and
 * `studio.backendURL` to `auth.backendURL`, renames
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
