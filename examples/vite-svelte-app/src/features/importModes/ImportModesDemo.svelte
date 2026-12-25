<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import {useIntlayer} from 'svelte-intlayer';
import Notice from '../../components/ui/Notice.svelte';
import ModePanel from './ModePanel.svelte';
import OutsideComponent from './OutsideComponent.svelte';

const content=useIntlayer('import-modes-card');
const staticContent=useIntlayer('import-mode-static');
const dynamicContent=useIntlayer('import-mode-dynamic');
const fetchedContent=useIntlayer('import-mode-fetch');
</script>
<div class="flex flex-col gap-4">
 {#if import.meta.env.DEV}<Notice tone="warning"><ContentNode node={$content.devNotice} /></Notice>{/if}
 <div class="grid gap-4 lg:grid-cols-3">
 <ModePanel mode="static"><ContentNode node={$staticContent.description} /></ModePanel>
 <ModePanel mode="dynamic"><ContentNode node={$dynamicContent.description ?? $content.loading} /></ModePanel>
 <ModePanel mode="fetch"><ContentNode node={$fetchedContent.description ?? $content.loading} /></ModePanel>
 </div>
 <OutsideComponent/>
</div>
