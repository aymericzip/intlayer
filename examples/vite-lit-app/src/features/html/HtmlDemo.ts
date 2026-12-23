import { html, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useHTMLRenderer } from 'lit-intlayer/html';
import { customElement, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import '../../components/ui/CodeBlock';
import { codeEditor } from '../../components/ui/CodeEditor';
import { panel } from '../../components/ui/Panel';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { tabPanel } from '../../components/ui/TabPanel';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: 'html`${content.notice}`',
  use: 'html`${content.notice.use({ strong, Badge })}`',
  raw: 'content.notice.value',
  renderer:
    'const renderHTML = useHTMLRenderer();\n\nhtml`${unsafeHTML(renderHTML(source))}`',
};

/** Components of `.use()`, for this node only. */
const useComponents = {
  strong: ({ children }: { children?: unknown }) =>
    html`<strong class="rounded bg-warning/30 px-1">${children}</strong>`,
  Badge: ({ children }: { children?: unknown }) =>
    html`<span
      class="mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral"
      >${children}</span
    >`,
};

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

/** Renders the same HTML node in every mode. */
@customElement('html-demo')
export class HtmlDemo extends ShowcaseElement {
  private readonly content = useIntlayer('html-card').observe(this);

  @state() private mode: RenderingMode = 'auto';

  @state() private htmlSource = SAMPLE_HTML;

  private renderOutput(renderingMode: RenderingMode): unknown {
    const { notice, modes } = this.content;

    switch (renderingMode) {
      case 'auto':
        return notice;
      case 'use':
        return notice.use(useComponents);
      case 'raw':
        return html`<code-block
          language="html"
          .code=${notice.value}
          blockClass="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        ></code-block>`;
      case 'renderer': {
        // The renderer installed by `installIntlayerHTML` (see `setup.ts`),
        // which also drops the tags it does not allow
        const renderHTML = useHTMLRenderer();

        return html`<div class="grid gap-4 md:grid-cols-2">
          ${codeEditor({
            value: this.htmlSource,
            onInput: (value) => {
              this.htmlSource = value;
            },
            language: 'html',
            label: modes.renderer.label.value,
          })}
          <div>${unsafeHTML(renderHTML(this.htmlSource))}</div>
        </div>`;
      }
    }
  }

  protected override render(): TemplateResult {
    const { modes, modeLabel } = this.content;
    const modeLabels: Record<RenderingMode, unknown> = {
      auto: modes.auto.label,
      use: modes.use.label,
      raw: modes.raw.label,
      renderer: modes.renderer.label,
    };
    const modeDescriptions: Record<RenderingMode, unknown> = {
      auto: modes.auto.description,
      use: modes.use.description,
      raw: modes.raw.description,
      renderer: modes.renderer.description,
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
    'html-demo': HtmlDemo;
  }
}
