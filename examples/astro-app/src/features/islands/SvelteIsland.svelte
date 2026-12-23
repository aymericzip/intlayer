<script lang="ts">
  import type { LocalesValues } from 'intlayer';
  import { untrack } from 'svelte';
  import { setupIntlayer, useIntlayer } from 'svelte-intlayer';
  import {
    ISLAND_BUTTON_CLASS_NAME,
    ISLAND_CLASS_NAME,
  } from './islandClassNames';

  const { locale }: { locale: LocalesValues } = $props();

  // Root of the island: its context takes the locale of the page
  setupIntlayer(untrack(() => locale));

  const content = useIntlayer('islands-demo');
  let count = $state(0);
</script>

<div class={ISLAND_CLASS_NAME}>
  <span>{$content.counter({ count })}</span>
  <button
    type="button"
    class={ISLAND_BUTTON_CLASS_NAME}
    onclick={() => (count += 1)}
  >
    {$content.increment}
  </button>
</div>
