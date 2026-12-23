import { html, type TemplateResult } from 'lit';
import './CodeBlock';
import type { CodeLanguage } from './highlighter';

const INLINE_CODE_CLASS_NAME =
  'rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]';

/**
 * Inline code: a command, a file name or a URL. Highlighted with Shiki when a
 * `language` is given.
 */
export const inlineCode = (
  code: string,
  language?: CodeLanguage
): TemplateResult =>
  language
    ? html`<code-block
        inline
        .code=${code}
        .language=${language}
        blockClass=${INLINE_CODE_CLASS_NAME}
      ></code-block>`
    : html`<code dir="ltr" class=${INLINE_CODE_CLASS_NAME}>${code}</code>`;
