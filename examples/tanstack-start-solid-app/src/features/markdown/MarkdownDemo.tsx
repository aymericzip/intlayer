import type { JSX } from '@solidjs/web';
import { useIntlayer } from 'solid-intlayer';
import { MarkdownProvider, MarkdownRenderer } from 'solid-intlayer/markdown';
import { type Component, createSignal, untrack } from 'solid-js';
import { Callout } from '../../components/markdown/Callout';
import { renderMarkdown } from '../../components/markdown/renderMarkdown';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { CodeEditor } from '../../components/ui/CodeEditor';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { TabPanel } from '../../components/ui/TabPanel';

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
  auto: '{content.article}',
  provider:
    '<MarkdownProvider renderMarkdown={renderMarkdown} components={{ h2, a, Callout }}>\n  {content.article}\n</MarkdownProvider>',
  use: '{content.article.use({ h2, blockquote })}',
  raw: '{content.article.value}',
  renderer:
    '<MarkdownRenderer dictionaryKey="markdown-card" keyPath={[]}>{markdown()}</MarkdownRenderer>',
  metadata: '{content.article.metadata.title}',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Shows a front matter value: a node as is, anything else as text. */
const toMetadataValue = (value: unknown): JSX.Element =>
  Array.isArray(value) || typeof value === 'string' || typeof value === 'number'
    ? value
    : JSON.stringify(value);

/** Components of a nested provider: they replace the ones of the app root. */
const providerComponents = {
  h2: (props: { children?: JSX.Element }) => (
    <h2 class="mb-2 text-xl font-medium text-accent">{props.children}</h2>
  ),
  a: (props: { children?: JSX.Element; href?: string }) => (
    <a
      href={props.href}
      class="text-accent underline decoration-accent/40 underline-offset-4"
    >
      {props.children}
    </a>
  ),
  Callout,
};

// Each provider needs its own node. Reusing an element moves it between tabs.
const Article: Component = () => {
  const content = useIntlayer('markdown-card');
  return <>{content.article}</>;
};

/** Renders the same Markdown node in every mode. */
export const MarkdownDemo: Component = () => {
  const content = useIntlayer('markdown-card');
  const [mode, setMode] = createSignal<RenderingMode>('auto');
  // The initial text of the editor only: read once, on purpose
  const [markdown, setMarkdown] = createSignal<string>(
    untrack(() => content.rendererSample.value)
  );

  const modeLabels: Record<RenderingMode, () => JSX.Element> = {
    auto: () => content.modes.auto.label,
    provider: () => content.modes.provider.label,
    use: () => content.modes.use.label,
    raw: () => content.modes.raw.label,
    renderer: () => content.modes.renderer.label,
    metadata: () => content.modes.metadata.label,
  };
  const modeDescriptions: Record<RenderingMode, () => JSX.Element> = {
    auto: () => content.modes.auto.description,
    provider: () => content.modes.provider.description,
    use: () => content.modes.use.description,
    raw: () => content.modes.raw.description,
    renderer: () => content.modes.renderer.description,
    metadata: () => content.modes.metadata.description,
  };

  const renderOutput = (renderingMode: RenderingMode): JSX.Element => {
    switch (renderingMode) {
      case 'auto':
        return content.article;
      case 'provider':
        return (
          <MarkdownProvider
            renderMarkdown={renderMarkdown}
            components={providerComponents}
          >
            <Article />
          </MarkdownProvider>
        );
      case 'use':
        return content.article.use({
          h2: ({ children }) => (
            <h2 class="mb-2 font-mono text-lg text-accent">{children}</h2>
          ),
          blockquote: ({ children }) => (
            <blockquote class="my-3 rounded-lg bg-foreground px-4 py-3 text-background">
              {children}
            </blockquote>
          ),
        });
      case 'raw':
        return (
          <CodeBlock
            code={content.article.value}
            language="markdown"
            class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        );
      case 'renderer':
        return (
          <div class="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={markdown()}
              onChange={setMarkdown}
              language="markdown"
              label={content.modes.renderer.label.value}
            />
            <MarkdownRenderer dictionaryKey="markdown-card" keyPath={[]}>
              {markdown()}
            </MarkdownRenderer>
          </div>
        );
      case 'metadata':
        return (
          <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {Object.entries(
              isRecord(content.article.metadata) ? content.article.metadata : {}
            ).map(([field, value]) => (
              <div class="contents">
                <dt class="font-mono text-xs text-neutral">metadata.{field}</dt>
                <dd>{toMetadataValue(value)}</dd>
              </div>
            ))}
          </dl>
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
