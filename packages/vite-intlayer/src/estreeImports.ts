/** The ESTree node shape the walk reads. */
export type EstreeNode = {
  type: string;
  start: number;
  end: number;
  [field: string]: unknown;
};

/** Whether a value is an ESTree node. */
export const isEstreeNode = (value: unknown): value is EstreeNode =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as EstreeNode).type === 'string';

/** Collects every `import()` expression of a program, in source order. */
export const collectImportExpressions = (program: unknown): EstreeNode[] => {
  const importExpressions: EstreeNode[] = [];

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const element of value) visit(element);
      return;
    }
    if (!isEstreeNode(value)) return;

    if (value.type === 'ImportExpression') importExpressions.push(value);

    for (const [field, child] of Object.entries(value)) {
      if (field !== 'type' && typeof child === 'object') visit(child);
    }
  };

  visit(program);

  return importExpressions.sort((first, second) => first.start - second.start);
};

/** The specifier of an `import()`, when it is a static string. */
export const getStaticImportSpecifier = (
  importExpression: EstreeNode
): string | undefined => {
  const source = importExpression.source;
  if (!isEstreeNode(source)) return undefined;

  if (source.type === 'Literal' && typeof source.value === 'string') {
    return source.value;
  }

  const quasis = source.quasis;
  if (
    source.type === 'TemplateLiteral' &&
    Array.isArray(source.expressions) &&
    source.expressions.length === 0 &&
    Array.isArray(quasis) &&
    isEstreeNode(quasis[0])
  ) {
    const cooked = (quasis[0].value as { cooked?: unknown } | undefined)
      ?.cooked;
    return typeof cooked === 'string' ? cooked : undefined;
  }

  return undefined;
};
