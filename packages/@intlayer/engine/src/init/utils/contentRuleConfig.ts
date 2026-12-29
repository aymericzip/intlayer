import type { ContentFormat, SplitKeysMode } from '@intlayer/types/contentRule';
import * as recast from 'recast';
import { CONTENT_FORMATS } from '../../contentRules/contentFormats';
import { getPatternVariables } from '../../contentRules/pathPattern';
import { KEY_SOURCE_VARIABLES } from '../../contentRules/resolveContentRules';
import { typescriptParser } from '../../utils/babelParser';
import {
  createProperty,
  type ExpressionNode,
  findProperty,
  getPropertyValue,
} from './configObjectProperties';
import { genericRecastVisit } from './configObjectVisitor';
import { getLibraryFormat } from './migrateContentRules';
import { migrateIntlayerConfig } from './migrateIntlayerConfig';
import type { CompatSyncConfig } from './packageManager';

const { builders: b, namedTypes: n } = recast.types;

/** Content rule written by `init`, its paths as `{{variable}}` templates. */
export type InitContentRule = {
  code?: string;
  content: string;
  format?: ContentFormat;
  splitKeys?: SplitKeysMode;
};

/**
 * Content rule reading the catalogs of a library, written instead of the v9
 * sync plugin: the format named after the installed library, `splitKeys`
 * only when it differs from the convention of the format.
 *
 * @param syncConfig - Catalogs found by `init`, their path as `${variable}`.
 * @param installedPackages - Dependencies of the project.
 */
export const toCatalogContentRule = (
  syncConfig: CompatSyncConfig,
  installedPackages: readonly string[]
): InitContentRule => {
  const isPortableObject = syncConfig.plugin === 'po';
  const content = syncConfig.sourceTemplate
    .replace(/\$\{(\w+)\}/g, '{{$1}}')
    // Without `code`, a path starts from the project root
    .replace(/^\.\//, '/');

  const format: ContentFormat | undefined = isPortableObject
    ? installedPackages.some((name) => name.startsWith('@lingui/'))
      ? 'lingui'
      : undefined
    : syncConfig.format === 'icu'
      ? ((getLibraryFormat(installedPackages) as ContentFormat | undefined) ??
        'icu')
      : syncConfig.format === 'intlayer'
        ? undefined
        : syncConfig.format;

  const namesDictionary = getPatternVariables(content).some((variable) =>
    (KEY_SOURCE_VARIABLES as readonly string[]).includes(variable)
  );
  const conventionalSplitKeys: SplitKeysMode =
    isPortableObject && !format
      ? false
      : CONTENT_FORMATS[format ?? 'intlayer'].splitKeys;
  // The format of a library knows how the library names its messages
  const isLibraryFormat =
    format !== undefined && CONTENT_FORMATS[format].packages.length > 0;
  const splitKeys: SplitKeysMode = isPortableObject
    ? false
    : (syncConfig.splitKeys ??
      (isLibraryFormat ? conventionalSplitKeys : false));

  return {
    content,
    ...(format && { format }),
    ...(!namesDictionary &&
      splitKeys !== conventionalSplitKeys && { splitKeys }),
  };
};

/**
 * Path of a rule: a function in TypeScript, where the variables are typed,
 * and the template elsewhere (EX-VAR-3).
 */
const createPathNode = (
  template: string,
  isTypeScript: boolean
): ExpressionNode => {
  const variables = [...new Set(getPatternVariables(template))];

  if (!isTypeScript || variables.length === 0) {
    return b.stringLiteral(template);
  }

  const body = template
    .replace(/[`\\]|\$\{/g, '\\$&')
    .replace(/\{\{(\w+)\}\}/g, '${$1}');
  const program = recast.parse(
    `(({ ${variables.join(', ')} }) => \`${body}\`);`
  ).program;

  return (program.body[0] as recast.types.namedTypes.ExpressionStatement)
    .expression as ExpressionNode;
};

const createRuleNode = (
  rule: InitContentRule,
  isTypeScript: boolean
): ExpressionNode =>
  b.objectExpression([
    ...(rule.code
      ? [createProperty('code', b.stringLiteral(rule.code), false)]
      : []),
    createProperty(
      'content',
      createPathNode(rule.content, isTypeScript),
      false
    ),
    ...(rule.format
      ? [createProperty('format', b.stringLiteral(rule.format), false)]
      : []),
    ...(rule.splitKeys !== undefined
      ? [
          createProperty(
            'splitKeys',
            typeof rule.splitKeys === 'string'
              ? b.stringLiteral(rule.splitKeys)
              : b.booleanLiteral(rule.splitKeys),
            false
          ),
        ]
      : []),
  ] as never[]);

/** Template of the `content` of a rule node, as `init` would write it. */
const getContentTemplate = (ruleNode: unknown): string | undefined => {
  if (!n.ObjectExpression.check(ruleNode)) return undefined;

  const value = getPropertyValue(findProperty(ruleNode, 'content'));

  if (!value) return undefined;

  return recast
    .print(value)
    .code.replace(/^\([^)]*\)\s*=>\s*/, '')
    .replace(/\$\{(\w+)\}/g, '{{$1}}')
    .replace(/^['"`]|['"`]$/g, '');
};

/** `content` of a JSON configuration: one rule or a list. */
type JSONContent = InitContentRule | InitContentRule[];

/** Adds a rule to the `content` of a JSON configuration. */
const addJSONContentRule = (
  configuration: { content?: JSONContent },
  rule: InitContentRule
): { content?: JSONContent } | undefined => {
  const { content } = configuration;
  const rules =
    content === undefined ? [] : Array.isArray(content) ? content : [content];

  if (rules.some((existingRule) => existingRule.content === rule.content)) {
    return undefined;
  }

  return { ...configuration, content: [...rules, rule] };
};

/**
 * Rules of a `content` node a rule can be added to. A single rule becomes the
 * first of a list.
 *
 * @returns `null` when `content` holds something else.
 */
const getRuleList = (
  contentProperty: ReturnType<typeof findProperty>
): recast.types.namedTypes.ArrayExpression | undefined | null => {
  const value = getPropertyValue(contentProperty);

  if (!contentProperty || !value) return undefined;
  if (n.ArrayExpression.check(value)) return value;

  if ('value' in contentProperty && n.ObjectExpression.check(value)) {
    const ruleList = b.arrayExpression([value as never]);

    contentProperty.value = ruleList as never;

    return ruleList;
  }

  return null;
};

/**
 * Adds a content rule to an Intlayer configuration file. A v9 configuration
 * is migrated first. Idempotent: a rule with the same `content` is not added
 * twice.
 */
export const addIntlayerConfigContentRule = (
  content: string,
  extension: string,
  rule: InitContentRule
): string => {
  if (extension === 'json') {
    const updatedConfiguration = addJSONContentRule(
      JSON.parse(migrateIntlayerConfig(content, extension).content),
      rule
    );

    return updatedConfiguration
      ? `${JSON.stringify(updatedConfiguration, null, 2)}\n`
      : content;
  }

  const migratedContent = migrateIntlayerConfig(content, extension).content;
  const ast = recast.parse(migratedContent, { parser: typescriptParser });
  const isTypeScript = /^[mc]?tsx?$/.test(extension);
  let isAdded = false;

  genericRecastVisit(ast, (configObject) => {
    if (!n.ObjectExpression.check(configObject)) return;

    const contentProperty = findProperty(configObject, 'content');
    const rules = getRuleList(contentProperty);

    if (rules === null) return;

    if (
      rules?.elements.some(
        (element) => getContentTemplate(element) === rule.content
      )
    ) {
      return;
    }

    const ruleNode = createRuleNode(rule, isTypeScript);

    if (rules) {
      rules.elements.push(ruleNode as never);
    } else {
      configObject.properties.push(
        createProperty(
          'content',
          b.arrayExpression([ruleNode as never]),
          false
        ) as never
      );
    }

    isAdded = true;
  });

  return isAdded ? recast.print(ast).code : migratedContent;
};
