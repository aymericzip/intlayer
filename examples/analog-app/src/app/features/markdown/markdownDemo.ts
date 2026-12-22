import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import {
  compileMarkdown,
  type IntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from 'angular-intlayer/markdown';
import { renderHTMLWithComponents } from '../../components/html/renderHTMLWithComponents';
import { Callout } from '../../components/markdown/callout';
import { CodeBlock } from '../../components/ui/codeBlock';
import { CodeEditor } from '../../components/ui/codeEditor';
import { Panel } from '../../components/ui/panel';
import { SegmentedControl } from '../../components/ui/segmentedControl';
import { TrustedHtmlPipe } from '../../components/ui/trustedHtml';

const RENDERING_MODES = [
  'auto',
  'provider',
  'use',
  'raw',
  'renderer',
  'metadata',
] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<div [innerHTML]="renderHTML(content().article)"></div>',
  provider:
    'providers: [provideIntlayerMarkdownComponents({ h2, a, Callout })]\n\n<div [innerHTML]="renderHTML(content().article)"></div>',
  use: "content().article.use({\n  h2: { class: 'font-mono text-accent' },\n  blockquote: { class: 'rounded-lg bg-foreground px-4 py-3' },\n})",
  raw: 'content().article.value',
  renderer:
    'renderHTMLWithComponents(compileMarkdown(markdown()), { Callout })',
  metadata: 'content().article.metadata.title',
};

/** Classes `.use()` adds to the tags of the article. */
const LOCAL_TAG_ATTRIBUTES = {
  h2: { class: 'mb-2 font-mono text-lg text-accent' },
  blockquote: {
    class: 'my-3 rounded-lg bg-foreground px-4 py-3 text-background',
  },
};

const escapeAttribute = (value: unknown): string =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;');

/** Components of a nested scope: they replace the ones of the app root. */
const PROVIDER_COMPONENTS: IntlayerHTMLComponents = {
  h2: ({ children }) =>
    `<h2 class="mb-2 text-xl font-medium text-accent">${children}</h2>`,
  a: ({ children, href }) =>
    `<a href="${escapeAttribute(href)}" class="text-accent underline decoration-accent/40 underline-offset-4">${children}</a>`,
  Callout,
};

/** Renders a node with the components of its own scope. */
@Component({
  selector: 'app-markdown-provider-output',
  providers: [provideIntlayerMarkdownComponents(PROVIDER_COMPONENTS)],
  template: `<div [innerHTML]="renderHTML(node())"></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class MarkdownProviderOutput {
  readonly node = input.required<unknown>();

  protected readonly renderHTML = useTrustedHTML();
}

/** Shows a front matter value as text. */
const toText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : JSON.stringify(value);

/** Renders the same Markdown node in every mode. */
@Component({
  selector: 'app-markdown-demo',
  imports: [
    CodeBlock,
    CodeEditor,
    MarkdownProviderOutput,
    Panel,
    SegmentedControl,
    TrustedHtmlPipe,
  ],
  template: `
    <app-segmented-control
      [label]="content().modeLabel.value"
      [(value)]="mode"
      [options]="modeOptions()"
    />
    @for (renderingMode of renderingModes; track renderingMode) {
      <div [hidden]="renderingMode !== mode()" class="flex flex-col gap-4">
        <p class="text-sm leading-relaxed text-neutral">
          {{ content().modes[renderingMode].description }}
        </p>
        <pre
          appCodeBlock
          [code]="modeSnippets[renderingMode]"
          class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
        ></pre>
        <app-panel class="prose-content">
          @switch (renderingMode) {
            @case ('auto') {
              <div [innerHTML]="renderHTML(content().article)"></div>
            }
            @case ('provider') {
              <app-markdown-provider-output [node]="content().article" />
            }
            @case ('use') {
              <div [innerHTML]="renderHTML(styledArticle())"></div>
            }
            @case ('raw') {
              <pre
                appCodeBlock
                [code]="content().article.value"
                language="markdown"
                class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
              ></pre>
            }
            @case ('renderer') {
              <div class="grid gap-4 md:grid-cols-2">
                <app-code-editor
                  [(value)]="markdown"
                  language="markdown"
                  [label]="content().modes.renderer.label.value"
                />
                <!-- Filtered by the allowlist of renderHTMLWithComponents -->
                <div [innerHTML]="renderedMarkdown() | trustedHtml"></div>
              </div>
            }
            @case ('metadata') {
              <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                @for (entry of metadataEntries(); track entry.field) {
                  <dt class="font-mono text-xs text-neutral">
                    metadata.{{ entry.field }}
                  </dt>
                  <dd>{{ entry.value }}</dd>
                }
              </dl>
            }
          }
        </app-panel>
      </div>
    }
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownDemo {
  protected readonly content = useIntlayer('markdown-card');

  protected readonly renderingModes = RENDERING_MODES;
  protected readonly modeSnippets = MODE_SNIPPETS;
  /** Renders the Markdown nodes of our dictionaries with their components. */
  protected readonly renderHTML = useTrustedHTML();
  protected readonly mode = signal<RenderingMode>('auto');
  protected readonly markdown = signal(this.content().rendererSample.value);

  protected readonly modeOptions = computed(() => {
    const { modes } = this.content();

    return RENDERING_MODES.map((renderingMode) => ({
      value: renderingMode,
      label: modes[renderingMode].label,
    }));
  });

  /** The article with the attributes of `.use()`, built once per locale. */
  protected readonly styledArticle = computed(() =>
    this.content().article.use(LOCAL_TAG_ATTRIBUTES)
  );

  /**
   * Any Markdown string, such as a CMS field or a comment, compiled to HTML
   * and filtered by the allowlist of the example.
   */
  protected readonly renderedMarkdown = computed(() =>
    renderHTMLWithComponents(compileMarkdown(this.markdown()), { Callout })
  );

  protected readonly metadataEntries = computed(() =>
    Object.entries(this.content().article.metadata ?? {}).map(
      ([field, value]) => ({ field, value: toText(value) })
    )
  );
}
