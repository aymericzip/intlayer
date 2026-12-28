import { existsSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { getAppLogger } from '@intlayer/config/logger';
import {
  DEFAULT_DECLARATION_SUFFIX,
  getCodePatterns,
  getDeclarationSuffixes,
  getProjectExclude,
  normalizePath,
  resolveCodePattern,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  CodePattern,
  ContentAdapter,
  ContentFill,
  ContentPath,
  ContentRule,
  SplitKeysMode,
} from '@intlayer/types/contentRule';
import type { DictionaryFormat } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import { getContentFormatConvention } from './contentFormats';
import {
  assertReversiblePath,
  getPathTemplate,
  PLACEHOLDER_VALUES,
} from './contentPath';
import {
  compilePathPattern,
  expandBraces,
  getDirectoryPattern,
  getPatternVariables,
  joinPattern,
  type PathPattern,
} from './pathPattern';

/** Parts of the configuration the rules depend on. */
export type ContentRulesConfiguration = {
  content?: Pick<IntlayerConfig['content'], 'rules'> &
    Partial<Pick<IntlayerConfig['content'], 'exclude'>>;
  plugins?: IntlayerConfig['plugins'];
  log?: IntlayerConfig['log'];
  system: Pick<IntlayerConfig['system'], 'baseDir'>;
  internationalization: Pick<
    IntlayerConfig['internationalization'],
    'locales' | 'defaultLocale'
  >;
};

/**
 * - `declaration`: `.content` files, one dictionary each, with its metadata.
 * - `catalog`: message files (JSON, PO, JS or TS) holding messages only.
 */
export type ContentFileKind = 'declaration' | 'catalog';

/** A `content` or `fill` path, ready to be matched and written. */
export type ResolvedContentPath = {
  /** Path as written in the configuration. */
  path: ContentPath;
  kind: ContentFileKind;
  /** Syntax of the messages. */
  syntax: DictionaryFormat;
  /** How the keys of a file map onto dictionaries. */
  splitKeys: SplitKeysMode;
  /** Whether each locale has its own file. */
  isPerLocale: boolean;
  /** Whether the path starts from the component (`./` with a `code`). */
  isComponentRelative: boolean;
  /** Whether variables are left as text, as the deprecated PO plugins do. */
  hasTextVariables?: boolean;
  /**
   * Files the path may designate, from the project root. `locale` is the one
   * of the files, undefined when they do not depend on it.
   */
  patterns: (PathPattern & { locale?: string })[];
};

/** Destination of the translations in one locale. */
export type ResolvedFill = false | ResolvedContentPath;

/** Where a file comes from in a rule. */
export type ContentRuleField = 'content' | 'fill';

export type ResolvedContentRule = {
  /** Position in the configuration, -1 for the fallback rule. */
  index: number;
  /** Name of the rule in the messages: `content[1] (name)`. */
  label: string;
  rule: ContentRule;
  /** Components whose content goes to this rule, undefined without `code`. */
  code?: { include: PathPattern[] };
  /**
   * Paths the rule leaves out, in its code and its content files. The
   * fallback rule leaves out what the rest of the project does.
   */
  exclude: string[];
  /** Source that is not made of files. */
  adapter?: ContentAdapter;
  /** Where the content is, undefined for an adapter. */
  content?: ResolvedContentPath;
  /**
   * Destination of the translations by locale. A missing locale follows
   * `content`.
   */
  fill: Partial<Record<string, ResolvedFill>>;
  /** Syntax of the messages, unless a path overrides it. */
  syntax: DictionaryFormat;
  splitKeys: SplitKeysMode;
  /** Key of the only dictionary of the rule, when `key` is constant. */
  fixedKey?: string;
  /** Key of a file whose path does not name its dictionary. */
  defaultKey?: string;
  isReadOnly: boolean;
  priority: number;
  /** Deprecated sync plugin the rule comes from. */
  plugin?: Plugin;
};

/** Matches the content declarations named with a suffix, in the project. */
export const getAnyDeclarationPattern = (suffix: string): string =>
  `**/*${suffix}.*`;

/** Matches every content declaration of a project that keeps `.content`. */
export const ANY_DECLARATION_PATTERN = getAnyDeclarationPattern(
  DEFAULT_DECLARATION_SUFFIX
);

/** Key the sync plugins give to a file whose path does not name it. */
const PLUGIN_DEFAULT_KEY = 'index';

/** Extensions of the message files, the scripts excepted. */
export const CATALOG_EXTENSION_EXPRESSION = /\.(?:jsonc?|json5|po)$/;

/**
 * Message files exporting an object. Any code has these extensions: only a
 * path naming a locale designates messages.
 */
export const SCRIPT_EXTENSION_EXPRESSION = /\.[cm]?[jt]s$/;

const DECLARATION_EXTENSION_EXPRESSION =
  /(?:\.content\.(?:[^/]+|\{\{format\}\})|\{\{extension\}\})$/;

/** Last extension of a path, which tells the format of a declaration. */
const FORMAT_EXPRESSION = /\.(?:\{\{format\}\}|\{[^{}/]+\}|[^./{}]+)$/;

/** Suffix of the declarations a template designates, among the known ones. */
const findTemplateSuffix = (
  template: string,
  suffixes: string[]
): string | undefined => {
  if (!FORMAT_EXPRESSION.test(template)) return undefined;

  const templateWithoutFormat = template.replace(FORMAT_EXPRESSION, '');

  return suffixes.find((suffix) => templateWithoutFormat.endsWith(suffix));
};

/** Variables the key of a catalog can be read from, by order of preference. */
export const KEY_SOURCE_VARIABLES = [
  'key',
  'componentName',
  'fileName',
  'componentFileName',
] as const;

const isContentAdapter = (
  content: ContentRule['content']
): content is ContentAdapter =>
  typeof content === 'object' && content !== null && 'list' in content;

const getContentFileKind = (
  template: string,
  isScriptAllowed: boolean,
  suffixes: string[]
): ContentFileKind => {
  if (DECLARATION_EXTENSION_EXPRESSION.test(template)) return 'declaration';
  if (CATALOG_EXTENSION_EXPRESSION.test(template)) return 'catalog';
  if (findTemplateSuffix(template, suffixes)) return 'declaration';

  if (SCRIPT_EXTENSION_EXPRESSION.test(template)) {
    if (isScriptAllowed) return 'catalog';

    throw new Error(
      `\`${template}\` is not a content file: it could be any code. Expected a content declaration, whose extension follows a suffix (\`.content.ts\`, \`.i18n.ts\`…), or message files whose path holds the locale (\`/messages/{{locale}}.ts\`). Set the \`locale\` of the rule for the files of a single one.`
    );
  }

  throw new Error(
    `\`${template}\` is not a content file. Expected a content declaration, whose extension follows a suffix (\`.content.ts\`, \`.i18n.ts\`, \`.content.md\`…), or a \`.json\`, \`.jsonc\`, \`.json5\`, \`.po\`, \`.ts\` or \`.js\` message file.`
  );
};

/**
 * Path from the project root of a template that does not start from the
 * component. An absolute path inside the project is accepted.
 */
const getRootRelativePath = (template: string, baseDir: string): string => {
  const normalizedTemplate = normalizePath(template);
  const normalizedBaseDir = normalizePath(baseDir);

  if (normalizedTemplate.startsWith(`${normalizedBaseDir}/`)) {
    return normalizedTemplate.slice(normalizedBaseDir.length + 1);
  }

  if (isAbsolute(template) && !template.startsWith('/')) {
    // Windows drive outside of the project
    return normalizePath(relative(baseDir, template));
  }

  return joinPattern('', normalizedTemplate.replace(/^\/+/, ''));
};

/** Compiles the `code` of a rule. */
export const resolveCode = (
  code: CodePattern,
  baseDir: string
): NonNullable<ResolvedContentRule['code']> => {
  const include = getCodePatterns(code, baseDir).flatMap((codePattern) => {
    if (codePattern.startsWith('!')) {
      throw new Error(
        `\`${codePattern}\`: a \`code\` pattern cannot start with \`!\`. List the paths to leave out in the \`exclude\` of the rule.`
      );
    }

    // An installed package is matched from its path
    return expandBraces(
      getRootRelativePath(resolveCodePattern(codePattern, baseDir), baseDir)
    ).map(compilePathPattern);
  });

  return { include };
};

const getSplitKeys = (
  rule: ContentRule,
  fixedKey: string | undefined,
  content: Pick<ResolvedContentPath, 'kind' | 'patterns'>,
  isPlugin: boolean
): SplitKeysMode => {
  if (rule.splitKeys !== undefined) return rule.splitKeys;
  if (fixedKey !== undefined || content.kind === 'declaration') return false;

  const namesDictionary = content.patterns.some(({ source }) => {
    const variables = getPatternVariables(source);

    return KEY_SOURCE_VARIABLES.some((name) => variables.includes(name));
  });

  if (namesDictionary) return false;
  // The sync plugins split whatever the format
  if (isPlugin) return true;

  // Gettext catalogs are flat: there is no first level to split on
  return rule.format === undefined &&
    content.patterns.some(({ source }) => source.endsWith('.po'))
    ? false
    : getContentFormatConvention(rule.format).splitKeys;
};

/** What a path of a rule is resolved from, besides the path itself. */
type PathContext = {
  rule: ContentRule;
  code: ResolvedContentRule['code'];
  fixedKey: string | undefined;
  configuration: ContentRulesConfiguration;
  isPlugin: boolean;
  /** Suffixes of the declarations of the project, the default one first. */
  suffixes: string[];
  /** Locale of the translations the path is the destination of. */
  fillLocale?: string;
};

const resolvePath = async (
  path: ContentPath,
  {
    rule,
    code,
    fixedKey,
    configuration,
    isPlugin,
    suffixes,
    fillLocale,
  }: PathContext
): Promise<ResolvedContentPath> => {
  const { baseDir } = configuration.system;
  const { defaultLocale, locales } = configuration.internationalization;

  const defaultTemplate = await getPathTemplate(path, defaultLocale);
  // A function mapping the locales does not know the placeholder
  const localeTemplate = await getPathTemplate(
    path,
    PLACEHOLDER_VALUES.locale
  ).catch(() => undefined);

  const isPerLocale = localeTemplate !== defaultTemplate;
  const isComponentRelative =
    code !== undefined && /^\.\.?\//.test(defaultTemplate);
  const kind = getContentFileKind(
    defaultTemplate,
    isPlugin || isPerLocale || fillLocale !== undefined || Boolean(rule.locale),
    suffixes
  );
  const [defaultSuffix = DEFAULT_DECLARATION_SUFFIX] = suffixes;

  const getPatterns = (
    template: string,
    locale?: string
  ): ResolvedContentPath['patterns'] => {
    // A declaration is found whatever its extension
    const fileTemplate = template
      .replace(/\{\{extension\}\}$/, `${defaultSuffix}.*`)
      .replace(/\.\{\{format\}\}$/, '.*');
    const suffix =
      kind === 'declaration' && code
        ? findTemplateSuffix(fileTemplate, suffixes)
        : undefined;
    // The project is searched for the default suffix, in every format: so are
    // the directories of a rule with another one
    const fileTemplates =
      suffix &&
      suffix !== defaultSuffix &&
      suffix !== DEFAULT_DECLARATION_SUFFIX
        ? [fileTemplate, fileTemplate.replace(FORMAT_EXPRESSION, '.*')]
        : [fileTemplate];
    const rootTemplates = fileTemplates.flatMap((path) =>
      isComponentRelative
        ? code.include.map(({ source }) =>
            joinPattern(getDirectoryPattern(source), path)
          )
        : [
            // `/` is the root of the disk for a plugin, of the project for a rule
            isPlugin && isAbsolute(path)
              ? normalizePath(relative(baseDir, path))
              : // An installed package is matched from its path
                getRootRelativePath(resolveCodePattern(path, baseDir), baseDir),
          ]
    );

    return [...new Set(rootTemplates)].flatMap(expandBraces).map((pattern) => ({
      ...compilePathPattern(pattern),
      ...(locale !== undefined && { locale }),
    }));
  };

  if (kind === 'catalog') await assertReversiblePath(path, defaultLocale);

  // A plugin with a `locale` only reads the files of this locale
  const pathLocales =
    isPlugin && rule.locale
      ? [rule.locale]
      : [...new Set([defaultLocale, ...locales])];

  const patterns = isPerLocale
    ? (
        await Promise.all(
          pathLocales.map(async (locale) =>
            getPatterns(await getPathTemplate(path, locale), locale)
          )
        )
      ).flat()
    : getPatterns(defaultTemplate);

  // Messages of a PO file are gettext ones, unless a library says otherwise
  const isPortableObject =
    rule.format === undefined && defaultTemplate.endsWith('.po');

  return {
    path,
    kind,
    syntax: isPortableObject
      ? 'po'
      : getContentFormatConvention(rule.format).syntax,
    splitKeys: getSplitKeys(rule, fixedKey, { kind, patterns }, isPlugin),
    isPerLocale,
    isComponentRelative,
    ...(isPlugin && isPortableObject && { hasTextVariables: true }),
    patterns,
  };
};

const resolveFill = async (
  fill: ContentFill | undefined,
  pathContext: PathContext
): Promise<ResolvedContentRule['fill']> => {
  const { locales } = pathContext.configuration.internationalization;

  if (fill === undefined || fill === true) return {};
  if (fill === false) {
    return Object.fromEntries(locales.map((locale) => [locale, false]));
  }

  if (typeof fill === 'object') {
    const resolvedFills = await Promise.all(
      Object.entries(fill).map(
        async ([locale, localeFill]): Promise<[string, ResolvedFill][]> => {
          if (localeFill === undefined || localeFill === true) return [];
          if (localeFill === false) return [[locale, false]];

          const resolvedFill = await resolvePath(localeFill, {
            ...pathContext,
            fillLocale: locale,
          });

          return [
            [
              locale,
              {
                ...resolvedFill,
                isPerLocale: true,
                patterns: resolvedFill.patterns
                  .map((pattern) => ({ ...pattern, locale }))
                  .filter(
                    ({ source }, index, patterns) =>
                      patterns.findIndex(
                        (pattern) => pattern.source === source
                      ) === index
                  ),
              },
            ],
          ];
        }
      )
    );

    return Object.fromEntries(resolvedFills.flat());
  }

  const resolvedFill = await resolvePath(fill, pathContext);

  return Object.fromEntries(locales.map((locale) => [locale, resolvedFill]));
};

/** Key of the rule, when it does not depend on the component. */
export const getFixedKey = (key: ContentRule['key']): string | undefined => {
  if (key === undefined) return undefined;

  const resolvedKey = typeof key === 'function' ? key(PLACEHOLDER_VALUES) : key;

  return getPatternVariables(resolvedKey).length === 0
    ? resolvedKey
    : undefined;
};

/** Format of the content declarations created in a project. */
export const getDeclarationFormat = (baseDir: string): 'ts' | 'js' =>
  existsSync(join(baseDir, 'tsconfig.json')) ? 'ts' : 'js';

/** `content` of the rule, or the default one of its format. */
const getContentPath = ({
  rule,
  isFallback,
}: {
  rule: ContentRule;
  isFallback: boolean;
}): ContentPath | undefined => {
  if (rule.content !== undefined && !isContentAdapter(rule.content)) {
    return rule.content;
  }

  const { defaultContent } = getContentFormatConvention(rule.format);

  if (defaultContent) return defaultContent;

  if (rule.code === undefined && !isFallback) return undefined;

  return './{{fileName}}{{extension}}';
};

const getRuleLabel = (
  rule: ContentRule,
  index: number,
  plugin: Plugin | undefined
): string => {
  if (plugin) return `plugin ${plugin.name}`;
  if (index === -1) return 'default content rule';

  return `content[${index}]${rule.name ? ` (${rule.name})` : ''}`;
};

const resolveRule = async (
  rule: ContentRule,
  index: number,
  configuration: ContentRulesConfiguration,
  plugin?: Plugin
): Promise<ResolvedContentRule> => {
  const suffixes = getDeclarationSuffixes(configuration.content?.rules);
  const isFallback = index === -1;
  const { baseDir } = configuration.system;
  const convention = getContentFormatConvention(rule.format);
  const label = getRuleLabel(rule, index, plugin);

  try {
    const code =
      rule.code === undefined ? undefined : resolveCode(rule.code, baseDir);
    const fixedKey = getFixedKey(rule.key);
    const pathContext = {
      rule,
      code,
      fixedKey,
      configuration,
      isPlugin: plugin !== undefined,
      suffixes,
    };
    const common = {
      index,
      label,
      rule,
      code,
      exclude: isFallback
        ? (configuration.content?.exclude ??
          getProjectExclude(configuration.content?.rules ?? []))
        : (rule.exclude ?? EXCLUDED_PATHS),
      fixedKey,
      defaultKey: plugin ? PLUGIN_DEFAULT_KEY : convention.defaultKey,
      isReadOnly: rule.readOnly ?? false,
      priority: rule.priority ?? 0,
      ...(plugin && { plugin }),
      fill: await resolveFill(rule.fill, pathContext),
    } satisfies Partial<ResolvedContentRule>;

    if (isContentAdapter(rule.content)) {
      return {
        ...common,
        adapter: rule.content,
        syntax: convention.syntax,
        splitKeys: rule.splitKeys ?? false,
      };
    }

    const contentPath = getContentPath({ rule, isFallback });

    if (contentPath === undefined) {
      if (rule.format === 'icu' || rule.format === 'po') {
        throw new Error(
          `The format \`${rule.format}\` has no default path: set the \`content\` of this rule.`
        );
      }

      // Describes every declaration: only its `fill` matters
      const anyDeclarationPattern = getAnyDeclarationPattern(
        suffixes[0] ?? DEFAULT_DECLARATION_SUFFIX
      );

      return {
        ...common,
        content: {
          path: anyDeclarationPattern,
          kind: 'declaration',
          syntax: convention.syntax,
          splitKeys: false,
          isPerLocale: false,
          isComponentRelative: false,
          patterns: [compilePathPattern(anyDeclarationPattern)],
        },
        syntax: convention.syntax,
        splitKeys: false,
      };
    }

    const content = await resolvePath(contentPath, pathContext);
    // The sync plugins never write the scripts they read
    const isReadOnlyScript =
      plugin !== undefined &&
      content.kind === 'catalog' &&
      content.patterns.some(({ source }) =>
        SCRIPT_EXTENSION_EXPRESSION.test(source)
      );

    return {
      ...common,
      ...(isReadOnlyScript && { isReadOnly: true }),
      content,
      syntax: content.syntax,
      splitKeys: content.splitKeys,
    };
  } catch (error) {
    throw new Error(
      `Invalid ${label}: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error }
    );
  }
};

/** Two rules reading the same file with two syntaxes cannot be told apart. */
const assertNoFormatConflict = (rules: ResolvedContentRule[]): void => {
  const owners = new Map<string, ResolvedContentRule>();

  for (const rule of rules) {
    if (rule.content?.kind !== 'catalog') continue;

    for (const { source } of rule.content.patterns) {
      const owner = owners.get(source);

      // Two plugins may share a file, as in v9
      if (owner?.plugin && rule.plugin) continue;

      if (owner && owner !== rule && owner.plugin !== rule.plugin) {
        throw new Error(
          `${owner.label} and ${rule.label} read the same file \`${source}\`: remove the plugin, which the content rule replaces.`
        );
      }

      if (owner && owner !== rule && owner.syntax !== rule.syntax) {
        throw new Error(
          `${owner.label} and ${rule.label} read the same file \`${source}\` with two formats: \`${owner.syntax}\` and \`${rule.syntax}\`.`
        );
      }

      owners.set(source, rule);
    }
  }
};

/** Plugins already reported as deprecated, by name and rule. */
const reportedPlugins = new Set<string>();

/** Reports a deprecated sync plugin once, with the rule that replaces it. */
const reportDeprecatedPlugin = async (
  { plugin, rule, content }: ResolvedContentRule,
  configuration: ContentRulesConfiguration
): Promise<void> => {
  if (!plugin || !content) return;

  const template = await getPathTemplate(
    content.path,
    PLACEHOLDER_VALUES.locale
  ).catch(() => content.patterns[0]?.source);
  const convention = getContentFormatConvention(rule.format);
  const namesDictionary = template?.includes('{{key}}');
  const isDefaultSplit =
    namesDictionary || content.splitKeys === convention.splitKeys;
  const equivalentRule = {
    content: template,
    ...(rule.format && { format: rule.format }),
    ...(!isDefaultSplit && { splitKeys: content.splitKeys }),
    ...(!namesDictionary &&
      content.splitKeys === false && { key: PLUGIN_DEFAULT_KEY }),
    ...(rule.locale && { locale: rule.locale }),
    ...(rule.readOnly && { readOnly: true }),
    ...(rule.priority && { priority: rule.priority }),
    ...(rule.name && { name: rule.name }),
  };
  const message = `The plugin \`${plugin.name}\` is deprecated, and will be removed in a future release. Replace it with this rule of \`content\`: ${JSON.stringify(equivalentRule)}`;

  if (reportedPlugins.has(message)) return;

  reportedPlugins.add(message);
  const { log } = configuration;

  getAppLogger(log && { log })(message, { level: 'warn' });
};

const resolveAllRules = async (
  configuration: ContentRulesConfiguration
): Promise<ResolvedContentRule[]> => {
  const rules: ContentRule[] = configuration.content?.rules ?? [];
  const plugins = await Promise.all(configuration.plugins ?? []);
  const pluginRules = plugins.flatMap((plugin) =>
    plugin.contentRule ? [{ plugin, rule: plugin.contentRule }] : []
  );

  const resolvedRules = await Promise.all([
    ...rules.map((rule, index) => resolveRule(rule, index, configuration)),
    ...pluginRules.map(({ plugin, rule }, index) =>
      resolveRule(rule, rules.length + index, configuration, plugin)
    ),
  ]);

  assertNoFormatConflict(resolvedRules);

  for (const rule of resolvedRules) {
    await reportDeprecatedPlugin(rule, configuration);
  }

  const fallbackRule = await resolveRule({ code: '**/*' }, -1, configuration);

  return [...resolvedRules, fallbackRule];
};

/**
 * Suffixes of the content declarations the resolved rules of a project
 * describe, the default one first: see `getDeclarationSuffixes`.
 */
export const getRulesSuffixes = (rules: ResolvedContentRule[]): string[] => {
  const cachedSuffixes = suffixesByResolvedRules.get(rules);

  if (cachedSuffixes) return cachedSuffixes;

  const suffixes = getDeclarationSuffixes(
    rules
      .filter(({ index, plugin }) => index !== -1 && !plugin)
      .map(({ rule }) => rule)
  );

  suffixesByResolvedRules.set(rules, suffixes);

  return suffixes;
};

const suffixesByResolvedRules = new WeakMap<ResolvedContentRule[], string[]>();

/** Resolved rules of each `content`, which a configuration change replaces. */
const resolvedRulesCache = new WeakMap<
  ContentRule[],
  Map<
    string,
    {
      plugins: IntlayerConfig['plugins'];
      rules: Promise<ResolvedContentRule[]>;
    }
  >
>();

/**
 * Resolves the content rules of a configuration: conventions of the formats
 * applied, globs compiled, paths checked. The fallback rule comes last.
 *
 * @throws When a rule is invalid, naming the rule.
 */
export const resolveContentRules = (
  configuration: ContentRulesConfiguration
): Promise<ResolvedContentRule[]> => {
  const { content, plugins, system, internationalization } = configuration;
  const rules = content?.rules;

  if (!rules) return resolveAllRules(configuration);

  const cacheKey = JSON.stringify([
    system.baseDir,
    internationalization.defaultLocale,
    internationalization.locales,
  ]);
  const cachedRules = resolvedRulesCache.get(rules) ?? new Map();
  const cachedEntry = cachedRules.get(cacheKey);

  if (cachedEntry && cachedEntry.plugins === plugins) return cachedEntry.rules;

  const resolvedRules = resolveAllRules(configuration);

  cachedRules.set(cacheKey, { plugins, rules: resolvedRules });
  resolvedRulesCache.set(rules, cachedRules);

  return resolvedRules;
};
