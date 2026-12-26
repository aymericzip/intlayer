import { getIntlayer } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import { installIntlayerHTML, useHTMLRenderer } from 'remix-intlayer/html';
import { type Handle, unsafeHTML } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { RendererPlayground } from '../../components/ui/public/RendererPlayground';
import { TabControl } from '../../components/ui/public/TabControl';
import { TabPanel } from '../../components/ui/TabPanel';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import {
  Badge,
  type HtmlComponent,
  PlanLink,
  renderCustomTags,
} from './htmlComponents';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const PANEL_ID_PREFIX = 'html-mode';

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<div innerHTML={unsafeHTML(content.notice.toHTML())} />',
  use: '<div innerHTML={unsafeHTML(content.notice.use({ strong, Badge, PlanLink }))} />',
  raw: "import { getIntlayer } from 'intlayer';\n\ngetIntlayer('html-card', locale).notice.$html",
  renderer:
    'installIntlayerHTML({ renderHTML: renderCustomTags });\n\nconst render = useHTMLRenderer({ components: { Badge, PlanLink } });\nrender(source)',
};

/** `.use()` overrides: a highlighted `<strong>` and a quieter badge. */
const Strong: HtmlComponent = ({ children }) =>
  `<strong class="rounded bg-warning/30 px-1">${children ?? ''}</strong>`;

const OutlinedBadge: HtmlComponent = ({ children }) =>
  `<span class="mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral">${children ?? ''}</span>`;

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

// The renderer every `useHTMLRenderer()` uses
installIntlayerHTML({ renderHTML: renderCustomTags });

/** The same HTML node, rendered in one mode. */
const ModeOutput = (handle: Handle<{ mode: RenderingMode }>) => () => {
  const content = useIntlayer('html-card');
  const { locale } = useLocale();
  const { notice } = content;

  switch (handle.props.mode) {
    case 'auto':
      return <div innerHTML={unsafeHTML(notice.toHTML())} />;
    case 'use':
      return (
        <div
          innerHTML={unsafeHTML(
            notice.use({ strong: Strong, Badge: OutlinedBadge, PlanLink })
          )}
        />
      );
    case 'raw':
      // The node as declared: `$html` is its source
      return (
        <CodeBlock
          code={getIntlayer('html-card', locale).notice.$html}
          language="html"
          class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        />
      );
    case 'renderer':
      return (
        <RendererPlayground
          initialSource={SAMPLE_HTML}
          language="html"
          label={content.modes.renderer.label}
          outputUrl={getDemoFrameUrl(routes.demos.htmlRenderer.href())}
        />
      );
  }
};

/** Renders the same HTML node in every mode. Every mode is in the HTML. */
export const HtmlDemo = (_handle: Handle) => () => {
  const content = useIntlayer('html-card');
  // Fields read by name, so the build can purge the unused ones
  const modeLabels: Record<RenderingMode, string> = {
    auto: content.modes.auto.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
  };
  const modeDescriptions: Record<RenderingMode, string> = {
    auto: content.modes.auto.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
  };

  return (
    <div class="flex flex-col gap-4">
      <TabControl
        label={content.modeLabel}
        defaultValue="auto"
        panelIdPrefix={PANEL_ID_PREFIX}
        options={RENDERING_MODES.map((mode) => ({
          value: mode,
          label: modeLabels[mode],
        }))}
      />
      {RENDERING_MODES.map((mode) => (
        <TabPanel
          key={mode}
          panelIdPrefix={PANEL_ID_PREFIX}
          value={mode}
          isActive={mode === 'auto'}
          class="flex flex-col gap-4"
        >
          <p class="text-sm leading-relaxed text-neutral">
            {modeDescriptions[mode]}
          </p>
          <CodeBlock
            code={MODE_SNIPPETS[mode]}
            class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
          />
          <Panel class="prose-content">
            <ModeOutput mode={mode} />
          </Panel>
        </TabPanel>
      ))}
    </div>
  );
};

/** Output of the renderer mode: the edited HTML, rendered on the server. */
export const renderEditedHtml = (source: string): string =>
  useHTMLRenderer({ components: { Badge, PlanLink } })(source);
