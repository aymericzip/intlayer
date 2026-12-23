import { basename, dirname, extname, relative } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import {
  getPathDeclarationSuffix,
  getProjectExclude,
  normalizePath,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  ContentRule,
  DictionaryKeyPattern,
  DictionaryKeyVariables,
} from '@intlayer/types/contentRule';
import { getFormatFromExtension } from '../utils/getFormatFromExtension';
import { getContentFormatConvention } from './contentFormats';
import { PLACEHOLDER_VALUES, renderPathTemplate } from './contentPath';
import { findRulesForComponent, hasAmbiguousMatch } from './findContentRule';
import { type ResolvedContentRule, resolveCode } from './resolveContentRules';

/** Rule of a component, read without waiting for the paths to be resolved. */
export type ComponentRule = Pick<
  ResolvedContentRule,
  'index' | 'code' | 'exclude'
> & {
  rule: ContentRule;
};

const FALLBACK_RULE: ComponentRule = {
  index: -1,
  rule: {},
  exclude: EXCLUDED_PATHS,
};

type CompiledCodeRules = {
  /** Rules with a `code`, then the fallback one. */
  rules: ComponentRule[];
  /** Rule of each component, `undefined` when it is left out. */
  ruleByComponent: Map<string, ComponentRule | undefined>;
};

const compiledCodeRules = new WeakMap<
  ContentRule[],
  Map<string, CompiledCodeRules>
>();

const getCompiledCodeRules = ({
  content,
  system,
}: Pick<IntlayerConfig, 'content' | 'system'>): CompiledCodeRules => {
  const { rules } = content;
  const rulesByBaseDir = compiledCodeRules.get(rules) ?? new Map();
  const cachedRules = rulesByBaseDir.get(system.baseDir);

  if (cachedRules) return cachedRules;

  const compiledRules: CompiledCodeRules = {
    rules: [
      ...rules.flatMap((rule, index) =>
        rule.code === undefined
          ? []
          : [
              {
                index,
                rule,
                code: resolveCode(rule.code, system.baseDir),
                exclude: rule.exclude ?? EXCLUDED_PATHS,
              },
            ]
      ),
      // The rest of the project
      {
        ...FALLBACK_RULE,
        code: resolveCode('**/*', system.baseDir),
        exclude: content.exclude ?? getProjectExclude(rules),
      },
    ],
    ruleByComponent: new Map(),
  };

  rulesByBaseDir.set(system.baseDir, compiledRules);
  compiledCodeRules.set(rules, rulesByBaseDir);

  return compiledRules;
};

/**
 * Rule of a component, `undefined` when the most precise rule matching it
 * leaves it out with its `exclude`: a broader rule does not take it back.
 */
const findComponentRule = (
  componentPath: string,
  configuration: IntlayerConfig
): ComponentRule | undefined => {
  // A partial configuration
  if (!configuration.content?.rules) return FALLBACK_RULE;

  const { rules, ruleByComponent } = getCompiledCodeRules(configuration);

  if (ruleByComponent.has(componentPath)) {
    return ruleByComponent.get(componentPath);
  }

  const { baseDir } = configuration.system;
  const matches = findRulesForComponent(componentPath, rules, baseDir);
  const componentRule = matches[0]?.rule;

  if (hasAmbiguousMatch(matches)) {
    getAppLogger(configuration)(
      `content[${matches[0]!.rule.index}] and content[${matches[1]!.rule.index}] are equally precise for ${colorizePath(relative(baseDir, componentPath))}: the last one applies.`,
      { level: 'warn' }
    );
  }

  ruleByComponent.set(componentPath, componentRule);

  return componentRule;
};

/**
 * Rule receiving the content extracted from a component. Synchronous, for the
 * compilers that cannot wait.
 *
 * Equally precise rules are reported: the last one applies.
 */
export const getComponentRule = (
  componentPath: string,
  configuration: IntlayerConfig
): ComponentRule =>
  findComponentRule(componentPath, configuration) ?? FALLBACK_RULE;

/**
 * Whether a component is left out of the extraction: by the `exclude` of the
 * most precise rule whose `code` matches it, or by the one of the rest of the
 * project.
 *
 * @example
 * // content: [{ code: 'src/**', exclude: ['src/legacy'] }]
 * isComponentExcluded('/app/src/legacy/Hero.tsx', configuration); // true
 */
export const isComponentExcluded = (
  componentPath: string,
  configuration: IntlayerConfig
): boolean => findComponentRule(componentPath, configuration) === undefined;

/**
 * Text of a function of a rule: what it returns with placeholders. Its source
 * when it needs real values (`DIRECTORIES[locale]`), or is asynchronous.
 */
const describeRuleFunction = (
  ruleFunction: (variables: typeof PLACEHOLDER_VALUES) => unknown
): string => {
  try {
    const value = ruleFunction(PLACEHOLDER_VALUES);

    return typeof value === 'string' ? value : String(ruleFunction);
  } catch {
    return String(ruleFunction);
  }
};

/**
 * Whether the content of a rule goes to message files, which hold no
 * metadata. Read from the path with placeholders, or from the format.
 */
export const isCatalogRule = ({
  rule: { content, format },
}: ComponentRule): boolean => {
  if (typeof content === 'object') return true;
  if (content === undefined) {
    return getContentFormatConvention(format).defaultContent !== undefined;
  }

  const template =
    typeof content === 'function' ? describeRuleFunction(content) : content;

  if (getPathDeclarationSuffix(content)) return false;

  return !/\.content\.|\{\{extension\}\}|\bextension\b/.test(template);
};

/**
 * Text that changes with what the rule of a component does to its extraction.
 * Functions are evaluated with placeholders.
 */
export const getComponentRuleFingerprint = ({
  rule: { code: _code, ...rule },
}: ComponentRule): string =>
  JSON.stringify(rule, (_name, value) =>
    typeof value === 'function' ? describeRuleFunction(value) : value
  );

/** Applies the `key` of a rule to the default key. */
export const applyKeyPattern = (
  pattern: DictionaryKeyPattern | undefined,
  variables: Partial<DictionaryKeyVariables> & { key: string }
): string => {
  if (pattern === undefined) return variables.key;

  return typeof pattern === 'function'
    ? pattern({ ...PLACEHOLDER_VALUES, ...variables })
    : renderPathTemplate(pattern, variables);
};

/** Variables describing a component file. */
export const getComponentVariables = (
  componentPath: string,
  componentName: string | undefined,
  baseDir: string
): Omit<DictionaryKeyVariables, 'key'> => {
  const componentExtension = extname(componentPath);
  const componentFileName = basename(componentPath, componentExtension);

  return {
    componentName: componentName ?? componentFileName,
    componentFileName,
    fileName:
      componentFileName.charAt(0).toLowerCase() + componentFileName.slice(1),
    componentDirPath: normalizePath(relative(baseDir, dirname(componentPath))),
    componentExtension,
    componentFormat: getFormatFromExtension(componentExtension),
  };
};

/**
 * Key of the dictionary extracted from a component, with the `key` of its
 * rule applied.
 *
 * @param defaultKey - Key named after the component.
 */
export const getComponentDictionaryKey = (
  defaultKey: string,
  componentPath: string,
  componentName: string | undefined,
  configuration: IntlayerConfig
): string => {
  const { rule } = getComponentRule(componentPath, configuration);

  return applyKeyPattern(rule.key, {
    ...getComponentVariables(
      componentPath,
      componentName,
      configuration.system.baseDir
    ),
    key: defaultKey,
  });
};
