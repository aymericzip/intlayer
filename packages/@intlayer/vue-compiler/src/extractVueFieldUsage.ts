/**
 * Extracts intlayer dictionary field usage from a Vue SFC for a set of
 * plain variable bindings (i.e. `const content = useIntlayer('key')`).
 *
 * Recognised reads, on the variable or on its legacy `.value` accessor:
 * `content.title`, `content?.title`, `content['title']`.
 *
 * Any other use of the variable in the template (`:content="content"`,
 * `v-bind="content"`, `content[key]`…) or of `.value` in a script
 * (`const { title } = content.value`) may read every field: the dictionary is
 * left out of the result. Babel already follows the other script reads.
 */

import vueSfc from '@vue/compiler-sfc';

/** Escapes special regex characters in a string used as a regex literal. */
const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Input descriptor for a single plain variable binding. */
export type PlainVariableInfo = {
  /** The local variable name in the script (`content` in `const content = useIntlayer(…)`). */
  variableName: string;
  /** The intlayer dictionary key passed to `useIntlayer`. */
  dictionaryKey: string;
};

/** Part of a `@vue/compiler-dom` template node the expressions are read from. */
type TemplateNode = {
  tag?: string;
  content?: string | TemplateExpression;
  children?: TemplateNode[];
  props?: TemplateProp[];
};

type TemplateExpression = { content: string; isStatic?: boolean };

/** Directive (`:title="…"`), or static attribute when it has no `modifiers`. */
type TemplateProp = {
  name: string;
  exp?: TemplateExpression;
  arg?: TemplateExpression;
  modifiers?: unknown[];
};

/** Directives testing their expression: `v-if="content"` reads no field. */
const TEST_DIRECTIVE_NAMES: ReadonlySet<string> = new Set([
  'if',
  'else-if',
  'show',
]);

/** Quoted strings holding no interpolation, whose text is no variable read. */
const STRING_LITERAL_REGEX = /(['"])(?:(?!\1|\$\{)[^\\\n]|\\.)*\1/g;

/** `.title`, `?.title`, `!.title`, `['title']` or `?.['title']`. */
const MEMBER_READ_REGEX =
  /^\s*!?\s*(?:(?:\?\.|\.)\s*([\w$]+)|(?:\?\.\s*)?\[\s*(['"`])([^'"`$]+)\2\s*\])/;

/** `content && …`, `content ? … : …`: only tested, no field is read. */
const TEST_ONLY_REGEX = /^\s*(?:&&|\?(?![.?]))/;

/** Root template held by another file. */
const EXTERNAL_TEMPLATE_REGEX = /^<template\b[^>]*\ssrc\s*=/m;

/** Accessor of the legacy ref: `content.value.title`. */
const REF_ACCESSOR_NAME = 'value';

const camelizeName = (name: string): string =>
  name.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());

/** Lists the expressions of a parsed template. */
const collectTemplateExpressions = (
  node: TemplateNode,
  expressions: string[]
): void => {
  // `<content.title />`
  if (node.tag?.includes('.')) expressions.push(node.tag);

  // Interpolation: `{{ content.title }}`
  if (typeof node.content === 'object') expressions.push(node.content.content);

  for (const { name, exp, arg, modifiers } of node.props ?? []) {
    if (!modifiers) continue;

    // `:[content.name]="…"`
    if (arg && !arg.isStatic) expressions.push(arg.content);

    if (exp) {
      expressions.push(
        TEST_DIRECTIVE_NAMES.has(name) ? `!(${exp.content})` : exp.content
      );
    } else if (name === 'bind' && arg?.isStatic) {
      // Same-name shorthand: `:content` is `:content="content"`
      expressions.push(camelizeName(arg.content));
    }
  }

  for (const child of node.children ?? []) {
    collectTemplateExpressions(child, expressions);
  }
};

/** Regions of an SFC the reads of a binding are looked for in. */
type VueSources = {
  scriptSource: string;
  /**
   * Expressions of the template. A Pug template is one raw expression,
   * whose quotes may delimit an attribute.
   */
  templateExpressions: string[];
  isTemplateParsed: boolean;
};

/**
 * Splits a Vue SFC into its scripts and its template expressions.
 *
 * Falls back to a greedy regex, robust against nested `<template>` tags, when
 * the file cannot be parsed.
 */
const readVueSources = (code: string): VueSources => {
  try {
    const { descriptor } = vueSfc.parse(code);
    const { template, script, scriptSetup } = descriptor;
    const scriptSource = [script?.content, scriptSetup?.content]
      .filter(Boolean)
      .join('\n');

    // Pug: the AST holds the whole template as one text
    const isHtmlTemplate = !template?.lang || template.lang === 'html';

    if (!template?.ast || !isHtmlTemplate) {
      return {
        scriptSource,
        templateExpressions: [template?.content ?? ''],
        isTemplateParsed: false,
      };
    }

    const templateExpressions: string[] = [];
    collectTemplateExpressions(
      template.ast as unknown as TemplateNode,
      templateExpressions
    );

    return { scriptSource, templateExpressions, isTemplateParsed: true };
  } catch {
    const templateSource =
      /<template(?:[^>]*)>([\s\S]*)<\/template>/i.exec(code)?.[1] ?? '';

    return {
      scriptSource: code.replace(/<template[\s\S]*<\/template>/gi, ''),
      templateExpressions: [templateSource],
      isTemplateParsed: false,
    };
  }
};

/** A mention of the binding, with the source around it. */
type BindingMention = { precedingSource: string; followingSource: string };

/** Lists the mentions of `variableName` in a source. */
const findMentions = (
  source: string,
  variableName: string,
  hasStringLiterals: boolean
): BindingMention[] => {
  const code = hasStringLiterals
    ? source.replace(STRING_LITERAL_REGEX, (literal) =>
        ' '.repeat(literal.length)
      )
    : source;
  // `...content` is a read, `other.content` is not
  const mentionPattern = new RegExp(
    `(?<![\\w$-]|(?<!\\.\\.)\\.)${escapeRegExp(variableName)}(?![\\w$-])`,
    'g'
  );

  return [...code.matchAll(mentionPattern)].map(({ index }) => ({
    precedingSource: code.slice(0, index),
    // From the source, whose `['title']` keys are not blanked
    followingSource: source.slice(index + variableName.length),
  }));
};

/** Name of the field read right after a mention, and what follows it. */
const readMember = (
  followingSource: string
): { fieldName: string; followingSource: string } | undefined => {
  const memberRead = MEMBER_READ_REGEX.exec(followingSource);
  const fieldName = memberRead?.[1] ?? memberRead?.[3];

  return memberRead && fieldName
    ? {
        fieldName,
        followingSource: followingSource.slice(memberRead[0].length),
      }
    : undefined;
};

/** Whether a mention followed by no member access exposes no field. */
const isInertMention = ({
  precedingSource,
  followingSource,
}: BindingMention): boolean =>
  TEST_ONLY_REGEX.test(followingSource) ||
  // `!content`, `v-if="content"`, but not `!content[key]`
  (/!\s*\(?\s*$/.test(precedingSource) &&
    !/^\s*!?\s*(?:\?\.\s*)?[[(]/.test(followingSource)) ||
  // `{ content: … }`: an object key
  (/[{,]\s*$/.test(precedingSource) && /^\s*:/.test(followingSource));

/** Fields read in the template, `undefined` when they cannot be listed. */
const collectTemplateFields = (
  { templateExpressions, isTemplateParsed }: VueSources,
  variableName: string
): string[] | undefined => {
  const fieldNames: string[] = [];

  for (const expression of templateExpressions) {
    for (const mention of findMentions(
      expression,
      variableName,
      isTemplateParsed
    )) {
      const member = readMember(mention.followingSource);

      if (!member) {
        if (isInertMention(mention)) continue;
        return undefined;
      }

      fieldNames.push(member.fieldName);

      // `content.value.title`: the ref accessor, or a field named `value`
      if (member.fieldName === REF_ACCESSOR_NAME) {
        const refMember = readMember(member.followingSource);
        if (refMember) fieldNames.push(refMember.fieldName);
      }
    }
  }

  return fieldNames;
};

/** Fields read in the scripts, `undefined` when they cannot be listed. */
const collectScriptFields = (
  { scriptSource }: VueSources,
  variableName: string
): string[] | undefined => {
  const fieldNames: string[] = [];

  for (const mention of findMentions(scriptSource, variableName, false)) {
    const member = readMember(mention.followingSource);
    if (!member) continue;

    if (member.fieldName !== REF_ACCESSOR_NAME) {
      fieldNames.push(member.fieldName);
      continue;
    }

    // The fields of a `Ref<Content>` live one level deeper
    const refMember = readMember(member.followingSource);

    if (refMember) {
      fieldNames.push(refMember.fieldName);
    } else if (
      !isInertMention({
        precedingSource: mention.precedingSource,
        followingSource: member.followingSource,
      })
    ) {
      return undefined;
    }
  }

  return fieldNames;
};

/**
 * Analyzes a Vue SFC source string and returns the top-level content field
 * names that are statically accessed for each plain intlayer variable binding.
 *
 * @param code           - Full `.vue` file source.
 * @param plainVariables - List of plain variable bindings to analyse.
 * @returns Map from dictionary key to the set of accessed top-level field names.
 *          If the fields of a key cannot be determined for one of its bindings,
 *          it is omitted from the map so the caller can fall back to `'all'`.
 */
export const extractVueIntlayerFieldUsage = (
  code: string,
  plainVariables: PlainVariableInfo[]
): Map<string, Set<string>> => {
  const fieldsByDictionaryKey = new Map<string, Set<string>>();

  if (plainVariables.length === 0) return fieldsByDictionaryKey;

  // `<template src="./view.html">`: the reads are in another file
  if (EXTERNAL_TEMPLATE_REGEX.test(code)) return fieldsByDictionaryKey;

  const sources = readVueSources(code);
  const untrackedDictionaryKeys = new Set<string>();

  for (const { variableName, dictionaryKey } of plainVariables) {
    const templateFields = collectTemplateFields(sources, variableName);
    const scriptFields = collectScriptFields(sources, variableName);

    if (
      !templateFields ||
      !scriptFields ||
      templateFields.length + scriptFields.length === 0
    ) {
      untrackedDictionaryKeys.add(dictionaryKey);
      continue;
    }

    const fields = fieldsByDictionaryKey.get(dictionaryKey) ?? new Set();
    for (const fieldName of [...templateFields, ...scriptFields]) {
      fields.add(fieldName);
    }
    fieldsByDictionaryKey.set(dictionaryKey, fields);
  }

  for (const dictionaryKey of untrackedDictionaryKeys) {
    fieldsByDictionaryKey.delete(dictionaryKey);
  }

  return fieldsByDictionaryKey;
};
