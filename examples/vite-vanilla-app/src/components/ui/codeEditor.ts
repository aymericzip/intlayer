import { codeBlock, highlightCodeBlocks } from './codeBlock';
import type { CodeLanguage } from './highlighter';
import { html, type SafeHtml, unsafeHtml } from './html';

type CodeEditorOptions = {
  value: string;
  language: CodeLanguage;
  label: string;
  /** Action of the `input` event: call `updateCodeEditorLayer` in it. */
  inputAction: string;
};

/** Shared by both layers, so the caret sits exactly on the highlighted text. */
const LAYER_CLASS_NAME =
  'col-start-1 row-start-1 m-0 p-3 font-mono text-xs leading-5 whitespace-pre-wrap wrap-break-word';

const renderLayer = (value: string, language: CodeLanguage): SafeHtml =>
  codeBlock({
    code: value,
    language,
    isAriaHidden: true,
    hasHangingIndent: false,
    className: `${LAYER_CLASS_NAME} pointer-events-none`,
  });

/**
 * A textarea over its Shiki highlight: the textarea text is transparent, so
 * only its caret and selection show above the coloured code.
 */
export const codeEditor = ({
  value,
  language,
  label,
  inputAction,
}: CodeEditorOptions): SafeHtml =>
  html`<div
    data-code-editor="${language}"
    class="grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent"
  >
    ${renderLayer(value, language)}<textarea
      dir="ltr"
      aria-label="${label}"
      spellcheck="false"
      data-input="${inputAction}"
      class="${unsafeHtml(LAYER_CLASS_NAME)} resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25"
    >
${value}</textarea>
  </div>`;

/** Highlights the new text of an editor under its textarea. */
export const updateCodeEditorLayer = (textarea: HTMLTextAreaElement): void => {
  const editor = textarea.closest<HTMLElement>('[data-code-editor]');
  const layer = editor?.querySelector('pre');

  if (!editor || !layer) return;

  layer.outerHTML = renderLayer(
    textarea.value,
    editor.dataset.codeEditor as CodeLanguage
  ).__html;
  highlightCodeBlocks(editor);
};
