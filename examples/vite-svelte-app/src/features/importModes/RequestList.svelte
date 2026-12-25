<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import { type RequestMatcher } from './useDictionaryRequests.svelte';
import { useDictionaryRequests } from './useDictionaryRequests.svelte';
const GROUPED_LOCALE_CHUNK = /\/intlayer-[^/]+-[a-z]{2}(-[A-Z]{2})?-[^/]+\.js$/;
const REQUEST_MATCHERS: Record<
  'import-mode-static' | 'import-mode-dynamic' | 'import-mode-fetch',
  RequestMatcher
> = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) =>
    path.includes('import-mode-dynamic') ||
    (GROUPED_LOCALE_CHUNK.test(path) && !path.includes('import-mode-fetch')),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
};
type ModeDictionaryKey = keyof typeof REQUEST_MATCHERS;
let props: { dictionaryKey: ModeDictionaryKey } = $props();

  const dictionary = useIntlayer('import-modes-card');
const { requests, noRequest } = $derived($dictionary);
  const requestPaths = useDictionaryRequests(
    (path)=>REQUEST_MATCHERS[props.dictionaryKey](path)
  );

  

</script>
<div class="mt-4 border-t border-border pt-3">
      <div class="mb-1.5 text-xs text-neutral"><ContentNode node={requests} /></div>
      {#if requestPaths().length === 0}<div class="text-xs text-neutral"><ContentNode node={noRequest} /></div>{:else}<ul class="space-y-1 font-mono text-xs">
          {#each requestPaths() as path}<li class="wrap-break-word">GET {path}</li>{/each}
        </ul>{/if}
    </div>
