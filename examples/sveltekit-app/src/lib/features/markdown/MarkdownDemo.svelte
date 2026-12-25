<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
  import { getMarkdownMetadata } from '@intlayer/core/markdown';
  import { useIntlayer } from 'svelte-intlayer';
  import {
    MarkdownProvider,
    MarkdownRenderer,
  } from 'svelte-intlayer/markdown';
  import {
    localComponents,
    providerComponents,
  } from '../../components/markdown/renderMarkdown';
  import CodeBlock from '../../components/ui/CodeBlock.svelte';
  import CodeEditor from '../../components/ui/CodeEditor.svelte';
  import Panel from '../../components/ui/Panel.svelte';
  import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
  import TabPanel from '../../components/ui/TabPanel.svelte';

  const RENDERING_MODES = [
    'auto',
    'provider',
    'use',
    'raw',
    'renderer',
    'metadata',
  ] as const;
  type RenderingMode = (typeof RENDERING_MODES)[number];

  /** The code of each rendering mode */
  const SNIPPETS: Record<RenderingMode, string> = {
    auto: '<MarkdownRenderer value={$content.article.value} />',
    provider:
      '<MarkdownProvider components={{ h2, a, Callout }}>\n  <MarkdownRenderer value={$content.article.value} />\n</MarkdownProvider>',
    use: '$content.article.use({ h2, blockquote })',
    raw: '$content.article.value',
    renderer: '<MarkdownRenderer value={source} />',
    metadata: '$content.article.metadata.title',
  };

  const content = useIntlayer('markdown-card');
  const article = $derived($content.article);
  // A Markdown node is a component: `use()` returns it with tag overrides
  const LocalArticle = $derived(article.use(localComponents));
  const metadata = $derived(
    getMarkdownMetadata<Record<string, unknown>>(article.value)
  );

  let source = $state<string>($content.rendererSample.value);
  let mode = $state<RenderingMode>('auto');
</script>

<div class="flex flex-col gap-4">
  <SegmentedControl
    label={$content.modeLabel.value}
    value={mode}
    onChange={(value) => (mode = value)}
    options={RENDERING_MODES.map((value) => ({
      value,
      label: $content.modes[value].label,
    }))}
  />
  {#each RENDERING_MODES as renderingMode (renderingMode)}
    <TabPanel isActive={renderingMode === mode} class="flex flex-col gap-4">
      <p class="text-sm leading-relaxed text-neutral">
        <ContentNode node={$content.modes[renderingMode].description} />
      </p>
      <CodeBlock
        code={SNIPPETS[renderingMode]}
        language="svelte"
        class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
      />
      <Panel class="prose-content">
        {#if renderingMode === 'auto'}
          <MarkdownRenderer value={article.value} />
        {:else if renderingMode === 'provider'}
          <MarkdownProvider components={providerComponents}>
            <MarkdownRenderer value={article.value} />
          </MarkdownProvider>
        {:else if renderingMode === 'use'}
          <LocalArticle />
        {:else if renderingMode === 'metadata'}
          <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {#each Object.entries(metadata) as [field, value] (field)}
              <div class="contents">
                <dt class="font-mono text-xs text-neutral">
                  metadata.{field}
                </dt>
                <dd>{String(value)}</dd>
              </div>
            {/each}
          </dl>
        {:else if renderingMode === 'raw'}
          <CodeBlock
            code={article.value}
            language="markdown"
            class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        {:else}
          <div class="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={source}
              onChange={(value) => (source = value)}
              language="markdown"
              label={$content.modes.renderer.label.value}
            />
            <div><MarkdownRenderer value={source} /></div>
          </div>
        {/if}
      </Panel>
    </TabPanel>
  {/each}
</div>
