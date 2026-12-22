import type { JSX } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import { HTMLProvider, useHTMLRenderer } from 'solid-intlayer/html';
import { type Component, createSignal } from 'solid-js';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { CodeEditor } from '../../components/ui/CodeEditor';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { TabPanel } from '../../components/ui/TabPanel';

const RENDERING_MODES = ['auto', 'provider', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '{content.notice}',
  provider:
    '<HTMLProvider components={{ Badge, PlanLink }}>\n  {content.notice}\n</HTMLProvider>',
  use: '{content.notice.use({ strong, Badge })}',
  raw: '{content.notice.value}',
  renderer: '{useHTMLRenderer()(htmlSource())}',
};

const Badge: Component<{ children?: JSX.Element }> = (props) => (
  <span class="mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent">
    {props.children}
  </span>
);

/** Renders a link to a plan. Its `plan` prop comes from the HTML attribute. */
const PlanLink: Component<{ plan?: string; children?: JSX.Element }> = (
  props
) => (
  <a
    href={`#plan-${props.plan}`}
    class="font-medium text-accent underline decoration-dashed underline-offset-4"
  >
    {props.children} →
  </a>
);

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

// Read this node inside the provider so its custom tags resolve here.
const NoticeContent: Component = () => {
  const content = useIntlayer('html-card');
  return <>{content.notice}</>;
};

/** Renders the same HTML node in every mode. */
export const HtmlDemo: Component = () => {
  const content = useIntlayer('html-card');
  const [mode, setMode] = createSignal<RenderingMode>('auto');
  const [htmlSource, setHtmlSource] = createSignal(SAMPLE_HTML);

  const modeLabels: Record<RenderingMode, () => JSX.Element> = {
    auto: () => content.modes.auto.label,
    provider: () => content.modes.provider.label,
    use: () => content.modes.use.label,
    raw: () => content.modes.raw.label,
    renderer: () => content.modes.renderer.label,
  };
  const modeDescriptions: Record<RenderingMode, () => JSX.Element> = {
    auto: () => content.modes.auto.description,
    provider: () => content.modes.provider.description,
    use: () => content.modes.use.description,
    raw: () => content.modes.raw.description,
    renderer: () => content.modes.renderer.description,
  };

  const renderOutput = (renderingMode: RenderingMode): JSX.Element => {
    switch (renderingMode) {
      case 'auto':
        return content.notice;
      case 'provider':
        return (
          <HTMLProvider components={{ Badge, PlanLink }}>
            <NoticeContent />
          </HTMLProvider>
        );
      case 'use':
        return content.notice.use({
          strong: ({ children }) => (
            <strong class="rounded bg-warning/30 px-1">{children}</strong>
          ),
          Badge: ({ children }: { children?: JSX.Element }) => (
            <span class="mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral">
              {children}
            </span>
          ),
        });
      case 'raw':
        return (
          <CodeBlock
            code={content.notice.value}
            language="html"
            class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        );
      case 'renderer':
        return (
          <div class="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={htmlSource()}
              onChange={setHtmlSource}
              language="html"
              label={content.modes.renderer.label.value}
            />
            <HTMLProvider components={{ Badge, PlanLink }}>
              <HtmlPreview source={htmlSource()} />
            </HTMLProvider>
          </div>
        );
    }
  };

  return (
    <div class="flex flex-col gap-4">
      <SegmentedControl
        label={content.modeLabel.value}
        value={mode()}
        onChange={setMode}
        options={RENDERING_MODES.map((renderingMode) => ({
          value: renderingMode,
          label: modeLabels[renderingMode](),
        }))}
      />
      {RENDERING_MODES.map((renderingMode) => (
        <TabPanel
          isActive={renderingMode === mode()}
          class="flex flex-col gap-4"
        >
          <p class="text-sm leading-relaxed text-neutral">
            {modeDescriptions[renderingMode]()}
          </p>
          <CodeBlock
            code={MODE_SNIPPETS[renderingMode]}
            class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
          />
          <Panel class="prose-content">{renderOutput(renderingMode)}</Panel>
        </TabPanel>
      ))}
    </div>
  );
};

/** Read the provider once and render every edit. */
const HtmlPreview: Component<{ source: string }> = (props) => {
  const render = useHTMLRenderer();
  return <>{render(props.source)}</>;
};
