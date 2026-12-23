import type { FrameworkFile, StoryFileEntry } from '../frameworkFiles';

/** Button recording the goal of the experiment. */
const CTA_BUTTON_FILE: FrameworkFile = {
  next: {
    path: 'src/CTAButton.tsx',
    lang: 'tsx',
    code: `'use client';

import { useTracker } from 'next-intlayer/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return <button onClick={() => track('cta_click')}>Shop now</button>;
};`,
  },
  react: {
    path: 'src/CTAButton.tsx',
    lang: 'tsx',
    code: `import { useTracker } from 'react-intlayer/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return <button onClick={() => track('cta_click')}>Shop now</button>;
};`,
  },
  vue: {
    path: 'src/components/CTAButton.vue',
    lang: 'vue',
    code: `<script setup lang="ts">
import { useTracker } from 'vue-intlayer/analytics';

const { track } = useTracker();
</script>

<template>
  <button @click="track('cta_click')">Shop now</button>
</template>`,
  },
  svelte: {
    path: 'src/lib/CTAButton.svelte',
    lang: 'svelte',
    code: `<script lang="ts">
  import { useTracker } from 'svelte-intlayer/analytics';

  const { track } = useTracker();
</script>

<button onclick={() => track('cta_click')}>Shop now</button>`,
  },
  lit: {
    path: 'src/cta-button.ts',
    lang: 'typescript',
    code: `import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { useTracker } from 'lit-intlayer/analytics';

const { track } = useTracker();

@customElement('cta-button')
export class CTAButton extends LitElement {
  render() {
    return html\`
      <button @click=\${() => track('cta_click')}>Shop now</button>
    \`;
  }
}`,
  },
  angular: {
    path: 'src/app/cta-button.component.ts',
    lang: 'typescript',
    code: `import { Component } from '@angular/core';
import { useTracker } from 'angular-intlayer/analytics';

@Component({
  selector: 'app-cta-button',
  template: \`
    <button (click)="tracker.track('cta_click')">Shop now</button>
  \`,
})
export class CTAButtonComponent {
  tracker = useTracker();
}`,
  },
  preact: {
    path: 'src/CTAButton.tsx',
    lang: 'tsx',
    code: `import { useTracker } from 'preact-intlayer/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return <button onClick={() => track('cta_click')}>Shop now</button>;
};`,
  },
  solid: {
    path: 'src/CTAButton.tsx',
    lang: 'tsx',
    code: `import { useTracker } from 'solid-intlayer/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return <button onClick={() => track('cta_click')}>Shop now</button>;
};`,
  },
  vanilla: {
    path: 'src/main.ts',
    lang: 'typescript',
    code: `import { useTracker } from 'vanilla-intlayer/analytics';

const { track } = useTracker();
const button = document.querySelector('#cta');

button?.addEventListener('click', () => track('cta_click'));`,
  },
};

/** Files opened in the IDE of the A/B testing story. */
export const AB_TESTING_FILES: readonly StoryFileEntry[] = [
  {
    path: 'src/hero-banner.black-friday.content.ts',
    lang: 'typescript',
    code: `import { t, type Dictionary } from 'intlayer';

const heroBannerBlackFriday = {
  key: 'hero-banner',
  variant: 'black_friday',
  content: {
    // The other texts come from the default hero-banner file
    headline: t({
      en: '50% off, today only',
      fr: '-50 %, aujourd’hui seulement',
    }),
  },
} satisfies Dictionary;

export default heroBannerBlackFriday;`,
  },
  {
    path: 'intlayer.config.ts',
    lang: 'typescript',
    code: `import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  flags: {
    'hero-copy': {
      type: 'string',
      values: ['default', 'black_friday'],
      default: 'default',
    },
  },
  experiments: {
    'hero-copy': {
      flag: 'hero-copy',
      dictionaries: ['hero-banner'],
      rules: [
        {
          kind: 'experiment',
          arms: [{ value: 'default' }, { value: 'black_friday' }],
        },
      ],
    },
  },
};

export default config;`,
  },
  CTA_BUTTON_FILE,
];
