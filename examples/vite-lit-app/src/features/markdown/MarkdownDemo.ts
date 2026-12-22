import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useMarkdownRenderer } from 'lit-intlayer/markdown';
import { customElement, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import '../../components/ui/CodeBlock';
import { codeEditor } from '../../components/ui/CodeEditor';
import { panel } from '../../components/ui/Panel';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { tabPanel } from '../../components/ui/TabPanel';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer', 'metadata'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: 'html`${content.article}`',
  use: 'html`${content.article.use({ h2, blockquote })}`',
  raw: 'content.article.value',
  renderer:
    'const renderMarkdown = useMarkdownRenderer();\n\nhtml`${unsafeHTML(renderMarkdown(markdown))}`',
  metadata: 'content.article.metadata.title',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Markdown components return HTML: `children` is the compiled content. */
type MarkdownComponentProps = { children?: string };

/** Components of `.use()`, for this node only. */
const useComponents = {
  h2: ({ children }: MarkdownComponentProps) =>
    `<h2 class="mb-2 font-mono text-lg text-accent">${children}</h2>`,
  blockquote: ({ children }: MarkdownComponentProps) =>
    `<blockquote class="my-3 rounded-lg bg-foreground px-4 py-3 text-background">${children}</blockquote>`,
};

/** Renders the same Markdown node in every mode. */
@customElement('markdown-demo')
export class MarkdownDemo extends ShowcaseElement {
  private readonly content = useIntlayer('markdown-card').observe(this);

  @state() private mode: RenderingMode = 'auto';

  /** Text of the editor, the sample of the current locale until edited. */
  @state() private markdown?: string;

  private renderOutput(renderingMode: RenderingMode): unknown {
    const { article, modes, rendererSample } = this.content;

    switch (renderingMode) {
      case 'auto':
        return article;
      case 'use':
        return article.use(useComponents);
      case 'raw':
        return html`<code-block
          language="markdown"
          .code=${article.value}
          blockClass="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        ></code-block>`;
      case 'renderer': {
        const markdown = this.markdown ?? rendererSample.value;
        // The renderer installed by `installIntlayerMarkdown` (see `setup.ts`)
        const renderMarkdown = useMarkdownRenderer();

        return html`<div class="grid gap-4 md:grid-cols-2">
          ${codeEditor({
            value: markdown,
            onInput: (value) => {
              this.markdown = value;
            },
            language: 'markdown',
            label: modes.renderer.label.value,
          })}
          <div>${unsafeHTML(renderMarkdown(markdown))}</div>
        </div>`;
      }
      case 'metadata':
        return html`<dl
          class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm"
        >
          ${Object.entries(
            isRecord(article.metadata) ? article.metadata : {}
          ).map(
            ([field, value]) =>
              html`<div class="contents">
                <dt dir="ltr" class="font-mono text-xs text-neutral">
                  metadata.${field}
                </dt>
                <dd>${isRecord(value) ? JSON.stringify(value) : value}</dd>
              </div>`
          )}
        </dl>`;
    }
  }

  protected override render(): TemplateResult {
    const { modes, modeLabel } = this.content;
    const modeLabels: Record<RenderingMode, unknown> = {
      auto: modes.auto.label,
      use: modes.use.label,
      raw: modes.raw.label,
      renderer: modes.renderer.label,
      metadata: modes.metadata.label,
    };
    const modeDescriptions: Record<RenderingMode, unknown> = {
      auto: modes.auto.description,
      use: modes.use.description,
      raw: modes.raw.description,
      renderer: modes.renderer.description,
      metadata: modes.metadata.description,
    };

    return html`<div class="flex flex-col gap-4">
      ${segmentedControl<RenderingMode>({
        label: modeLabel.value,
        value: this.mode,
        onChange: (mode) => {
          this.mode = mode;
        },
        options: RENDERING_MODES.map((renderingMode) => ({
          value: renderingMode,
          label: modeLabels[renderingMode],
        })),
      })}
      ${RENDERING_MODES.map((renderingMode) =>
        tabPanel(
          renderingMode === this.mode,
          html`<p class="text-sm leading-relaxed text-neutral">
              ${modeDescriptions[renderingMode]}
            </p>
            <code-block
              .code=${MODE_SNIPPETS[renderingMode]}
              blockClass="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
            ></code-block>
            ${panel(
              { className: 'prose-content' },
              this.renderOutput(renderingMode)
            )}`,
          'flex flex-col gap-4'
        )
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'markdown-demo': MarkdownDemo;
  }
}
