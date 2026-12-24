import type { ContentRule } from '@intlayer/types/contentRule';
import * as recast from 'recast';
import { CONTENT_FORMATS } from '../../contentRules/contentFormats';
import { getPatternVariables } from '../../contentRules/pathPattern';
import {
  ANY_DECLARATION_PATTERN,
  KEY_SOURCE_VARIABLES,
} from '../../contentRules/resolveContentRules';
import {
  createProperty,
  type ExpressionNode,
  findProperty,
  getPropertyName,
  getPropertyValue,
  getStringValue,
  type ObjectExpression,
  type ObjectMember,
  removeEmptiedSection,
  removeProperty,
  takeComments,
  addComments,
} from './configObjectProperties';
import { addRules, migrateCodePaths } from './migrateCodePaths';

const { builders: b, namedTypes: n } = recast.types;

type CommentNode = recast.types.namedTypes.Comment;

/** Report of a content migration, merged into the one of the file. */
export type ContentMigrationReport = {
  movedKeys: { from: string; to: string }[];
  skippedKeys: { path: string; reason: string }[];
  /** What to check or do by hand once the file is migrated. */
  notes: string[];
  /** Functions of the sync plugins the file no longer calls. */
  removedPluginFunctions: Set<string>;
};

export type MigrateContentRulesOptions = {
  /** Whether the file is JSON: no function, quoted keys. */
  isJSON: boolean;
  /** Whether the file is TypeScript: keys are written as functions. */
  isTypeScript: boolean;
  /**
   * Packages of the project, to give `format: 'icu'` the name of its library.
   */
  installedPackages?: readonly string[];
  /** Format of the `.content` files the fallback rule creates. */
  declarationFormat?: 'ts' | 'js';
};

/** v9 keys of `content` that moved, by the section they moved to. */
const MOVED_CONTENT_KEY_SECTIONS: Record<string, 'build' | 'system'> = {
  codeDir: 'system',
  excludedPath: 'system',
  watch: 'build',
  formatCommand: 'build',
};

/** Packages of the deprecated sync plugins, by function. */
export const SYNC_PLUGIN_PACKAGES: Record<string, string> = {
  syncJSON: '@intlayer/sync-json-plugin',
  loadJSON: '@intlayer/sync-json-plugin',
  syncPO: '@intlayer/sync-po-plugin',
  loadPO: '@intlayer/sync-po-plugin',
};

/** Options of a sync plugin and the field of the rule they become. */
const PLUGIN_OPTION_FIELDS: Record<string, string> = {
  source: 'content',
  priority: 'priority',
  format: 'format',
  splitKeys: 'splitKeys',
  locale: 'locale',
};

/** Fields of a content rule. */
const CONTENT_RULE_KEYS: string[] = [
  'name',
  'code',
  'content',
  'fill',
  'key',
  'format',
  'splitKeys',
  'locale',
  'priority',
  'readOnly',
  'exclude',
] satisfies (keyof ContentRule)[];

const DICTIONARY_LOCATIONS = ['local', 'hybrid', 'remote'];

/** Formats reading ICU messages, told apart by their installed library. */
const ICU_LIBRARY_FORMATS = (
  Object.keys(CONTENT_FORMATS) as (keyof typeof CONTENT_FORMATS)[]
).filter(
  (format) =>
    CONTENT_FORMATS[format].syntax === 'icu' &&
    CONTENT_FORMATS[format].packages.length > 0
);

/** A field of a created object, with the comments it carries over. */
type ObjectField = [
  name: string,
  value: ExpressionNode,
  comments?: readonly CommentNode[],
];

const createObject = (
  fields: ObjectField[],
  isJSON: boolean
): ObjectExpression =>
  b.objectExpression(
    fields.map(([name, value, comments = []]) => {
      const property = createProperty(name, value, isJSON);

      addComments(property, comments, true);

      return property as never;
    })
  );

/** Returns the object of a section, created at the end when absent. */
const ensureObjectProperty = (
  configObject: ObjectExpression,
  name: string,
  isJSON: boolean
): ObjectExpression | undefined => {
  const value = getPropertyValue(findProperty(configObject, name));

  if (value) return n.ObjectExpression.check(value) ? value : undefined;

  const objectExpression = b.objectExpression([]);
  configObject.properties.push(
    createProperty(name, objectExpression, isJSON) as never
  );

  return objectExpression;
};

/**
 * Glob of the declarations of a v9 `contentDir` entry, or `undefined` for the
 * project root, which the fallback rule already reads.
 */
const toDeclarationGlob = (directory: string): string => {
  const path = directory.replace(/\\/g, '/').replace(/\/+$/, '');
  const relativePath = path.replace(/^(\.\/)+/, '');

  if (relativePath === '' || relativePath === '.') {
    return ANY_DECLARATION_PATTERN;
  }

  // A package (`@scope/name`) or a path outside of the project
  const isAnchored =
    relativePath.startsWith('@') ||
    relativePath.startsWith('../') ||
    relativePath.startsWith('/') ||
    /^[A-Za-z]:\//.test(relativePath);

  return `${isAnchored ? '' : '/'}${relativePath}/**/*.content.*`;
};

/** Whether `compiler.output` writes where the fallback rule already does. */
const isFallbackOutput = (
  output: ExpressionNode,
  declarationFormat: 'ts' | 'js'
): boolean => {
  const code = recast.print(output).code.replace(/\s+/g, ' ').trim();
  const extension = `\\.content\\.${declarationFormat}`;

  return [
    new RegExp(
      `^(['"\`])\\./\\{\\{fileName\\}\\}(?:${extension}|\\{\\{extension\\}\\})\\1$`
    ),
    new RegExp(
      `^\\(\\s?\\{ ?fileName,? ?\\}\\s?\\) => \`\\./\\$\\{fileName\\}${extension}\`$`
    ),
  ].some((pattern) => pattern.test(code));
};

/** Keys of the dictionaries prefixed as `compiler.dictionaryKeyPrefix` did. */
const createPrefixedKey = (
  prefix: ExpressionNode,
  { isTypeScript }: MigrateContentRulesOptions
): ExpressionNode | undefined => {
  const literalPrefix = getStringValue(prefix);

  if (!isTypeScript) {
    return literalPrefix === undefined
      ? undefined
      : b.stringLiteral(`${literalPrefix}{{key}}`);
  }

  const prefixSource =
    literalPrefix === undefined
      ? `\${${recast.print(prefix).code}}`
      : literalPrefix.replace(/[`\\]|\$\{/g, '\\$&');
  // Parsed rather than built, to be printed as written
  const program = recast.parse(
    `(({ key }) => \`${prefixSource}\${key}\`);`
  ).program;

  return (program.body[0] as recast.types.namedTypes.ExpressionStatement)
    .expression as ExpressionNode;
};

/** `format: 'icu'` named after the only ICU library of the project, if one. */
export const getLibraryFormat = (
  installedPackages: readonly string[] | undefined
): string | undefined => {
  const formats = ICU_LIBRARY_FORMATS.filter((format) =>
    CONTENT_FORMATS[format].packages.some((packageName) =>
      installedPackages?.includes(packageName)
    )
  );

  return formats.length === 1 ? formats[0] : undefined;
};

/** Keys of the v9 `content` section. A single v10 rule has none of them. */
const V9_CONTENT_KEYS = [
  ...Object.keys(MOVED_CONTENT_KEY_SECTIONS),
  'fileExtensions',
  'contentDir',
];

/** Whether `content` is already a v10 rule: `content: { code, content }`. */
const isSingleContentRule = (contentObject: ObjectExpression): boolean =>
  contentObject.properties.some((property) =>
    CONTENT_RULE_KEYS.includes(getPropertyName(property) ?? '')
  ) &&
  !contentObject.properties.some((property) =>
    V9_CONTENT_KEYS.includes(getPropertyName(property) ?? '')
  );

/**
 * Extensions of `fileExtensions` whose files v10 only reads with a rule: the
 * suffix is not `.content` (`.i18n.ts`).
 */
const getCustomExtensions = (fileExtensions: ExpressionNode): string[] =>
  (n.ArrayExpression.check(fileExtensions)
    ? fileExtensions.elements.map(getStringValue)
    : [getStringValue(fileExtensions)]
  ).filter(
    (extension): extension is string =>
      extension !== undefined && !/^\.?content\./.test(extension)
  );

/** Converts the `content` section of v9: `contentDir`, keys of `build`. */
const migrateContentSection = (
  configObject: ObjectExpression,
  options: MigrateContentRulesOptions,
  report: ContentMigrationReport,
  carriedComments: CommentNode[]
): { rules: ExpressionNode[]; canHoldRules: boolean } => {
  const contentProperty = findProperty(configObject, 'content');
  const contentObject = getPropertyValue(contentProperty);
  const rules: ExpressionNode[] = [];

  if (!contentProperty || !contentObject) return { rules, canHoldRules: true };
  if (n.ArrayExpression.check(contentObject)) {
    return { rules, canHoldRules: true };
  }

  if (!n.ObjectExpression.check(contentObject)) {
    report.skippedKeys.push({
      path: 'content',
      reason:
        'not an object literal: replace it by an array of content rules by hand',
    });
    return { rules, canHoldRules: false };
  }

  if (isSingleContentRule(contentObject)) return { rules, canHoldRules: true };

  // oxlint-disable-next-line unicorn/no-useless-spread -- the loop removes items from the array
  for (const property of [...contentObject.properties]) {
    const name = getPropertyName(property);
    const value = getPropertyValue(property);

    if (!name || !value) {
      report.skippedKeys.push({
        path: 'content',
        reason: 'holds a spread: move the keys it brings by hand',
      });
      continue;
    }

    const targetSection = Object.hasOwn(MOVED_CONTENT_KEY_SECTIONS, name)
      ? MOVED_CONTENT_KEY_SECTIONS[name]
      : undefined;

    if (targetSection) {
      const sectionObject = ensureObjectProperty(
        configObject,
        targetSection,
        options.isJSON
      );

      if (!sectionObject) {
        report.skippedKeys.push({
          path: `content.${name}`,
          reason: `\`${targetSection}\` is not an object literal`,
        });
      } else if (findProperty(sectionObject, name)) {
        report.skippedKeys.push({
          path: `content.${name}`,
          reason: `\`${targetSection}.${name}\` is already set`,
        });
      } else {
        removeProperty(contentObject, property);
        sectionObject.properties.push(property as never);
        report.movedKeys.push({
          from: `content.${name}`,
          to: `${targetSection}.${name}`,
        });
      }
      continue;
    }

    if (name === 'fileExtensions') {
      carriedComments.push(...takeComments(property));
      removeProperty(contentObject, property);
      report.movedKeys.push({
        from: 'content.fileExtensions',
        to: 'removed: every `.content` extension is read',
      });

      const customExtensions = getCustomExtensions(value);

      if (customExtensions.length > 0) {
        report.notes.push(
          `content.fileExtensions: ${customExtensions.join(', ')} files are only read with a rule. Add one per suffix: \`{ content: '**/*.<suffix>.*' }\`.`
        );
      }
      continue;
    }

    if (name === 'contentDir') {
      const directories = n.ArrayExpression.check(value)
        ? value.elements.map(getStringValue)
        : [getStringValue(value)];

      if (directories.some((directory) => directory === undefined)) {
        report.skippedKeys.push({
          path: 'content.contentDir',
          reason:
            'not a list of strings: write a rule `{ content: "<dir>/**/*.content.*" }` for each directory',
        });
        continue;
      }

      const firstRuleIndex = rules.length;
      const globs = (directories as string[]).map(toDeclarationGlob);
      // The project root alone is the default, unless a preset brings rules
      // the project ones would replace
      const isDefault =
        globs.every((glob) => glob === ANY_DECLARATION_PATTERN) &&
        !findProperty(configObject, 'preset');

      if (!isDefault) {
        for (const glob of new Set(globs)) {
          rules.push(
            createObject([['content', b.stringLiteral(glob)]], options.isJSON)
          );
        }
      }

      const directoryComments = takeComments(property);

      if (rules[firstRuleIndex]) {
        addComments(rules[firstRuleIndex], directoryComments, true);
      } else {
        carriedComments.push(...directoryComments);
      }

      removeProperty(contentObject, property);
      report.movedKeys.push({
        from: 'content.contentDir',
        to: 'content: rules without `code`',
      });
      continue;
    }

    report.skippedKeys.push({
      path: `content.${name}`,
      reason: 'has no v10 equivalent',
    });
  }

  const canHoldRules = contentObject.properties.length === 0;

  if (canHoldRules) {
    carriedComments.push(
      ...takeComments(contentProperty),
      ...takeComments(contentObject)
    );
    removeProperty(configObject, contentProperty);
  }

  return { rules, canHoldRules };
};

/**
 * Converts `compiler.output`, `compiler.dictionaryKeyPrefix` and
 * `dictionary.fill` to one rule, omitted when it equals the fallback rule.
 */
const migrateCompilerRule = (
  configObject: ObjectExpression,
  options: MigrateContentRulesOptions,
  report: ContentMigrationReport
): ExpressionNode | undefined => {
  const compilerObject = getPropertyValue(
    findProperty(configObject, 'compiler')
  );
  const dictionaryObject = getPropertyValue(
    findProperty(configObject, 'dictionary')
  );
  const fields: ObjectField[] = [];
  // Comments of the keys the rule replaces
  const ruleComments: CommentNode[] = [];
  let hasCode = false;

  if (n.ObjectExpression.check(compilerObject)) {
    const outputProperty = findProperty(compilerObject, 'output');
    const output = getPropertyValue(outputProperty);

    if (outputProperty && output) {
      if (!isFallbackOutput(output, options.declarationFormat ?? 'ts')) {
        fields.push(['content', output]);
        ruleComments.push(...takeComments(outputProperty));
        hasCode = true;
      }
      removeProperty(compilerObject, outputProperty);
      report.movedKeys.push({
        from: 'compiler.output',
        to: hasCode ? 'content: `{ code, content }`' : 'removed: the default',
      });
    }

    const prefixProperty = findProperty(compilerObject, 'dictionaryKeyPrefix');
    const prefix = getPropertyValue(prefixProperty);

    if (prefixProperty && prefix) {
      const key =
        getStringValue(prefix) === ''
          ? undefined
          : createPrefixedKey(prefix, options);

      if (key || getStringValue(prefix) === '') {
        if (key) fields.push(['key', key]);
        hasCode ||= Boolean(key);
        ruleComments.push(...takeComments(prefixProperty));
        removeProperty(compilerObject, prefixProperty);
        report.movedKeys.push({
          from: 'compiler.dictionaryKeyPrefix',
          to: 'content: `key` of a rule',
        });
      } else {
        report.skippedKeys.push({
          path: 'compiler.dictionaryKeyPrefix',
          reason:
            'not a string: write a rule `{ code: "**/*", key: "<prefix>{{key}}" }`',
        });
      }
    }

    const noMetadataProperty = findProperty(compilerObject, 'noMetadata');

    if (noMetadataProperty) {
      removeProperty(compilerObject, noMetadataProperty);
      report.movedKeys.push({
        from: 'compiler.noMetadata',
        to: 'removed: message files hold no metadata',
      });
    }

    for (const name of ['transformPattern', 'excludePattern']) {
      if (findProperty(compilerObject, name)) {
        report.skippedKeys.push({
          path: `compiler.${name}`,
          reason:
            'replaced by `build.traversePattern`: merge the globs there, then remove it',
        });
      }
    }
  }

  if (n.ObjectExpression.check(dictionaryObject)) {
    const fillProperty = findProperty(dictionaryObject, 'fill');
    const fill = getPropertyValue(fillProperty);

    if (fillProperty && fill) {
      const isDefault =
        (n.BooleanLiteral.check(fill) || n.Literal.check(fill)) &&
        (fill as { value: unknown }).value === true;

      if (!isDefault) {
        fields.push(['fill', fill]);
        ruleComments.push(...takeComments(fillProperty));
      }
      removeProperty(dictionaryObject, fillProperty);
      report.movedKeys.push({
        from: 'dictionary.fill',
        to: isDefault ? 'removed: the default' : 'content: `fill` of a rule',
      });
    }
  }

  if (fields.length === 0) return undefined;

  const rule = createObject(
    [
      hasCode
        ? ['code', b.stringLiteral('**/*')]
        : ['content', b.stringLiteral('**/*.content.*')],
      ...fields,
    ],
    options.isJSON
  );

  addComments(rule, ruleComments, true);

  return rule;
};

/** Plugin call of the array, `syncJSON({…})` or `await syncJSON({…})`. */
const getPluginCall = (
  element: unknown
): { functionName: string; options: unknown } | undefined => {
  const call = n.AwaitExpression.check(element) ? element.argument : element;

  if (!n.CallExpression.check(call) || !n.Identifier.check(call.callee)) {
    return undefined;
  }

  const functionName = call.callee.name;

  return SYNC_PLUGIN_PACKAGES[functionName]
    ? { functionName, options: call.arguments[0] }
    : undefined;
};

/**
 * Pattern returned by an arrow function such as
 * ``({ locale }) => `./${locale}.json` ``, as `./{{locale}}.json`.
 * `undefined` for any other function.
 */
const getFunctionPattern = (node: unknown): string | undefined => {
  if (!n.ArrowFunctionExpression.check(node)) return undefined;

  const { body } = node;

  if (!n.TemplateLiteral.check(body)) return getStringValue(body);
  if (!body.expressions.every((expression) => n.Identifier.check(expression))) {
    return undefined;
  }

  return body.quasis
    .map((quasi, index) => {
      const expression = body.expressions[index];

      return `${quasi.value.cooked ?? quasi.value.raw}${
        n.Identifier.check(expression) ? `{{${expression.name}}}` : ''
      }`;
    })
    .join('');
};

/** Whether a sync plugin reads JSON files (`syncJSON`, `loadJSON`). */
const isJSONPluginName = (functionName: string): boolean =>
  functionName.endsWith('JSON');

/** Why a rule cannot read the files of a plugin, which still does. */
const getUnsupportedSourceReason = (sourcePath: string): string | undefined => {
  if (/\.[cm]?[jt]s$/.test(sourcePath)) {
    return 'it reads JS or TS files, which a rule cannot: the deprecated plugin still works, export these messages to JSON before it is removed';
  }

  // `/` is the root of the project in a rule
  if (/^(?:[\\/]|[A-Za-z]:)/.test(sourcePath)) {
    return 'its `source` is an absolute path: the plugin still works in v10, write the path from the project root (`../other-app/…`) to convert it';
  }

  return undefined;
};

/** Converts a sync plugin to the equivalent rule, `undefined` if it cannot. */
const convertPlugin = (
  functionName: string,
  options: unknown,
  index: number,
  migrationOptions: MigrateContentRulesOptions,
  report: ContentMigrationReport
): ExpressionNode | undefined => {
  const path = `plugins[${index}] (${functionName})`;

  if (!n.ObjectExpression.check(options)) {
    report.skippedKeys.push({
      path,
      reason: 'its options are not an object literal',
    });
    return undefined;
  }

  const fields: ObjectField[] = [];
  let source: ExpressionNode | undefined;
  let format: string | undefined;
  let hasSplitKeys = false;
  let isNeverSplit = false;

  for (const property of options.properties) {
    const name = getPropertyName(property);
    const value = getPropertyValue(property);

    if (!name || !value) {
      report.skippedKeys.push({ path, reason: 'its options hold a spread' });
      return undefined;
    }

    const comments =
      (property as { comments?: CommentNode[] | null }).comments ?? [];

    if (name === 'location') {
      const location = getStringValue(value);

      // The rules have no `location`: a plugin setting one keeps doing it
      if (location !== undefined && DICTIONARY_LOCATIONS.includes(location)) {
        report.skippedKeys.push({
          path,
          reason: `its \`location: '${location}'\` has no equivalent in a rule: the plugin still works in v10, set \`dictionary.location\` to convert it`,
        });
        return undefined;
      }

      fields.push(['name', value, comments]);
      continue;
    }

    const field = PLUGIN_OPTION_FIELDS[name];

    if (!field) {
      report.skippedKeys.push({
        path,
        reason: `the option \`${name}\` has no v10 equivalent`,
      });
      return undefined;
    }

    if (name === 'source') source = value;
    if (name === 'splitKeys') {
      hasSplitKeys = true;
      isNeverSplit = n.BooleanLiteral.check(value) && !value.value;
    }

    if (name === 'format' && getStringValue(value) === 'icu') {
      format = getLibraryFormat(migrationOptions.installedPackages) ?? 'icu';
      fields.push([field, b.stringLiteral(format), comments]);
      continue;
    }

    if (name === 'format') format = getStringValue(value);
    fields.push([field, value, comments]);
  }

  if (!source) {
    report.skippedKeys.push({ path, reason: 'has no `source`' });
    return undefined;
  }

  const sourcePath = getStringValue(source) ?? getFunctionPattern(source);
  const unsupportedReason =
    sourcePath && getUnsupportedSourceReason(sourcePath);

  if (unsupportedReason) {
    report.skippedKeys.push({ path, reason: unsupportedReason });
    return undefined;
  }

  // PO files of a Lingui project follow its dialect
  if (
    !isJSONPluginName(functionName) &&
    !format &&
    getLibraryFormat(migrationOptions.installedPackages) === 'lingui'
  ) {
    format = 'lingui';
    fields.unshift(['format', b.stringLiteral('lingui')]);
  }

  if (functionName.startsWith('load')) {
    fields.push(['readOnly', b.booleanLiteral(true)]);
  }

  // A JSON plugin splits a file by its first keys, unless its path names the
  // dictionary: the convention of the format may not
  const isJSONPlugin = isJSONPluginName(functionName);
  const namesDictionary =
    sourcePath !== undefined &&
    getPatternVariables(sourcePath).some((variable) =>
      (KEY_SOURCE_VARIABLES as readonly string[]).includes(variable)
    );
  const convention =
    CONTENT_FORMATS[(format ?? 'intlayer') as keyof typeof CONTENT_FORMATS];

  if (isJSONPlugin && !hasSplitKeys && convention?.splitKeys !== true) {
    if (sourcePath === undefined) {
      report.notes.push(
        `${path}: set \`splitKeys: true\` on its rule if each first key of its files is a dictionary.`
      );
    } else if (!namesDictionary) {
      fields.push(['splitKeys', b.booleanLiteral(true)]);
    }
  }

  // A plugin names `index` a file its path does not name, a rule reads its name
  if (
    sourcePath !== undefined &&
    !namesDictionary &&
    format !== 'lingui' &&
    (!isJSONPlugin || isNeverSplit)
  ) {
    fields.push(['key', b.stringLiteral('index')]);
  }

  if (functionName.startsWith('sync')) {
    report.notes.push(
      `${path}: its files no longer receive the keys that only other sources declare (\`.content\` files, \`loadJSON\`). If your app relies on them, put the plugin back: it still works in v10.`
    );
  }

  return createObject(fields, migrationOptions.isJSON);
};

/** Converts the sync plugins of `plugins` to rules. */
const migrateSyncPlugins = (
  configObject: ObjectExpression,
  options: MigrateContentRulesOptions,
  report: ContentMigrationReport,
  carriedComments: CommentNode[]
): ExpressionNode[] => {
  const pluginsProperty = findProperty(configObject, 'plugins');
  const plugins = getPropertyValue(pluginsProperty);

  if (!pluginsProperty || !n.ArrayExpression.check(plugins)) return [];

  const rules: ExpressionNode[] = [];

  for (const [index, element] of [...plugins.elements].entries()) {
    const pluginCall = getPluginCall(element);

    if (!pluginCall) continue;

    const rule = convertPlugin(
      pluginCall.functionName,
      pluginCall.options,
      index,
      options,
      report
    );

    if (!rule) continue;

    // Commented-out plugins around it come along
    addComments(rule, takeComments(element));
    rules.push(rule);
    plugins.elements.splice(plugins.elements.indexOf(element as never), 1);
    report.removedPluginFunctions.add(pluginCall.functionName);
    report.movedKeys.push({
      from: `plugins[${index}] (${pluginCall.functionName})`,
      to: 'content: a rule',
    });
  }

  if (plugins.elements.length === 0) {
    carriedComments.push(
      ...takeComments(pluginsProperty),
      ...takeComments(plugins)
    );
    removeProperty(configObject, pluginsProperty as ObjectMember);
  }

  return rules;
};

/**
 * Converts the `content` section, `compiler.output`, `dictionary.fill` and
 * the sync plugins to one array of content rules.
 */
const migrateContentDeclarations = (
  configObject: ObjectExpression,
  options: MigrateContentRulesOptions,
  report: ContentMigrationReport
): void => {
  // Comments of removed keys, printed before the rules
  const carriedComments: CommentNode[] = [];
  const { rules: directoryRules, canHoldRules } = migrateContentSection(
    configObject,
    options,
    report,
    carriedComments
  );

  if (!canHoldRules) {
    report.notes.push(
      '`content` still holds v9 keys: the compiler and sync plugins were not converted.'
    );
    return;
  }

  const compilerRule = migrateCompilerRule(configObject, options, report);
  const pluginRules = migrateSyncPlugins(
    configObject,
    options,
    report,
    carriedComments
  );

  for (const section of ['compiler', 'dictionary']) {
    removeEmptiedSection(configObject, section);
  }

  const rules = [
    ...directoryRules,
    ...(compilerRule ? [compilerRule] : []),
    ...pluginRules,
  ];

  if (rules.length === 0) {
    // Kept on the section the keys moved to
    addComments(findProperty(configObject, 'build'), carriedComments, true);
    return;
  }

  if (findProperty(configObject, 'preset')) {
    report.notes.push(
      '`content` replaces the rules of the preset: add those you keep to it.'
    );
  }

  // The rules of the file are kept, a single one becoming the first of a list
  if (findProperty(configObject, 'content')) {
    addComments(rules[0], carriedComments, true);
    addRules(configObject, rules, options.isJSON);
    return;
  }

  const contentProperty = createProperty(
    'content',
    b.arrayExpression(rules as never[]),
    options.isJSON
  );

  addComments(contentProperty, carriedComments, true);
  configObject.properties.push(contentProperty as never);
};

/**
 * Migrates how a configuration declares its content, from v9 to v10: the
 * `content` section, `compiler.output`, `dictionary.fill` and the sync
 * plugins become content rules (EX-MIG), `codeDir` becomes rules with `code`
 * and `excludedPath` becomes the `exclude` of the rules. What cannot be converted is
 * left in place and reported.
 */
export const migrateContentRules = (
  configObject: ObjectExpression,
  options: MigrateContentRulesOptions,
  report: ContentMigrationReport
): void => {
  migrateContentDeclarations(configObject, options, report);
  migrateCodePaths(configObject, options, report);
};

/**
 * Removes the imports of sync plugin functions the file no longer uses.
 *
 * @returns The packages whose imports were all removed.
 */
export const removeUnusedPluginImports = (
  ast: recast.types.namedTypes.File,
  removedFunctions: ReadonlySet<string>
): string[] => {
  if (removedFunctions.size === 0) return [];

  const usedNames = new Set<string>();
  const isPluginModule = (source: unknown) =>
    Object.values(SYNC_PLUGIN_PACKAGES).includes(getStringValue(source) ?? '');
  const isPluginRequire = (init: unknown) =>
    n.CallExpression.check(init) &&
    n.Identifier.check(init.callee) &&
    init.callee.name === 'require' &&
    isPluginModule(init.arguments[0]);

  recast.visit(ast, {
    visitImportDeclaration(path) {
      if (isPluginModule(path.node.source)) return false;
      this.traverse(path);
    },
    visitVariableDeclarator(path) {
      if (isPluginRequire(path.node.init)) return false;
      this.traverse(path);
    },
    visitIdentifier(path) {
      usedNames.add(path.node.name);
      this.traverse(path);
    },
  });

  // Any binding of a sync plugin package left unused goes, also one only
  // called in a commented-out plugin
  const isUnused = (name: string | undefined) =>
    name !== undefined && !usedNames.has(name);
  const removedPackages = new Set<string>();
  const { body } = ast.program;

  // oxlint-disable-next-line unicorn/no-useless-spread -- the loop removes items from the array
  for (const statement of [...body]) {
    if (
      n.ImportDeclaration.check(statement) &&
      isPluginModule(statement.source)
    ) {
      statement.specifiers = statement.specifiers?.filter(
        (specifier) => !isUnused(specifier.local?.name as string | undefined)
      );

      if (statement.specifiers?.length === 0) {
        body.splice(body.indexOf(statement), 1);
        removedPackages.add(getStringValue(statement.source)!);
      }
    }

    if (n.VariableDeclaration.check(statement)) {
      // oxlint-disable-next-line unicorn/no-useless-spread -- the loop removes items from the array
      for (const declarator of [...statement.declarations]) {
        if (
          !n.VariableDeclarator.check(declarator) ||
          !isPluginRequire(declarator.init) ||
          !n.ObjectPattern.check(declarator.id)
        ) {
          continue;
        }

        declarator.id.properties = declarator.id.properties.filter(
          (property) =>
            !(
              'value' in property &&
              n.Identifier.check(property.value) &&
              isUnused(property.value.name)
            )
        );

        if (declarator.id.properties.length === 0) {
          statement.declarations.splice(
            statement.declarations.indexOf(declarator),
            1
          );
          removedPackages.add(
            getStringValue(
              (declarator.init as recast.types.namedTypes.CallExpression)
                .arguments[0]
            )!
          );
        }
      }

      if (statement.declarations.length === 0) {
        body.splice(body.indexOf(statement), 1);
      }
    }
  }

  return [...removedPackages];
};
