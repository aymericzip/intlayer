import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import {
  provideIntlayerHTMLComponents,
  useTrustedHTML,
} from 'angular-intlayer/html';
import { renderHTMLWithComponents } from '../../components/html/renderHTMLWithComponents';
import { CodeBlock } from '../../components/ui/codeBlock';
import { CodeEditor } from '../../components/ui/codeEditor';
import { Panel } from '../../components/ui/panel';
import { SegmentedControl } from '../../components/ui/segmentedControl';
import { TrustedHtmlPipe } from '../../components/ui/trustedHtml';
import { Badge, PlanLink } from './htmlComponents';

const RENDERING_MODES = ['auto', 'provider', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<div [innerHTML]="renderHTML(content().notice)"></div>',
  provider:
    'providers: [provideIntlayerHTMLComponents({ Badge, PlanLink })]\n\n<div [innerHTML]="renderHTML(content().notice)"></div>',
  use: "content().notice.use({\n  strong: { class: 'rounded bg-warning/30 px-1' },\n  Badge: { class: 'rounded-md bg-accent/12 px-1.5 text-accent' },\n})",
  raw: 'content().notice.value',
  renderer:
    '<div [innerHTML]="renderHTMLWithComponents(html(), { Badge, PlanLink }) | trustedHtml"></div>',
};

/** Classes `.use()` adds to the tags of the notice, custom tags included. */
const LOCAL_TAG_ATTRIBUTES = {
  strong: { class: 'rounded bg-warning/30 px-1' },
  Badge: {
    class:
      'mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent',
  },
  PlanLink: {
    class:
      'font-medium text-accent underline decoration-dashed underline-offset-4',
  },
};

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

/** Renders a node with the components of its own scope. */
@Component({
  selector: 'app-html-provider-output',
  providers: [provideIntlayerHTMLComponents({ Badge, PlanLink })],
  template: `<div [innerHTML]="renderHTML(node())"></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HtmlProviderOutput {
  readonly node = input.required<unknown>();

  protected readonly renderHTML = useTrustedHTML();
}

/** Renders the same HTML node in every mode. */
@Component({
  selector: 'app-html-demo',
  imports: [
    CodeBlock,
    CodeEditor,
    HtmlProviderOutput,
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
              <div [innerHTML]="renderHTML(content().notice)"></div>
            }
            @case ('provider') {
              <app-html-provider-output [node]="content().notice" />
            }
            @case ('use') {
              <div [innerHTML]="renderHTML(styledNotice())"></div>
            }
            @case ('raw') {
              <pre
                appCodeBlock
                [code]="content().notice.value"
                language="html"
                class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
              ></pre>
            }
            @case ('renderer') {
              <div class="grid gap-4 md:grid-cols-2">
                <app-code-editor
                  [(value)]="htmlSource"
                  language="html"
                  [label]="content().modes.renderer.label.value"
                />
                <!-- Filtered by the allowlist of renderHTMLWithComponents -->
                <div [innerHTML]="renderedHtml() | trustedHtml"></div>
              </div>
            }
          }
        </app-panel>
      </div>
    }
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HtmlDemo {
  protected readonly content = useIntlayer('html-card');

  protected readonly renderingModes = RENDERING_MODES;
  protected readonly modeSnippets = MODE_SNIPPETS;
  /** Renders the HTML nodes of our dictionaries. */
  protected readonly renderHTML = useTrustedHTML();
  protected readonly mode = signal<RenderingMode>('auto');
  protected readonly htmlSource = signal(SAMPLE_HTML);

  /** The notice with the attributes of `.use()`, built once per locale. */
  protected readonly styledNotice = computed(() =>
    this.content().notice.use(LOCAL_TAG_ATTRIBUTES)
  );

  /** Any HTML string, filtered by the allowlist of the example. */
  protected readonly renderedHtml = computed(() =>
    renderHTMLWithComponents(this.htmlSource(), { Badge, PlanLink })
  );

  protected readonly modeOptions = computed(() => {
    const { modes } = this.content();

    return RENDERING_MODES.map((renderingMode) => ({
      value: renderingMode,
      label: modes[renderingMode].label,
    }));
  });
}
