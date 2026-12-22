import { type FC, isValidElement, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MarkdownProvider, MarkdownRenderer } from 'react-intlayer/markdown';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { Callout } from '../../components/markdown/Callout';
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
    '<MarkdownProvider components={{ h2, a, Callout }}>\n  {content.article}\n</MarkdownProvider>',
  use: '{content.article.use({ h2, blockquote })}',
  raw: '{content.article.value}',
  renderer: '<MarkdownRenderer>{markdown}</MarkdownRenderer>',
  metadata: '{content.article.metadata.title}',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Shows a front matter value: a node as is, anything else as text. */
const toReactNode = (value: unknown): ReactNode =>
  isValidElement(value) ||
  typeof value === 'string' ||
  typeof value === 'number'
    ? value
    : JSON.stringify(value);

/** Components of a nested provider: they replace the ones of the app root. */
const providerComponents = {
  h2: ({ children }: { children?: ReactNode }) => (
    <h2 className="mb-2 text-xl font-medium text-accent">{children}</h2>
  ),
  a: ({ children, href }: { children?: ReactNode; href?: string }) => (
    <a
      href={href}
      className="text-accent underline decoration-accent/40 underline-offset-4"
    >
      {children}
    </a>
  ),
  Callout,
};

/** Renders the same Markdown node in every mode. */
const MarkdownDemoContent: FC = () => {
  const content = useIntlayer('markdown-card');
  const [mode, setMode] = useState<RenderingMode>('auto');
  const [markdown, setMarkdown] = useState<string>(
    content.rendererSample.value
  );
  const article = content.article;

  const modeLabels: Record<RenderingMode, ReactNode> = {
    auto: content.modes.auto.label,
    provider: content.modes.provider.label,
    use: content.modes.use.label,
    raw: content.modes.raw.label,
    renderer: content.modes.renderer.label,
    metadata: content.modes.metadata.label,
  };
  const modeDescriptions: Record<RenderingMode, ReactNode> = {
    auto: content.modes.auto.description,
    provider: content.modes.provider.description,
    use: content.modes.use.description,
    raw: content.modes.raw.description,
    renderer: content.modes.renderer.description,
    metadata: content.modes.metadata.description,
  };

  const renderOutput = (renderingMode: RenderingMode): ReactNode => {
    switch (renderingMode) {
      case 'auto':
        return article;
      case 'provider':
        return (
          <MarkdownProvider components={providerComponents}>
            {article}
          </MarkdownProvider>
        );
      case 'use':
        return article.use({
          h2: ({ children }) => (
            <h2 className="mb-2 font-mono text-lg text-accent">{children}</h2>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-3 rounded-lg bg-foreground px-4 py-3 text-background">
              {children}
            </blockquote>
          ),
        });
      case 'raw':
        return (
          <CodeBlock
            code={article.value}
            language="markdown"
            className="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        );
      case 'renderer':
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={markdown}
              onChange={setMarkdown}
              language="markdown"
              label={content.modes.renderer.label.value}
            />
            <MarkdownRenderer>{markdown}</MarkdownRenderer>
          </div>
        );
      case 'metadata':
        return (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {Object.entries(
              isRecord(article.metadata) ? article.metadata : {}
            ).map(([field, value]) => (
              <div key={field} className="contents">
                <dt className="font-mono text-xs text-neutral">
                  metadata.{field}
                </dt>
                <dd>{toReactNode(value)}</dd>
              </div>
            ))}
          </dl>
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

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const MarkdownDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    {/* Components available to every Markdown node of the island (MDX) */}
    <MarkdownProvider components={{ Callout }}>
      <MarkdownDemoContent />
    </MarkdownProvider>
  </IntlayerIsland>
);
