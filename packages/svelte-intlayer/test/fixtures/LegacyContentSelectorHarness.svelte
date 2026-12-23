<script lang="ts">
// Legacy mode on purpose: its default slot content reaches the runes selector as `children`
import ContentSelector from '../../src/editor/ContentSelector.svelte';

export let dictionaryKey: string;
</script>

<ContentSelector {dictionaryKey} keyPath={[]}><b>legacy child</b></ContentSelector>
