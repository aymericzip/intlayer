import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { CodeBlock } from './codeBlock';
import { getLanguageFromFileName } from './codeTokens';
import { Icon } from './icon';

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, imported with `?raw`. */
  code: string;
};

const COPY_FEEDBACK_DURATION = 1500;

/** Tabs of source files with a copy button. Every file stays in the HTML. */
@Component({
  selector: 'app-code-viewer',
  imports: [CodeBlock, Icon],
  template: `
    <div
      class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5"
    >
      @for (source of sources(); track source.name) {
        <button
          type="button"
          dir="ltr"
          (click)="activeName.set(source.name)"
          class="h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors"
          [class]="
            source === activeSource()
              ? 'bg-foreground/10 text-foreground'
              : 'text-neutral hover:text-foreground'
          "
        >
          {{ source.name }}
        </button>
      }
      <button
        type="button"
        (click)="copyActiveSource()"
        aria-label="Copy"
        class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
      >
        <svg [appIcon]="isCopied() ? 'check' : 'copy'"></svg>
      </button>
    </div>
    @for (source of sources(); track source.name) {
      <div [hidden]="source !== activeSource()">
        <pre
          appCodeBlock
          [code]="source.code.trimEnd()"
          [language]="getLanguage(source.name)"
          [hasHangingIndent]="false"
          class="max-h-128 overflow-auto p-4 leading-5"
        ></pre>
      </div>
    }
  `,
  host: {
    class: 'block overflow-hidden rounded-xl border border-border bg-card',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeViewer {
  readonly sources = input.required<readonly SourceFile[]>();

  protected readonly activeName = signal<string | undefined>(undefined);
  protected readonly isCopied = signal(false);
  protected readonly activeSource = computed(
    () =>
      this.sources().find((source) => source.name === this.activeName()) ??
      this.sources()[0]
  );

  protected readonly getLanguage = getLanguageFromFileName;

  protected copyActiveSource = async () => {
    const activeSource = this.activeSource();

    if (!activeSource) return;

    await navigator.clipboard.writeText(activeSource.code);
    this.isCopied.set(true);
    setTimeout(() => this.isCopied.set(false), COPY_FEEDBACK_DURATION);
  };
}
