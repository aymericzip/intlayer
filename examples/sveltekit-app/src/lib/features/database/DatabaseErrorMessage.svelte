<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { isDatabaseError } from '@intlayer/db';
import { useIntlayer } from 'svelte-intlayer';
import Notice from '../../components/ui/Notice.svelte';
let props: { error: unknown } = $props();

  const content = useIntlayer('database-demo');

  

</script>
<Notice tone="error">
      {#if isDatabaseError(props.error)}
          <code dir="ltr" class="font-mono">
            {props.error.code}
          </code>{' '}
          {props.error.message}
        {:else}{String(props.error)}{/if}
      {#if !isDatabaseError(props.error, 'SERVER_ONLY')}<div class="mt-1 text-xs text-neutral"><ContentNode node={$content.errorHint} /></div>{/if}
    </Notice>
