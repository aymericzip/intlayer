import { isCssClassList } from '@intlayer/config/extract';

/**
 * Static `class` / `className` attributes: `className="…"`, `class='…'`,
 * `className={"…"}`, `class={`…`}` (template literal without `${}`).
 */
const STATIC_CLASS_ATTRIBUTE_PATTERN =
  /\s+(?:className|class)=(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*'|`[^`$]*`)\s*\})/g;

/**
 * String literals in an expression position (after `=`, `(`, `,`, `:`, `[`,
 * `{`, `?`, `&&`, `||` or `return`), so apostrophes of JSX text such as
 * `I'm a well-known user's friend` are never read as quotes.
 */
const EXPRESSION_STRING_LITERAL_PATTERN =
  /(?<=(?:[=(,:[{?&|]|\breturn)\s*)(["'`])((?:(?!\1)[^\\\n$]|\\.)*)\1/g;

/** Lines left with an emptied literal only (`'',` inside `cva` variants). */
const EMPTY_LITERAL_LINE_PATTERN = /^[ \t]*(["'`])\1,?[ \t]*\r?\n/gm;

/**
 * Removes CSS / Tailwind classes from component source code: they cost
 * tokens and give no translation context. Static class attributes are
 * dropped, and class-list literals elsewhere (`cn(…)`, `cva(…)`, constants)
 * are emptied.
 *
 * @param sourceCode - The component source code.
 * @returns The source code without CSS class lists.
 */
export const stripCssClasses = (sourceCode: string): string =>
  sourceCode
    .replace(STATIC_CLASS_ATTRIBUTE_PATTERN, '')
    .replace(
      EXPRESSION_STRING_LITERAL_PATTERN,
      (literal, quote: string, value: string) =>
        isCssClassList(value) ? `${quote}${quote}` : literal
    )
    .replace(EMPTY_LITERAL_LINE_PATTERN, '');
