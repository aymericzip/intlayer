import { codeBlock } from './codeBlock';
import type { CodeLanguage } from './highlighter';
import { html, type SafeHtml } from './html';

const INLINE_CODE_CLASS_NAME =
  'rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]';

/**
 * Inline code: a command, a file name or a URL. Highlighted with Shiki when a
 * language is given.
 */
export const inlineCode = (code: string, language?: CodeLanguage): SafeHtml =>
  language
    ? codeBlock({
        code,
        language,
        inline: true,
        className: INLINE_CODE_CLASS_NAME,
      })
    : html`<code dir="ltr" class="${INLINE_CODE_CLASS_NAME}">${code}</code>`;
