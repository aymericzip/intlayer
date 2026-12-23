<script lang="ts">
import type { Dictionary } from '@intlayer/types/dictionary';
import { useDictionary } from '../../src/client/useDictionary';

const { dictionary }: { dictionary: Dictionary } = $props();
const content = useDictionary(dictionary);
</script>

<p>{$content.title}</p>
