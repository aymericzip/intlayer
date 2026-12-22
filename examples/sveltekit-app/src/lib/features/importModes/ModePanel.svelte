<script lang="ts">
import type {Snippet} from 'svelte';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import RequestList from './RequestList.svelte';
let {mode,children}:{mode:'static'|'dynamic'|'fetch';children:Snippet}=$props();
</script>
<Panel>
{#snippet heading()}<CodeBlock inline language="typescript" code={`importMode: '${mode}'`}/>{/snippet}
<p class="text-sm">{@render children()}</p>
<RequestList dictionaryKey={`import-mode-${mode}`}/>
</Panel>
