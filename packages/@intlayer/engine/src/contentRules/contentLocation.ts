import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';
import {
  assertPathInProject,
  DEFAULT_DECLARATION_SUFFIX,
  getDeclarationExtensions,
  getDeclarationSuffixes,
  normalizePath,
  type ProjectDirectories,
} from '@intlayer/config/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentPath } from '@intlayer/types/contentRule';
import type { Dictionary, DictionaryFormat } from '@intlayer/types/dictionary';
import { listCatalogFiles } from '../catalog/listCatalogFiles';
import {
  type Format,
  getExtensionFromFormat,
  getFormatFromExtension,
} from '../utils/getFormatFromExtension';
import { getComponentRule, getComponentVariables } from './componentRule';
import { type ContentPathValues, evaluateContentPath } from './contentPath';
import {
  type ContentFileMatch,
  findRuleForContentFile,
  isDeclarationMatch,
} from './findContentRule';
import {
  getPatternVariables,
  matchPathPattern,
  transposePath,
} from './pathPattern';
import {
  getDeclarationFormat,
  KEY_SOURCE_VARIABLES,
  type ResolvedContentPath,
  type ResolvedContentRule,
  resolveContentRules,
} from './resolveContentRules';

/** Marks the name of the module-scope dictionary of a component. */
const MODULE_SCOPE_KEY_EXPRESSION = /-module\d*$/;

/** Where the content of a component or of a dictionary is written. */
export type ContentLocation = {
  /** Absolute path. */
  filePath: string;
  /** Whether the file holds a single locale. */
  isPerLocale: boolean;
  /** Whether the file holds messages only, without metadata. */
  isCatalog: boolean;
  /** Syntax of the messages. */
  syntax: DictionaryFormat;
};

/**
 * Evaluates a path for one file.
 *
 * @param directory - Directory `./` starts from.
 */
const renderContentPath = async (
  path: ContentPath,
  values: ContentPathValues,
  directory: string,
  configuration: ProjectDirectories
): Promise<string> => {
  const { baseDir } = configuration.system;
  const evaluatedPath = await evaluateContentPath(path, values);

  if (/[*{}]/.test(evaluatedPath)) {
    throw new Error(
      `\`${evaluatedPath}\` designates several files: a path to write to cannot hold a glob or an unknown variable.`
    );
  }

  // Checked as is: a key coming from the CMS must not climb out of the project
  const isInsideProject =
    isAbsolute(evaluatedPath) &&
    normalizePath(evaluatedPath).startsWith(`${normalizePath(baseDir)}/`);

  const filePath = isInsideProject
    ? resolve(evaluatedPath)
    : /^\.\.?\//.test(evaluatedPath)
      ? resolve(directory, evaluatedPath)
      : resolve(baseDir, evaluatedPath.replace(/^\/+/, ''));

  // The code of a rule may live outside of the project: a design system
  assertPathInProject(filePath, configuration);

  return filePath;
};

/** Name of a content file, without its extension nor its locale. */
const getContentFileName = (
  filePath: string,
  declarationExtension: string | undefined,
  locales: string[]
): string => {
  const fileName = basename(filePath);
  const extension = declarationExtension ?? extname(fileName);
  const name = fileName.slice(0, -extension.length || undefined);
  const locale = locales.find((candidate) => name.endsWith(`.${candidate}`));

  return locale ? name.slice(0, -(locale.length + 1)) : name;
};

/** Variables of a path, from an existing content file. */
const getContentFileValues = (
  filePath: string,
  key: string,
  match: ContentFileMatch | undefined,
  configuration: IntlayerConfig
): ContentPathValues => {
  const { baseDir } = configuration.system;
  const { locales } = configuration.internationalization;
  const { rules } = configuration.content;
  const declarationExtension = getDeclarationExtensions(rules).find(
    (fileExtension) => filePath.endsWith(fileExtension)
  );
  const name = getContentFileName(filePath, declarationExtension, locales);
  const extension =
    declarationExtension ??
    `${getDeclarationSuffixes(rules)[0]}.${getDeclarationFormat(baseDir)}`;
  const { locale: _locale, ...captures } =
    (match && matchPathPattern(match.relativePath, match.pattern)) ?? {};

  return {
    componentName: name,
    componentFileName: name,
    fileName: name.charAt(0).toLowerCase() + name.slice(1),
    componentDirPath: normalizePath(relative(baseDir, dirname(filePath))),
    componentExtension: extname(filePath),
    componentFormat: getFormatFromExtension(extname(filePath)),
    extension,
    format: extension.split('.').at(-1),
    // Names the path of the rule was built with
    ...captures,
    key,
  };
};

/**
 * Names of the module-scope dictionary, whose file must not be the one of the
 * component it is paired with.
 */
const getModuleScopeValues = (
  values: ContentPathValues,
  isCatalog: boolean
): ContentPathValues => {
  // The key of a catalog is read back from the name of the file
  const suffix = isCatalog ? 'Module' : '.module';

  return {
    ...values,
    componentName: `${values.componentName}${suffix}`,
    componentFileName: `${values.componentFileName}${suffix}`,
    fileName: `${values.fileName}${suffix}`,
  };
};

/**
 * Value of `{{key}}` in the path of files holding several dictionaries: it
 * names the file there, not the dictionary. `undefined` without `{{key}}`.
 */
const getSharedFileKey = async (
  rule: ResolvedContentRule,
  contentPath: ResolvedContentPath,
  configuration: IntlayerConfig
): Promise<string | undefined> => {
  const hasFileKey = contentPath.patterns.some(({ source }) =>
    getPatternVariables(source).includes('key')
  );

  if (!hasFileKey) return undefined;

  const { defaultLocale } = configuration.internationalization;
  const files = (await listCatalogFiles(configuration)).filter(
    (file) => file.contentPath === contentPath && file.locale === defaultLocale
  );
  const keys = new Set(
    files.flatMap(({ relativePath, pattern }) => {
      const key = matchPathPattern(relativePath, pattern)?.key;

      return key === undefined ? [] : [key];
    })
  );

  if (keys.size === 1) return [...keys][0]!;
  if (keys.size === 0 && rule.defaultKey) return rule.defaultKey;

  throw new Error(
    `${rule.label} matches several files (${[...keys].join(', ')}): name one in \`content\` to write new dictionaries.`
  );
};

/** @throws When the rule cannot hold one more dictionary. */
const assertCanHoldDictionary = (
  rule: ResolvedContentRule,
  key: string
): void => {
  const { content, fixedKey, label } = rule;

  if (rule.adapter || !content) {
    throw new Error(
      `${label} has an adapter as \`content\`: set the path extracted content is written to.`
    );
  }

  if (rule.isReadOnly) {
    throw new Error(`${label} is \`readOnly\`: no content can be extracted.`);
  }

  if (content.kind !== 'catalog') return;

  if (fixedKey !== undefined && fixedKey !== key) {
    throw new Error(
      `${label} groups its content in the dictionary \`${fixedKey}\`, which cannot receive \`${key}\`. Remove its \`key\` to get one dictionary per component.`
    );
  }

  if (fixedKey !== undefined || content.splitKeys !== false) return;

  const namesDictionary =
    rule.rule.format !== 'lingui' &&
    content.patterns.every(({ source }) => {
      const variables = getPatternVariables(source);

      return KEY_SOURCE_VARIABLES.some((name) => variables.includes(name));
    });

  if (!namesDictionary) {
    throw new Error(
      `${label} holds a single dictionary per file, which cannot receive \`${key}\`. ${
        rule.rule.format === 'lingui'
          ? "Set `splitKeys: 'key-prefix'`"
          : 'Set `splitKeys: true`, or add `{{key}}` to its `content`'
      }, to get one dictionary per component.`
    );
  }
};

/**
 * Where the content extracted from a component is written, in the default
 * locale unless another one is given.
 *
 * @param componentPath - Absolute path of the component.
 * @param key - Key of its dictionary.
 * @throws When its rule cannot receive the dictionary, with the way to fix it.
 */
export const getComponentContentLocation = async (
  {
    componentPath,
    componentName,
    key,
    locale,
    format,
  }: {
    componentPath: string;
    componentName?: string;
    key: string;
    locale?: Locale;
    /** Format of a new content declaration, when its path leaves it open. */
    format?: Format;
  },
  configuration: IntlayerConfig
): Promise<ContentLocation> => {
  const { baseDir } = configuration.system;
  const { defaultLocale } = configuration.internationalization;
  const { index } = getComponentRule(componentPath, configuration);
  const rules = await resolveContentRules(configuration);
  const rule = rules.find((candidate) => candidate.index === index)!;

  assertCanHoldDictionary(rule, key);

  const content = rule.content!;
  const isCatalog = content.kind === 'catalog';
  const fileExtension = format
    ? getExtensionFromFormat(format)
    : `.${getDeclarationFormat(baseDir)}`;
  const values: ContentPathValues = {
    ...getComponentVariables(componentPath, componentName, baseDir),
    key:
      isCatalog && content.splitKeys !== false
        ? await getSharedFileKey(rule, content, configuration)
        : key,
    locale: locale ?? defaultLocale,
    extension: `${getDeclarationSuffixes(configuration.content.rules)[0]}${fileExtension}`,
    format: fileExtension.slice(1),
  };
  const render = (pathValues: ContentPathValues) =>
    renderContentPath(
      content.path,
      pathValues,
      dirname(componentPath),
      configuration
    );

  const location = {
    isPerLocale: content.isPerLocale,
    isCatalog,
    syntax: content.syntax,
  };
  const filePath = await render(values);

  const isModuleScope = MODULE_SCOPE_KEY_EXPRESSION.test(key);

  // One file for all the dictionaries, or a name that already tells them apart
  if (!isModuleScope || content.splitKeys !== false) {
    return { ...location, filePath };
  }

  const componentFilePath = await render({
    ...values,
    key: key.replace(MODULE_SCOPE_KEY_EXPRESSION, ''),
  });

  return {
    ...location,
    filePath:
      componentFilePath === filePath
        ? await render(getModuleScopeValues(values, isCatalog))
        : filePath,
  };
};

/** File receiving the translations of a dictionary in some locales. */
export type TranslationFile = {
  /** Absolute path. */
  filePath: string;
  locales: Locale[];
  /** Whether the file holds a single locale. */
  isPerLocale: boolean;
};

/** Path of the same file in another locale, when they have one each. */
export const getSiblingFilePath = (
  { contentPath, pattern, relativePath }: ContentFileMatch,
  locale: string
): string | undefined => {
  const { patterns } = contentPath;
  // The patterns of each locale come in the same order
  const patternIndex = patterns
    .filter((candidate) => candidate.locale === pattern.locale)
    .findIndex(({ source }) => source === pattern.source);
  const localePattern = patterns.filter(
    (candidate) => candidate.locale === locale
  )[patternIndex];

  return (
    localePattern &&
    transposePath(relativePath, pattern.source, localePattern.source)
  );
};

/**
 * Files receiving the translations of a dictionary, by order of preference:
 * the `fill` of its declaration, the `fill` of its rule, its `content` when it
 * depends on the locale, the same file otherwise (a file next to it when it
 * declares a `locale`).
 *
 * @param dictionary - Source dictionary, its `fill` as declared.
 * @param locales - Locales to write, without the source one.
 * @throws When the source file cannot hold another locale.
 */
export const getTranslationFiles = async (
  dictionary: Pick<Dictionary, 'key' | 'filePath' | 'fill' | 'locale'>,
  locales: Locale[],
  configuration: IntlayerConfig
): Promise<TranslationFile[]> => {
  const { baseDir } = configuration.system;

  if (!dictionary.filePath) return [];

  const { fill, key } = dictionary;
  const sourceFilePath = resolve(baseDir, normalizePath(dictionary.filePath));
  const rules = await resolveContentRules(configuration);
  const match = findRuleForContentFile(sourceFilePath, rules, baseDir);
  const values = getContentFileValues(
    sourceFilePath,
    key,
    match,
    configuration
  );

  const getLocaleFile = async (
    locale: Locale
  ): Promise<TranslationFile | undefined> => {
    const isDeclaredByLocale = typeof fill === 'object' && fill !== null;
    const declaredFill = isDeclaredByLocale
      ? // A locale the declaration leaves out is not filled
        (fill[locale as keyof typeof fill] ?? false)
      : fill;

    const renderFill = async (
      path: ContentPath,
      isPerLocale: boolean,
      fileKey = key
    ): Promise<TranslationFile> => ({
      filePath: await renderContentPath(
        path,
        { ...values, key: fileKey, locale },
        dirname(sourceFilePath),
        configuration
      ),
      locales: [locale],
      isPerLocale,
    });

    if (declaredFill === false) return undefined;

    if (declaredFill !== undefined && declaredFill !== true) {
      const path = declaredFill as ContentPath;
      const isPerLocale =
        isDeclaredByLocale ||
        (await evaluateContentPath(path, { ...values, locale: 'locale-a' })) !==
          (await evaluateContentPath(path, { ...values, locale: 'locale-b' }));

      return await renderFill(path, isPerLocale);
    }

    const ruleFill = match?.rule.fill[locale];

    if (ruleFill === false) return undefined;

    if (ruleFill) {
      const isShared =
        ruleFill.kind === 'catalog' && ruleFill.splitKeys !== false;

      return await renderFill(
        ruleFill.path,
        ruleFill.isPerLocale,
        isShared
          ? await getSharedFileKey(match.rule, ruleFill, configuration)
          : key
      );
    }

    if (match?.rule.isReadOnly) {
      throw new Error(
        `${match.relativePath} is read-only: set the \`fill\` of ${match.rule.label} to translate \`${key}\`.`
      );
    }

    if (match?.contentPath.isPerLocale) {
      const siblingPath = getSiblingFilePath(match, locale);

      if (!siblingPath) return undefined;

      return {
        filePath: resolve(baseDir, siblingPath),
        locales: [locale],
        isPerLocale: true,
      };
    }

    if (!isDeclarationMatch(sourceFilePath, match, rules)) {
      throw new Error(
        `${normalizePath(relative(baseDir, sourceFilePath))} holds a single locale: set the \`fill\` of its content rule to translate \`${key}\`.`
      );
    }

    // A declaration of a single locale has one sibling for each other one
    if (dictionary.locale) {
      const suffix =
        getDeclarationSuffixes(configuration.content.rules).find(
          (declarationSuffix) =>
            values.extension?.startsWith(`${declarationSuffix}.`)
        ) ?? DEFAULT_DECLARATION_SUFFIX;

      return {
        filePath: join(
          dirname(sourceFilePath),
          `${values.componentFileName}.${locale}${suffix}.json`
        ),
        locales: [locale],
        isPerLocale: true,
      };
    }

    return { filePath: sourceFilePath, locales: [locale], isPerLocale: false };
  };

  const filesByPath = new Map<string, TranslationFile>();

  for (const locale of locales) {
    const file = await getLocaleFile(locale);

    if (!file) continue;

    const existingFile = filesByPath.get(file.filePath);

    if (existingFile) {
      existingFile.locales.push(locale);
      // Several locales share the path: the file is multilingual
      existingFile.isPerLocale = false;
    } else {
      filesByPath.set(file.filePath, file);
    }
  }

  return [...filesByPath.values()];
};

/**
 * File of a dictionary that no component nor file declares, such as one
 * created in the CMS: the one of the first writable rule without `code` that
 * holds message files.
 *
 * @returns `undefined` when no rule can hold it.
 */
export const getNewDictionaryFile = async (
  key: string,
  locale: Dictionary['locale'],
  configuration: IntlayerConfig
): Promise<string | undefined> => {
  // The key may come from the CMS: it must stay in the directory of the rule
  if (key.split(/[/\\]/).includes('..')) {
    throw new Error(`\`${key}\` is not a valid dictionary key.`);
  }

  const { baseDir } = configuration.system;
  const { defaultLocale } = configuration.internationalization;
  const rules = await resolveContentRules(configuration);

  for (const rule of rules) {
    const { content } = rule;

    if (rule.index === -1 || rule.code || content?.kind !== 'catalog') continue;

    try {
      assertCanHoldDictionary(rule, key);

      return await renderContentPath(
        content.path,
        {
          key:
            content.splitKeys === false
              ? key
              : await getSharedFileKey(rule, content, configuration),
          locale: locale ?? defaultLocale,
        },
        baseDir,
        configuration
      );
    } catch {
      // This rule cannot hold it: try the next one
    }
  }

  return undefined;
};
