import type { FrameworkFile, StoryFileEntry } from '../frameworkFiles';

/** Component reading the flag. */
const CHECKOUT_FILE: FrameworkFile = {
  next: {
    path: 'src/components/Checkout.tsx',
    lang: 'tsx',
    code: `'use client';

import { useFlag } from 'next-intlayer/flags';

// In a server component: getFlag('new-checkout')
export const Checkout = () => {
  const isNewCheckout = useFlag('new-checkout'); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};`,
  },
  react: {
    path: 'src/Checkout.tsx',
    lang: 'tsx',
    code: `import { useFlag } from 'react-intlayer/flags';

export const Checkout = () => {
  const isNewCheckout = useFlag('new-checkout'); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};`,
  },
  vue: {
    path: 'src/components/Checkout.vue',
    lang: 'vue',
    code: `<script setup lang="ts">
import { useFlag } from 'vue-intlayer/flags';

const isNewCheckout = useFlag('new-checkout'); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>`,
  },
  svelte: {
    path: 'src/lib/Checkout.svelte',
    lang: 'svelte',
    code: `<script lang="ts">
  import { useFlag } from 'svelte-intlayer/flags';

  const isNewCheckout = useFlag('new-checkout'); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}`,
  },
  lit: {
    path: 'src/checkout-page.ts',
    lang: 'typescript',
    code: `import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { useFlag } from 'lit-intlayer/flags';

@customElement('checkout-page')
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, 'new-checkout'); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html\`<new-checkout></new-checkout>\`
      : html\`<legacy-checkout></legacy-checkout>\`;
  }
}`,
  },
  angular: {
    path: 'src/app/checkout.component.ts',
    lang: 'typescript',
    code: `import { Component } from '@angular/core';
import { useFlag } from 'angular-intlayer/flags';

@Component({
  selector: 'app-checkout',
  template: \`
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  \`,
})
export class CheckoutComponent {
  isNewCheckout = useFlag('new-checkout'); // Signal<boolean>
}`,
  },
  preact: {
    path: 'src/Checkout.tsx',
    lang: 'tsx',
    code: `import { useFlag } from 'preact-intlayer/flags';

export const Checkout = () => {
  const isNewCheckout = useFlag('new-checkout'); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};`,
  },
  solid: {
    path: 'src/Checkout.tsx',
    lang: 'tsx',
    code: `import { Show } from 'solid-js';
import { useFlag } from 'solid-intlayer/flags';

export const Checkout = () => {
  const isNewCheckout = useFlag('new-checkout'); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};`,
  },
  vanilla: {
    path: 'src/main.ts',
    lang: 'typescript',
    code: `import { useFlag } from 'vanilla-intlayer/flags';

const newCheckout = useFlag('new-checkout');
const checkout = document.querySelector('#checkout');

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle('checkout--new', isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);`,
  },
};

/** Files opened in the IDE of the feature flags story. */
export const FEATURE_FLAGS_FILES: readonly StoryFileEntry[] = [
  {
    path: 'intlayer.config.ts',
    lang: 'typescript',
    code: `import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  flags: {
    'new-checkout': { type: 'boolean', default: false },
    'pricing-layout': {
      type: 'string',
      values: ['grid', 'list'],
      default: 'grid',
      description: 'Layout of the pricing page',
    },
  },
};

export default config;`,
  },
  CHECKOUT_FILE,
];
