<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
  import { useIntlayer } from 'svelte-intlayer';
  import { HTMLProvider, HTMLRenderer } from 'svelte-intlayer/html';
  import CodeBlock from '../../components/ui/CodeBlock.svelte';
  import CodeEditor from '../../components/ui/CodeEditor.svelte';
  import Panel from '../../components/ui/Panel.svelte';
  import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
  import TabPanel from '../../components/ui/TabPanel.svelte';
  import { createRenderer, customTags, localTags } from './renderHTML';

  const RENDERING_MODES = [
    'auto',
    'provider',
    'use',
    'raw',
    'renderer',
  ] as const;
  type RenderingMode = (typeof RENDERING_MODES)[number];

  /** The code of each rendering mode */
  const SNIPPETS: Record<RenderingMode, string> = {
    auto: '<Notice />',
    provider:
      '<HTMLProvider renderHTML={createRenderer({ Badge, PlanLink })}>\n  <Notice />\n</HTMLProvider>',
    use: '$content.notice.use({ strong, Badge })',
    raw: '$content.notice.value',
    renderer: '<HTMLRenderer value={source} />',
  };

  const content = useIntlayer('html-card');
  // An HTML node is a component: `use()` returns it with tag overrides
  const Notice = $derived($content.notice.use());
  const LocalNotice = $derived($content.notice.use(localTags));

  let source = $state<string>(
    '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>'
  );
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
          <HTMLProvider renderHTML={createRenderer()}><Notice /></HTMLProvider>
        {:else if renderingMode === 'provider'}
          <HTMLProvider renderHTML={createRenderer(customTags)}>
            <Notice />
          </HTMLProvider>
        {:else if renderingMode === 'use'}
          <HTMLProvider renderHTML={createRenderer()}>
            <LocalNotice />
          </HTMLProvider>
        {:else if renderingMode === 'raw'}
          <CodeBlock
            code={Notice.value}
            language="html"
            class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
          />
        {:else}
          <div class="grid gap-4 md:grid-cols-2">
            <CodeEditor
              value={source}
              onChange={(value) => (source = value)}
              language="html"
              label={$content.modes.renderer.label.value}
            />
            <div>
              <HTMLProvider renderHTML={createRenderer(customTags)}>
                <HTMLRenderer value={source} />
              </HTMLProvider>
            </div>
          </div>
        {/if}
      </Panel>
    </TabPanel>
  {/each}
</div>
