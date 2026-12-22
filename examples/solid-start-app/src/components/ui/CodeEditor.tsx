import { type Component } from 'solid-js';
import { CodeBlock } from './CodeBlock';
import type { CodeLanguage } from './highlighter';

type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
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
export const CodeEditor: Component<CodeEditorProps> = (props) => (
  <div class="grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent">
    <CodeBlock
      aria-hidden="true"
      code={props.value}
      language={props.language}
      hasHangingIndent={false}
      class={`${LAYER_CLASS_NAME} pointer-events-none`}
    />
    <textarea
      dir="ltr"
      aria-label={props.label}
      value={props.value}
      onInput={(event) => props.onChange(event.currentTarget.value)}
      spellcheck={false}
      class={`${LAYER_CLASS_NAME} resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25`}
    />
  </div>
);
