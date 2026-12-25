<script lang="ts">
import ContentNode from './ContentNode.svelte';
import type {Snippet} from 'svelte';
import {cn} from './cn';
let {title, heading, class:className,children}:{title?:unknown;heading?:Snippet;class?:string;children:Snippet}=$props();
</script>
<div class={cn('rounded-xl border border-border bg-card p-4',className)}>
 {#if title || heading}
 <div class="mb-3 text-xs font-medium text-neutral">
 {#if heading}{@render heading()}{:else}<ContentNode node={title} />{/if}
 </div>
 {/if}
 {@render children()}
</div>
