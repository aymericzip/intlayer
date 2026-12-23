<!-- One fact of the current locale: its label (slot `label`), then its value. -->
<template>
  <div
    class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0"
  >
    <dt class="text-sm text-neutral"><slot name="label" /></dt>
    <dd class="text-end font-mono text-sm"><slot /></dd>
  </div>
</template>
