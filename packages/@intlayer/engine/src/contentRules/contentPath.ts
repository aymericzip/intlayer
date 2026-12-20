import type { ContentPath } from '@intlayer/types/contentRule';
import { getPatternVariables } from './pathPattern';

/** Variables of a `content` or `fill` path. */
export const CONTENT_PATH_VARIABLES = [
  'componentName',
  'fileName',
  'key',
  'componentDirPath',
  'componentFileName',
  'componentExtension',
  'componentFormat',
  'locale',
  'extension',
  'format',
] as const;

export type ContentPathVariableName = (typeof CONTENT_PATH_VARIABLES)[number];

/** Value of each variable, those that are unknown in the context omitted. */
export type ContentPathValues = Partial<
  Record<ContentPathVariableName, string>
>;

/** Names i18next gives to the variables in its own `loadPath`. */
const I18NEXT_VARIABLE_ALIASES: Record<string, ContentPathVariableName> = {
  lng: 'locale',
  ns: 'key',
};

const VARIABLE_EXPRESSION = /\{\{\s*(\w+)\s*\}\}/g;

const isContentPathVariable = (name: string): name is ContentPathVariableName =>
  CONTENT_PATH_VARIABLES.some((variable) => variable === name);

/**
 * Replaces the `{{variable}}` placeholders of a template.
 *
 * @throws When a variable does not exist, or has no value in this context.
 */
export const renderPathTemplate = (
  template: string,
  values: ContentPathValues
): string =>
  template.replace(VARIABLE_EXPRESSION, (_placeholder, name: string) => {
    const variable = isContentPathVariable(name)
      ? name
      : I18NEXT_VARIABLE_ALIASES[name];

    if (!variable) {
      throw new Error(
        `Unknown variable \`{{${name}}}\` in \`${template}\`. Available variables: ${CONTENT_PATH_VARIABLES.join(', ')}.`
      );
    }

    const value = values[variable];

    if (value === undefined) {
      throw new Error(
        `The variable \`{{${name}}}\` of \`${template}\` is unknown here.`
      );
    }

    return value;
  });

/** Each variable valued with its own placeholder (`key` → `{{key}}`). */
export const PLACEHOLDER_VALUES: Required<ContentPathValues> =
  Object.fromEntries(
    CONTENT_PATH_VARIABLES.map((name) => [name, `{{${name}}}`])
  ) as Required<ContentPathValues>;

/**
 * Evaluates a path, be it a function or a template.
 *
 * @param path - `content` or `fill` of a rule.
 * @param values - Value of each variable.
 */
export const evaluateContentPath = async (
  path: ContentPath,
  values: ContentPathValues
): Promise<string> =>
  typeof path === 'function'
    ? await path({ ...PLACEHOLDER_VALUES, ...values })
    : renderPathTemplate(path, values);

/**
 * Template of a path for one locale, the other variables kept as
 * placeholders. The locale is a real one, so a function may map it
 * (`({ locale }) => `/${DIRECTORIES[locale]}.json``).
 */
export const getPathTemplate = async (
  path: ContentPath,
  locale: string
): Promise<string> => {
  const template = await evaluateContentPath(path, {
    ...PLACEHOLDER_VALUES,
    locale,
  });

  if (typeof template !== 'string' || !template) {
    throw new Error(
      `The path function returned \`${String(template)}\` instead of a path.`
    );
  }

  // Throws on a placeholder the function altered (`key.toUpperCase()`)
  return renderPathTemplate(template, PLACEHOLDER_VALUES);
};

/**
 * Checks that a path only interpolates its variables, so their value can be
 * read back from a file path.
 *
 * @throws When the function transforms a variable.
 */
export const assertReversiblePath = async (
  path: ContentPath,
  locale: string
): Promise<void> => {
  if (typeof path !== 'function') return;

  const template = await getPathTemplate(path, locale);
  const probeValues: ContentPathValues = {
    ...Object.fromEntries(
      getPatternVariables(template).map((name) => [name, 'Probe-Value_1'])
    ),
    locale,
  };
  const evaluatedPath = await evaluateContentPath(path, {
    ...PLACEHOLDER_VALUES,
    ...probeValues,
  });
  const expectedPath = renderPathTemplate(template, probeValues);

  if (evaluatedPath !== expectedPath) {
    throw new Error(
      `The path function must only interpolate its variables, to read the key back from the path: it returned \`${evaluatedPath}\` where \`${expectedPath}\` was expected.`
    );
  }
};
