import { html, nothing, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { cn } from './cn';
import { getLanguageFromFileName } from './CodeBlock';
import { checkIcon, copyIcon } from './icons';
import { ShowcaseElement } from './ShowcaseElement';
import { tabPanel } from './TabPanel';

/** A source file shown in the code tab of a card. */
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, imported with `?raw`. */
  code: string;
};

const COPY_FEEDBACK_DURATION = 1500;

/** Tabs of source files with a copy button. Every file stays in the HTML. */
@customElement('code-viewer')
export class CodeViewer extends ShowcaseElement {
  @property({ attribute: false }) sources: readonly SourceFile[] = [];

  @state() private activeName?: string;

  @state() private isCopied = false;

  private get activeSource(): SourceFile | undefined {
    return (
      this.sources.find((source) => source.name === this.activeName) ??
      this.sources[0]
    );
  }

  private readonly copyActiveSource = async (): Promise<void> => {
    const { activeSource } = this;

    if (!activeSource) return;

    await navigator.clipboard.writeText(activeSource.code);
    this.isCopied = true;
    setTimeout(() => {
      this.isCopied = false;
    }, COPY_FEEDBACK_DURATION);
  };

  protected override render(): TemplateResult | typeof nothing {
    const { activeSource } = this;

    if (!activeSource) return nothing;

    return html`<div
      class="overflow-hidden rounded-xl border border-border bg-card"
    >
      <div
        class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5"
      >
        ${this.sources.map(
          (source) =>
            html`<button
              type="button"
              dir="ltr"
              @click=${() => {
                this.activeName = source.name;
              }}
              class=${cn(
                'h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors',
                source.name === activeSource.name
                  ? 'bg-foreground/10 text-foreground'
                  : 'text-neutral hover:text-foreground'
              )}
            >
              ${source.name}
            </button>`
        )}
        <button
          type="button"
          @click=${this.copyActiveSource}
          aria-label="Copy"
          class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
        >
          ${this.isCopied ? checkIcon() : copyIcon()}
        </button>
      </div>
      ${this.sources.map((source) =>
        tabPanel(
          source === activeSource,
          html`<code-block
            .code=${source.code.trimEnd()}
            .language=${getLanguageFromFileName(source.name)}
            .hasHangingIndent=${false}
            blockClass="max-h-128 overflow-auto p-4 leading-5"
          ></code-block>`
        )
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'code-viewer': CodeViewer;
  }
}
