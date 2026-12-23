<script lang="ts">
import { cn } from './cn';
let props: { isActive: boolean } = $props();


</script>
<span aria-hidden="true" class={cn(
      'inline-block size-2 shrink-0 rounded-full',
      props.isActive ? 'bg-success' : 'bg-neutral/50'
    )}></span>
