import { EXCLUDED_DIRECTORIES } from '@intlayer/config/defaultValues';
import * as recast from 'recast';
import {
  addComments,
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
} from './configObjectProperties';

const { builders: b, namedTypes: n } = recast.types;

/** Report of the migration, the entries of the moved keys rewritten. */
type CodePathsMigrationReport = {
  movedKeys: { from: string; to: string }[];
  skippedKeys: { path: string; reason: string }[];
  notes: string[];
};

type MigrateCodePathsOptions = {
  isJSON: boolean;
  /** Packages of the project: a bare `codeDir` entry may name one. */
  installedPackages?: readonly string[];
};

const PACKAGE_EXPRESSION = /^(?:@[^/]+\/[^/]+|[^/]+)/;

/**
 * `code` pattern of a `codeDir` entry, `undefined` for code of the project,
 * which the fallback rule already reads.
 *
 * @example
 * toCodePattern('../../packages/ds/src'); // '../../packages/ds/src/**'
 * toCodePattern('./src'); // undefined
 */
const toCodePattern = (
  directory: string,
  installedPackages: readonly string[]
): string | undefined => {
  const relativePath = directory
    .replace(/\\/g, '/')
    .replace(/\/+$/, '')
    .replace(/^(?:\.\/)+/, '');

  if (relativePath === '' || relativePath === '.') return undefined;

  const [packageName = ''] = PACKAGE_EXPRESSION.exec(relativePath) ?? [];
  const isOutside =
    relativePath.startsWith('@') ||
    relativePath.startsWith('../') ||
    (!directory.startsWith('.') && installedPackages.includes(packageName));
  // `codeDir` reads below an excluded directory: a build, a dependency
  const isInExcludedDirectory = relativePath
    .split('/')
    .some((segment) => EXCLUDED_DIRECTORIES.includes(segment));

  return isOutside || isInExcludedDirectory ? `${relativePath}/**` : undefined;
};

/** Section holding the property, as the report names it. */
const findMovedFrom = (
  report: CodePathsMigrationReport,
  name: string
): { from: string; to: string } | undefined =>
  report.movedKeys.find(({ to }) => to === `system.${name}`);

/**
 * Reports a key of `system` as moved: the entry of a key moved to `system`
 * earlier in the migration is rewritten, so it names where the key lands.
 */
const reportMovedKey = (
  report: CodePathsMigrationReport,
  name: string,
  to: string
): void => {
  const movedEntry = findMovedFrom(report, name);

  if (movedEntry) {
    movedEntry.to = to;
    return;
  }

  report.movedKeys.push({ from: `system.${name}`, to });
};

const reportSkippedKey = (
  report: CodePathsMigrationReport,
  name: string,
  reason: string
): void => {
  report.skippedKeys.push({
    path: findMovedFrom(report, name)?.from ?? `system.${name}`,
    reason,
  });
};

/**
 * Rule nodes of `content`: the list, or the single rule. `undefined` without
 * `content`, `null` when it holds anything else.
 */
const getRuleNodes = (
  configObject: ObjectExpression
): ObjectExpression[] | undefined | null => {
  const content = getPropertyValue(findProperty(configObject, 'content'));

  if (!content) return undefined;

  const ruleNodes = n.ArrayExpression.check(content)
    ? content.elements
    : [content];

  return ruleNodes.every((ruleNode) => n.ObjectExpression.check(ruleNode))
    ? (ruleNodes as ObjectExpression[])
    : null;
};

/**
 * Adds rules to `content`. A single rule becomes the first of a list.
 *
 * @returns Whether the rules could be added.
 */
export const addRules = (
  configObject: ObjectExpression,
  rules: ExpressionNode[],
  isJSON: boolean
): boolean => {
  const contentProperty = findProperty(configObject, 'content');
  const content = getPropertyValue(contentProperty);

  if (!contentProperty) {
    configObject.properties.push(
      createProperty(
        'content',
        rules.length === 1 ? rules[0]! : b.arrayExpression(rules as never[]),
        isJSON
      ) as never
    );
    return true;
  }

  if (n.ArrayExpression.check(content)) {
    content.elements.push(...(rules as never[]));
    return true;
  }

  if (n.ObjectExpression.check(content) && 'value' in contentProperty) {
    contentProperty.value = b.arrayExpression([
      content,
      ...rules,
    ] as never[]) as never;
    return true;
  }

  return false;
};

/** Copy of a node, to write the same value in several rules. */
const cloneExpression = (node: ExpressionNode): ExpressionNode =>
  (
    recast.parse(`(${recast.print(node).code});`).program
      .body[0] as recast.types.namedTypes.ExpressionStatement
  ).expression as ExpressionNode;

/** Converts `system.codeDir` to rules naming the code outside the project. */
const migrateCodeDirectories = (
  configObject: ObjectExpression,
  systemObject: ObjectExpression,
  options: MigrateCodePathsOptions,
  report: CodePathsMigrationReport
): void => {
  const property = findProperty(systemObject, 'codeDir');
  const value = getPropertyValue(property);

  if (!property || !value) return;

  const directories = n.ArrayExpression.check(value)
    ? value.elements.map(getStringValue)
    : [undefined];

  if (directories.some((directory) => directory === undefined)) {
    reportSkippedKey(
      report,
      'codeDir',
      "not a list of strings: write a rule `{ code: '<dir>/**' }` for each directory outside of the project"
    );
    return;
  }

  const absoluteDirectories = (directories as string[]).filter((directory) =>
    /^(?:\/|[A-Za-z]:[\\/])/.test(directory)
  );

  if (absoluteDirectories.length > 0) {
    reportSkippedKey(
      report,
      'codeDir',
      `holds absolute paths (${absoluteDirectories.join(', ')}): write a rule \`{ code: '<dir>/**' }\` with a path from the project root`
    );
    return;
  }

  const patterns = [
    ...new Set(
      (directories as string[]).flatMap(
        (directory) =>
          toCodePattern(directory, options.installedPackages ?? []) ?? []
      )
    ),
  ];
  const rules = patterns.map((pattern) =>
    b.objectExpression([
      createProperty('code', b.stringLiteral(pattern), options.isJSON) as never,
    ])
  );

  if (rules.length > 0 && !addRules(configObject, rules, options.isJSON)) {
    reportSkippedKey(
      report,
      'codeDir',
      '`content` is not a list of rules: add the rules by hand'
    );
    return;
  }

  addComments(rules[0], takeComments(property), true);
  removeProperty(systemObject, property);
  reportMovedKey(
    report,
    'codeDir',
    rules.length > 0
      ? 'content: rules with `code`'
      : 'removed: the code of the project is always read'
  );
};

/**
 * Moves `system.excludedPath` to the `exclude` of every rule, and of a rule
 * for the rest of the project when every rule names code: it applied to the
 * whole project.
 */
const migrateExcludedPath = (
  configObject: ObjectExpression,
  systemObject: ObjectExpression,
  options: MigrateCodePathsOptions,
  report: CodePathsMigrationReport
): void => {
  const property = findProperty(systemObject, 'excludedPath');
  const value = getPropertyValue(property);

  if (!property || !value) return;

  const ruleNodes = getRuleNodes(configObject);

  if (ruleNodes === null) {
    reportSkippedKey(
      report,
      'excludedPath',
      '`content` is not an object literal or a list of them: write it as the `exclude` of the rules by hand'
    );
    return;
  }

  if (ruleNodes?.some((ruleNode) => findProperty(ruleNode, 'exclude'))) {
    reportSkippedKey(
      report,
      'excludedPath',
      'a rule already sets `exclude`: merge them by hand'
    );
    return;
  }

  const createExclude = (): ObjectMember =>
    createProperty('exclude', cloneExpression(value), options.isJSON);
  const comments = takeComments(property);

  for (const ruleNode of ruleNodes ?? []) {
    ruleNode.properties.push(createExclude() as never);
  }

  const hasProjectRule = ruleNodes?.some(
    (ruleNode) => !findProperty(ruleNode, 'code')
  );

  if (!hasProjectRule) {
    addRules(
      configObject,
      [b.objectExpression([createExclude() as never])],
      options.isJSON
    );
  }

  addComments(findProperty(configObject, 'content'), comments, true);
  removeProperty(systemObject, property);
  reportMovedKey(report, 'excludedPath', 'content: `exclude` of the rules');
};

/**
 * Converts the code paths of `system` (where `content`, `build` and the first
 * v10 versions put them): `codeDir` becomes rules naming the code outside of
 * the project, `excludedPath` the `exclude` of the rules.
 */
export const migrateCodePaths = (
  configObject: ObjectExpression,
  options: MigrateCodePathsOptions,
  report: CodePathsMigrationReport
): void => {
  const systemObject = getPropertyValue(findProperty(configObject, 'system'));

  if (!n.ObjectExpression.check(systemObject)) return;

  const hasCodePaths = systemObject.properties.some((property) =>
    ['codeDir', 'excludedPath'].includes(getPropertyName(property) ?? '')
  );

  if (!hasCodePaths) return;

  const content = getPropertyValue(findProperty(configObject, 'content'));
  const holdsV9Keys =
    n.ObjectExpression.check(content) &&
    content.properties.some((property) =>
      ['contentDir', 'fileExtensions', 'watch', 'formatCommand'].includes(
        getPropertyName(property) ?? ''
      )
    );

  if (holdsV9Keys) {
    for (const name of ['codeDir', 'excludedPath']) {
      if (findProperty(systemObject, name)) {
        reportSkippedKey(report, name, '`content` still holds v9 keys');
      }
    }
    return;
  }

  // The rules of `codeDir` get the exclusions too
  migrateCodeDirectories(configObject, systemObject, options, report);
  migrateExcludedPath(configObject, systemObject, options, report);
  removeEmptiedSection(configObject, 'system');
};
