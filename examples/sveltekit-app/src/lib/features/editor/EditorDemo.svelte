<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import Panel from '../../components/ui/Panel.svelte';
import SetupSteps from '../../components/ui/SetupSteps.svelte';
import StatusDot from '../../components/ui/StatusDot.svelte';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
const EDITOR_CONFIG_SNIPPET = `auth: { applicationURL: 'http://localhost:5173' },
editor: {
  enabled: true,
  url: 'http://localhost:8000',
},`;
const readIsInsideEditor = (): boolean => window.self !== window.top;

  const content = useIntlayer('editor-card');
  const isInsideEditor = useBrowserValue(readIsInsideEditor, false);

  

</script>
<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-2 text-sm">
          <StatusDot isActive={$isInsideEditor} />
          <ContentNode node={$isInsideEditor ? $content.inEditor : $content.outsideEditor} />
        </div>
        <div class="rounded-xl border border-dashed border-border p-6">
          <div class="text-xl font-medium"><ContentNode node={$content.sample.title} /></div>
          <div class="prose-content mt-2 text-neutral">
            <ContentNode node={$content.sample.body} />
          </div>
        </div>
      </div>

      <Panel title={$content.setup.title}>
        <SetupSteps steps={[
            {
              id: 'install',
              label: $content.setup.install,
              code: 'bun add -d intlayer-editor',
              language: 'shellscript',
            },
            {
              id: 'configure',
              label: $content.setup.configure,
              code: EDITOR_CONFIG_SNIPPET,
              language: 'typescript',
            },
            {
              id: 'start',
              label: $content.setup.start,
              code: "intlayer-editor start --with 'vite dev'",
              language: 'shellscript',
            },
            { id: 'open', label: $content.setup.open },
          ]} />
      </Panel>
    </div>
