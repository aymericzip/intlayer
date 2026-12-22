<!-- One control of the playground, under its label (slot `label`). -->
<template>
  <div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral"><slot name="label" /></span>
    <slot />
  </div>
</template>
