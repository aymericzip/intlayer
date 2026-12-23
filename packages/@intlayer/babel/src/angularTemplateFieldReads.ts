/**
 * Fields an Angular template reads through a dictionary signal held in a
 * component field (`content = useIntlayer('key')`).
 *
 * The template is split into its expressions (interpolations, bindings,
 * control-flow parameters, `@let`) and its static text. In an expression,
 * every mention of the signal must be a field read, `content().title`, or go
 * through an alias (`@if (content(); as content)`, `@let c = content();`);
 * anything else keeps the whole dictionary. Static text only gives up on a
 * call (`content(`), so a file name or a word in the copy is no read.
 */

/** Fields read, `'all'` for an iteration over every entry, `null` when unknown. */
export type TemplateFieldReads = Set<string> | 'all' | null;

/** Sources of a component template, as written in its decorator. */
export type ComponentTemplateSources = {
  /** `template` and the file of `templateUrl`. */
  templates: string[];
  /** Values of `[property]` / `(event)` keys of `host`. */
  hostExpressions: string[];
};

/** Expressions of a template and what remains once they are taken out. */
type TemplateRegions = {
  expressions: string[];
  /** `@if (…)` / `*ngIf="…"` parameters, which can declare an alias. */
  conditionParameters: string[];
  /** `@for (…)` / `*ngFor="…"` parameters. */
  loopParameters: string[];
  /** `@let name = …;` declarations: `[name, expression]`. */
  letDeclarations: [string, string][];
  staticSource: string;
};

const IDENTIFIER_SOURCE = '[A-Za-z_$][\\w$]*';

/** `@if (`, `@else if (`, `@for (`, `@switch (`, `@case (`, `@defer (`. */
const BLOCK_START_REGEX = /@(if|else\s+if|for|switch|case|defer)\s*\(/g;

/** `[property]`, `[(model)]`, `(event)`, `*directive`, `bind-` / `on-` forms. */
const BOUND_ATTRIBUTE_REGEX =
  /(?<=[\s<])(\[\(?[^\]\s=]+\)?\]|\([^)\s=]+\)|\*[\w.-]+|(?:bind|on|bindon)-[\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/** Any other attribute: a static string, but for its interpolations. */
const PLAIN_ATTRIBUTE_REGEX =
  /(?<=[\s<])[\w:.-]+\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

const INTERPOLATION_REGEX = /\{\{([\s\S]*?)\}\}/g;

/** Quoted strings of an expression: `'content().title'` is text, not a read. */
const STRING_LITERAL_REGEX = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;

const LET_DECLARATION_REGEX = new RegExp(
  `@let\\s+(${IDENTIFIER_SOURCE})\\s*=\\s*([^;]*);`,
  'g'
);

const HTML_COMMENT_REGEX = /<!--[\s\S]*?-->/g;

/** Escapes an identifier for use in a regular expression. */
const escapeIdentifier = (identifier: string): string =>
  identifier.replace(/[$]/g, '\\$&');

/** Index of the parenthesis closing the one at `openIndex`, quotes skipped. */
const findClosingParenthesis = (
  source: string,
  openIndex: number
): number | undefined => {
  let depth = 0;
  let quote: string | undefined;

  for (let index = openIndex; index < source.length; index++) {
    const character = source[index];

    if (quote) {
      if (character === quote && source[index - 1] !== '\\') quote = undefined;
    } else if (character === '"' || character === "'" || character === '`') {
      quote = character;
    } else if (character === '(') {
      depth++;
    } else if (character === ')') {
      depth--;
      if (depth === 0) return index;
    }
  }

  return undefined;
};

/** Blanks `[start, end)` so later passes do not read it twice. */
const blankRange = (source: string, start: number, end: number): string =>
  source.slice(0, start) + ' '.repeat(end - start) + source.slice(end);

/** Splits a template into its expressions and its static text. */
const splitTemplate = (template: string): TemplateRegions | null => {
  const regions: TemplateRegions = {
    expressions: [],
    conditionParameters: [],
    loopParameters: [],
    letDeclarations: [],
    staticSource: '',
  };
  let source = template.replace(HTML_COMMENT_REGEX, (comment) =>
    ' '.repeat(comment.length)
  );

  source = source.replace(
    BOUND_ATTRIBUTE_REGEX,
    (attribute, name: string, doubleQuoted?: string, singleQuoted?: string) => {
      const value = doubleQuoted ?? singleQuoted ?? '';

      if (name === '*ngIf') regions.conditionParameters.push(value);
      else if (name === '*ngFor') regions.loopParameters.push(value);
      else regions.expressions.push(value);

      return ' '.repeat(attribute.length);
    }
  );

  source = source.replace(
    PLAIN_ATTRIBUTE_REGEX,
    (attribute, doubleQuoted?: string, singleQuoted?: string) => {
      const value = doubleQuoted ?? singleQuoted ?? '';

      for (const interpolation of value.matchAll(INTERPOLATION_REGEX)) {
        regions.expressions.push(interpolation[1] ?? '');
      }

      return ' '.repeat(attribute.length);
    }
  );

  for (const blockStart of source.matchAll(BLOCK_START_REGEX)) {
    const openIndex = blockStart.index + blockStart[0].length - 1;
    const closeIndex = findClosingParenthesis(source, openIndex);
    if (closeIndex === undefined) return null;

    const parameters = source.slice(openIndex + 1, closeIndex);
    const blockName = blockStart[1] ?? '';

    if (blockName === 'for') regions.loopParameters.push(parameters);
    else if (blockName === 'if' || blockName.startsWith('else')) {
      regions.conditionParameters.push(parameters);
    } else regions.expressions.push(parameters);

    source = blankRange(source, openIndex, closeIndex + 1);
  }

  source = source.replace(INTERPOLATION_REGEX, (interpolation, expression) => {
    regions.expressions.push(expression);
    return ' '.repeat(interpolation.length);
  });

  source = source.replace(
    LET_DECLARATION_REGEX,
    (declaration, name: string, expression: string) => {
      regions.letDeclarations.push([name, expression]);
      return ' '.repeat(declaration.length);
    }
  );

  regions.staticSource = source;

  return regions;
};

/**
 * Records the reads of `expression` into `fieldNames`.
 *
 * @returns `false` when a mention of the signal or an alias is no field read.
 */
const collectExpressionReads = (
  expression: string,
  signalName: string,
  aliasNames: ReadonlySet<string>,
  fieldNames: Set<string>
): boolean => {
  const names = [signalName, ...aliasNames].map(escapeIdentifier);
  const mentionRegex = new RegExp(
    `(?<![\\w$.])(${names.join('|')})(?![\\w$])`,
    'g'
  );
  const signalReadRegex = new RegExp(
    `^\\s*\\(\\s*\\)\\s*!?\\s*\\??\\.\\s*(${IDENTIFIER_SOURCE})`
  );
  const aliasReadRegex = new RegExp(
    `^\\s*!?\\s*\\??\\.\\s*(${IDENTIFIER_SOURCE})`
  );

  const code = expression.replace(STRING_LITERAL_REGEX, (literal) =>
    ' '.repeat(literal.length)
  );

  for (const mention of code.matchAll(mentionRegex)) {
    const followingSource = code.slice(mention.index + mention[0].length);
    // An alias can share the signal name (`@if (product(); as product)`).
    const fieldRead =
      signalReadRegex.exec(followingSource) ??
      (aliasNames.has(mention[1] ?? '')
        ? aliasReadRegex.exec(followingSource)
        : null);

    if (!fieldRead?.[1]) return false;

    fieldNames.add(fieldRead[1]);
  }

  return true;
};

/** Whether `expression` is exactly the signal read, `content()`. */
const isSignalRead = (expression: string, signalName: string): boolean =>
  new RegExp(`^\\s*${escapeIdentifier(signalName)}\\s*\\(\\s*\\)\\s*$`).test(
    expression
  );

/** Angular permits an explicit receiver in both templates and host bindings. */
const stripThisReceiver = (source: string): string =>
  source.replace(/\bthis\s*\.\s*/g, '');

/**
 * Lists the top-level fields Angular templates read through the
 * `signalName()` signal.
 *
 * An `@for` / `*ngFor` over the signal itself reads every entry: the
 * dictionary is kept whole, as for a collection read as a list.
 *
 * @returns the field names, `'all'`, or `null` when a mention cannot be
 *   followed: a false match only keeps too much, never drops a read field.
 */
export const collectTemplateFieldReads = (
  { templates, hostExpressions }: ComponentTemplateSources,
  signalName: string
): TemplateFieldReads => {
  const fieldNames = new Set<string>();
  const aliasNames = new Set<string>();
  const expressions = hostExpressions.map(stripThisReceiver);
  const staticSources: string[] = [];
  let isReadAsList = false;

  for (const template of templates) {
    const regions = splitTemplate(stripThisReceiver(template));
    if (!regions) return null;

    expressions.push(...regions.expressions);
    staticSources.push(regions.staticSource);

    // `@if (content(); as alias)`, `*ngIf="content() as alias"`
    for (const parameters of regions.conditionParameters) {
      const [condition = '', ...options] = parameters.split(';');
      const inlineAlias = new RegExp(
        `^([\\s\\S]*?)\\s+as\\s+(${IDENTIFIER_SOURCE})\\s*$`
      ).exec(condition);
      const conditionExpression = inlineAlias?.[1] ?? condition;
      const aliasDeclarations = [
        ...(inlineAlias?.[2] ? [inlineAlias[2]] : []),
        ...options.flatMap((option) => {
          const alias = new RegExp(
            `^\\s*as\\s+(${IDENTIFIER_SOURCE})\\s*$`
          ).exec(option);
          if (alias?.[1]) return [alias[1]];
          // `@if (…; else block)` and other options are expressions.
          expressions.push(option);
          return [];
        }),
      ];

      if (
        aliasDeclarations.length > 0 &&
        isSignalRead(conditionExpression, signalName)
      ) {
        for (const alias of aliasDeclarations) aliasNames.add(alias);
      } else {
        expressions.push(conditionExpression);
      }
    }

    // `@for (entry of content(); track entry.id)`, `*ngFor="let entry of content()"`
    for (const parameters of regions.loopParameters) {
      const [loop = '', ...options] = parameters.split(';');
      const iterable = /^\s*(?:let\s+)?[\w$]+\s+of\s+([\s\S]*)$/.exec(
        loop
      )?.[1];

      if (iterable !== undefined && isSignalRead(iterable, signalName)) {
        isReadAsList = true;
      } else {
        expressions.push(iterable ?? loop);
      }

      expressions.push(
        ...options.map((option) => option.replace(/^\s*track\s+/, ''))
      );
    }

    // `@let alias = content();`
    for (const [name, expression] of regions.letDeclarations) {
      if (isSignalRead(expression, signalName)) aliasNames.add(name);
      else expressions.push(expression);
    }
  }

  for (const expression of expressions) {
    if (!collectExpressionReads(expression, signalName, aliasNames, fieldNames))
      return null;
  }

  // Static text: only a call can be a read the split did not see.
  const callRegex = new RegExp(
    `(?<![\\w$.\\-])${escapeIdentifier(signalName)}\\s*\\(`
  );
  if (staticSources.some((staticSource) => callRegex.test(staticSource))) {
    return null;
  }

  return isReadAsList ? 'all' : fieldNames;
};
