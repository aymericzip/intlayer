/** A path (`user.name`, `list[0]`), optionally called (`user.getName(id)`). */
const EXPRESSION_PATH_REGEX =
  /^[\p{L}_$][\p{L}\p{N}_$]*(?:(?:\?\.|\.)[\p{L}_$][\p{L}\p{N}_$]*|\[[^[\]]*\])*!?(?:\([^]*\))?$/u;

/** Last property or variable name of a path, its call arguments removed. */
const LAST_NAME_REGEX = /([\p{L}_$][\p{L}\p{N}_$]*)(?:\[[^[\]]*\])*!?$/u;

/** Expressions that may give another value when evaluated again. */
const IMPURE_EXPRESSION_REGEX = /[(`]|\+\+|--|\bnew\b|\bawait\b/;

/**
 * Readable insertion variable name of an expression's source code: `count` →
 * `count`, `user.name` → `name`, `formatDate(at)` → `formatDate`, otherwise
 * `value`. Always a valid object key.
 */
export const getExpressionVariableName = (expressionCode: string): string => {
  if (!EXPRESSION_PATH_REGEX.test(expressionCode)) return 'value';

  const path = expressionCode.replace(/\([^]*$/, '');

  return LAST_NAME_REGEX.exec(path)?.[1] ?? 'value';
};

/**
 * Names the variables of one insertion, each unique within the text
 * (`{a.name} … {b.name}` → `name`, `name2`). A repeated expression shares one
 * variable, unless evaluating it again could give another value.
 *
 * @returns The function naming each expression, in source order.
 */
export const createInsertionVariableNamer = (): ((
  expressionCode: string
) => string) => {
  const nameByExpression = new Map<string, string>();
  const usedNames = new Set<string>();

  return (expressionCode) => {
    const existingName = nameByExpression.get(expressionCode);

    if (existingName && !IMPURE_EXPRESSION_REGEX.test(expressionCode))
      return existingName;

    const baseName = getExpressionVariableName(expressionCode);
    let name = baseName;

    for (let index = 2; usedNames.has(name); index++) {
      name = `${baseName}${index}`;
    }

    nameByExpression.set(expressionCode, name);
    usedNames.add(name);

    return name;
  };
};
