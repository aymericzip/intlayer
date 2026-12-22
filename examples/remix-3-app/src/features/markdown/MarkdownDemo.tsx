import { getIntlayer } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import { compileMarkdown } from 'remix-intlayer/markdown';
import { type Handle, unsafeHTML } from 'remix/component';
import { Callout } from '../../components/markdown/Callout';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { RendererPlayground } from '../../components/ui/public/RendererPlayground';
import { TabControl } from '../../components/ui/public/TabControl';
import { TabPanel } from '../../components/ui/TabPanel';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer', 'metadata'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

const PANEL_ID_PREFIX = 'markdown-mode';

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<div innerHTML={unsafeHTML(content.article.value)} />',
  use: '<div innerHTML={unsafeHTML(content.article.use({ h2, blockquote, Callout }))} />',
  raw: "import { getIntlayer } from 'intlayer';\n\ngetIntlayer('markdown-card', locale).article.markdown",
  renderer:
    "import { compileMarkdown } from 'remix-intlayer/markdown';\n\ncompileMarkdown(markdown, { components: { Callout } })",
  metadata: 'content.article.metadata.title',
};

/**
 * Components of `.use()`: functions that return HTML. `children` is the HTML
 * the compiler rendered inside the tag.
 */
const articleComponents = {
  h2: ({ children }: { children?: string }) =>
    `<h2 class="mb-2 font-mono text-lg text-accent">${children}</h2>`,
  blockquote: ({ children }: { children?: string }) =>
    `<blockquote class="my-3 rounded-lg bg-foreground px-4 py-3 text-background">${children}</blockquote>`,
  Callout,
};

/** The same Markdown node, rendered in one mode. */
const ModeOutput = (handle: Handle<{ mode: RenderingMode }>) => () => {
  const content = useIntlayer('markdown-card');
  const { locale } = useLocale();
  const { article } = content;

  switch (handle.props.mode) {
    case 'auto':
      return <div innerHTML={unsafeHTML(article.value)} />;
    case 'use':
      return <div innerHTML={unsafeHTML(article.use(articleComponents))} />;
    case 'raw':
      // The node as declared: `markdown` is its source
      return (
        <CodeBlock
          code={getIntlayer('markdown-card', locale).article.markdown}
          language="markdown"
          class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        />
      );
    case 'renderer':
      return (
        <RendererPlayground
          initialSource={content.rendererSample}
          language="markdown"
          label={content.modes.renderer.label}
          outputUrl={getDemoFrameUrl(routes.demos.markdownRenderer.href())}
        />
      );
    case 'metadata':
      return (
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {Object.entries(article.metadata).map(([field, value]) => (
            <div key={field} class="contents">
              <dt dir="ltr" class="font-mono text-xs text-neutral">
                metadata.{field}
              </dt>
              <dd>{value.value}</dd>
            </div>
          ))}
        </dl>
      );
  }
};

/** Renders the same Markdown node in every mode. Every mode is in the HTML. */
export const MarkdownDemo = (_handle: Handle) => () => {
  const content = useIntlayer('markdown-card');
  // Fields read by name, so the build can purge the unused ones
  const modeLabels: Record<RenderingMode, string> = {
    auto: content.modes.auto.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
    metadata: content.modes.metadata.label,
  };
  const modeDescriptions: Record<RenderingMode, string> = {
    auto: content.modes.auto.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
    metadata: content.modes.metadata.description,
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

/** Output of the renderer mode: the edited Markdown, compiled on the server. */
export const compileEditedMarkdown = (source: string): string =>
  compileMarkdown(source, { components: { Callout } });
