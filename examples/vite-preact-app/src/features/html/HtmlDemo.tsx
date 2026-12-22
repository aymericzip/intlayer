import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { HTMLProvider, HTMLRenderer } from 'preact-intlayer/html';
import { useState } from 'preact/hooks';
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
  renderer: '<HTMLRenderer>{html}</HTMLRenderer>',
};

const Badge: FunctionComponent<{ children?: ComponentChildren }> = ({
  children,
}) => (
  <span className="mx-0.5 rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-xs text-accent">
    {children}
  </span>
);

/** Overrides of `notice.use()` for this render only. */
const HighlightedStrong: FunctionComponent<{
  children?: ComponentChildren;
}> = ({ children }) => (
  <strong className="rounded bg-warning/30 px-1">{children}</strong>
);

const OutlinedBadge: FunctionComponent<{ children?: ComponentChildren }> = ({
  children,
}) => (
  <span className="mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral">
    {children}
  </span>
);

/** Renders a link to a plan. Its `plan` prop comes from the HTML attribute. */
const PlanLink: FunctionComponent<{
  plan?: string;
  children?: ComponentChildren;
}> = ({ plan, children }) => (
  <a
    href={`#plan-${plan}`}
    className="font-medium text-accent underline decoration-dashed underline-offset-4"
  >
    {children} →
  </a>
);

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

/** Renders the same HTML node in every mode. */
export const HtmlDemo: FunctionComponent = () => {
  const content = useIntlayer('html-card');
  const [mode, setMode] = useState<RenderingMode>('auto');
  const [htmlSource, setHtmlSource] = useState(SAMPLE_HTML);
  const notice = content.notice;

  const modeLabels: Record<RenderingMode, ComponentChildren> = {
    auto: content.modes.auto.label,
    provider: content.modes.provider.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
  };
  const modeDescriptions: Record<RenderingMode, ComponentChildren> = {
    auto: content.modes.auto.description,
    provider: content.modes.provider.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
  };

  const renderOutput = (renderingMode: RenderingMode): ComponentChildren => {
    switch (renderingMode) {
      case 'auto':
        return notice;
      case 'provider':
        return (
          <HTMLProvider components={{ Badge, PlanLink }}>{notice}</HTMLProvider>
        );
      case 'use':
        return notice.use({ strong: HighlightedStrong, Badge: OutlinedBadge });
      case 'raw':
        return (
          <CodeBlock
            code={notice.value}
            language="html"
            className="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        );
      case 'renderer':
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={htmlSource}
              onChange={setHtmlSource}
              language="html"
              label={content.modes.renderer.label.value}
            />
            <HTMLProvider components={{ Badge, PlanLink }}>
              <HTMLRenderer>{htmlSource}</HTMLRenderer>
            </HTMLProvider>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label={content.modeLabel.value}
        value={mode}
        onChange={setMode}
        options={RENDERING_MODES.map((renderingMode) => ({
          value: renderingMode,
          label: modeLabels[renderingMode],
        }))}
      />
      {RENDERING_MODES.map((renderingMode) => (
        <TabPanel
          key={renderingMode}
          isActive={renderingMode === mode}
          className="flex flex-col gap-4"
        >
          <p className="text-sm leading-relaxed text-neutral">
            {modeDescriptions[renderingMode]}
          </p>
          <CodeBlock
            code={MODE_SNIPPETS[renderingMode]}
            className="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
          />
          <Panel className="prose-content">{renderOutput(renderingMode)}</Panel>
        </TabPanel>
      ))}
    </div>
  );
};
