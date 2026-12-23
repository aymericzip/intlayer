import { html, type TemplateResult } from 'lit';
import './CodeBlock';
import type { CodeLanguage } from './highlighter';

type CodeEditorProps = {
  value: string;
  onInput: (value: string) => void;
  language: CodeLanguage;
  label: string;
};

/** Shared by both layers, so the caret sits exactly on the highlighted text. */
const LAYER_CLASS_NAME =
  'col-start-1 row-start-1 m-0 p-3 font-mono text-xs leading-5 whitespace-pre-wrap wrap-break-word';

/**
 * A textarea over its Shiki highlight: the textarea text is transparent, so
 * only its caret and selection show above the coloured code.
 */
export const codeEditor = ({
  value,
  onInput,
  language,
  label,
}: CodeEditorProps): TemplateResult =>
  html`<div
    class="grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent"
  >
    <code-block
      decorative
      .code=${value}
      .language=${language}
      .hasHangingIndent=${false}
      blockClass="${LAYER_CLASS_NAME} pointer-events-none"
    ></code-block>
    <textarea
      dir="ltr"
      aria-label=${label}
      .value=${value}
      @input=${(event: InputEvent) =>
        onInput((event.target as HTMLTextAreaElement).value)}
      spellcheck="false"
      class="${LAYER_CLASS_NAME} resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25"
    ></textarea>
  </div>`;
