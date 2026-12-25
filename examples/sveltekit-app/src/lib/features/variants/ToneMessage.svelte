<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import {untrack} from "svelte";
import { getIntlayerContext,setIntlayerContext,useIntlayer } from 'svelte-intlayer';

  let {tone}:{tone:'default'|'casual'}=$props();
 const context=getIntlayerContext();
 if(context) setIntlayerContext({...context,variant:untrack(()=>tone)});
 const message = useIntlayer('tone-message');

  

</script>
<div class="mt-3 rounded-lg border border-border p-4">
      <p class="text-sm"><ContentNode node={$message.greeting} /></p>
      <button type="button" class="mt-2 rounded-lg border border-border px-3 py-1 text-xs">
        <ContentNode node={$message.action} />
      </button>
    </div>
