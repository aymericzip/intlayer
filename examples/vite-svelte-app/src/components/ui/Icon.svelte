<script lang="ts">
import type {SVGAttributes} from 'svelte/elements';
import svelteMark from '../../assets/svelte.svg';
type IconName='ArrowUpRightIcon'|'SunIcon'|'MoonIcon'|'GlobeIcon'|'ChevronDownIcon'|'CheckIcon'|'CopyIcon'|'ArrowRightIcon'|'InfoIcon'|'IntlayerMark'|'SvelteMark';
let {name,class:className,...attributes}:SVGAttributes<SVGSVGElement>&{name:IconName}=$props();
</script>
{#if name==='SvelteMark'}<img src={svelteMark} width={16} height={16} alt="" />
{:else if name==='IntlayerMark'}<svg
    viewBox="0 0 480 448"
    width={18}
    height={17}
    fill="currentColor"
    aria-hidden="true"
    {...attributes}
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>
{:else}
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={[name.startsWith('Arrow') && 'rtl:-scale-x-100',className]} {...attributes}>
{#if name==='ArrowUpRightIcon'}    <path d="M7 17 17 7M7 7h10v10" />
  {:else if name==='SunIcon'}    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  {:else if name==='MoonIcon'}    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  {:else if name==='GlobeIcon'}    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  {:else if name==='ChevronDownIcon'}    <path d="m6 9 6 6 6-6" />
  {:else if name==='CheckIcon'}    <path d="M20 6 9 17l-5-5" />
  {:else if name==='CopyIcon'}    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  {:else if name==='ArrowRightIcon'}    <path d="M5 12h14M13 6l6 6-6 6" />
  {:else if name==='InfoIcon'}    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  {/if}</svg>{/if}