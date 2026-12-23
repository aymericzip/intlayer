import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { CodeBlock } from './codeBlock';
import type { CodeLanguage } from './highlighter';

/** Shared by both layers, so the caret sits exactly on the highlighted text. */
const LAYER_CLASS_NAME =
  'col-start-1 row-start-1 m-0 p-3 font-mono text-xs leading-5 whitespace-pre-wrap wrap-break-word';

/**
 * A textarea over its Shiki highlight, bound with `[(value)]`: the textarea
 * text is transparent, so only its caret and selection show above the
 * coloured code.
 */
@Component({
  selector: 'app-code-editor',
  imports: [CodeBlock],
  template: `
    <pre
      appCodeBlock
      aria-hidden="true"
      [code]="value()"
      [language]="language()"
      [hasHangingIndent]="false"
      [class]="layerClassName + ' pointer-events-none'"
    ></pre>
    <textarea
      dir="ltr"
      [attr.aria-label]="label()"
      [value]="value()"
      (input)="updateValue($event)"
      spellcheck="false"
      [class]="
        layerClassName +
        ' resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25'
      "
    ></textarea>
  `,
  host: {
    class:
      'grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditor {
  readonly value = model.required<string>();
  readonly language = input.required<CodeLanguage>();
  readonly label = input.required<string>();

  protected readonly layerClassName = LAYER_CLASS_NAME;

  protected updateValue = (event: Event) =>
    this.value.set((event.target as HTMLTextAreaElement).value);
}
