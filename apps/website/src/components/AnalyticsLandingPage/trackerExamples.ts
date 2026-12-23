import type { CodeBlockProps } from '@intlayer/design-system/ide';
import type { Framework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';

type TrackerExample = {
  fileName: string;
  lang: CodeBlockProps['lang'];
  code: string;
};

/** Button tracked with a React-like component. */
const getJSXExample = (packageName: string, directive = ''): string =>
  `${directive}import { useTracker } from '${packageName}/analytics';

export const CTAButton = () => {
  const { track } = useTracker();

  return (
    <button onClick={() => track('cta_click')}>
      Get started
    </button>
  );
};`;

/** The same goal in each framework, from the documentation of the packages. */
export const TRACKER_EXAMPLES: Record<Framework, TrackerExample> = {
  next: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: getJSXExample('next-intlayer', "'use client';\n\n"),
  },
  react: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: getJSXExample('react-intlayer'),
  },
  vue: {
    fileName: 'CTAButton.vue',
    lang: 'vue',
    code: `<script setup lang="ts">
import { useTracker } from 'vue-intlayer/analytics';

const { track } = useTracker();
</script>

<template>
  <button @click="track('cta_click')">Get started</button>
</template>`,
  },
  svelte: {
    fileName: 'CTAButton.svelte',
    lang: 'svelte',
    code: `<script lang="ts">
  import { useTracker } from 'svelte-intlayer/analytics';

  const { track } = useTracker();
</script>

<button onclick={() => track('cta_click')}>Get started</button>`,
  },
  lit: {
    fileName: 'cta-button.ts',
    lang: 'typescript',
    code: `import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { useTracker } from 'lit-intlayer/analytics';

const { track } = useTracker();

@customElement('cta-button')
export class CTAButton extends LitElement {
  render() {
    return html\`<button @click=\${() => track('cta_click')}>
      Get started
    </button>\`;
  }
}`,
  },
  angular: {
    fileName: 'cta-button.component.ts',
    lang: 'typescript',
    code: `import { Component } from '@angular/core';
import { useTracker } from 'angular-intlayer/analytics';

@Component({
  selector: 'app-cta-button',
  template: \`<button (click)="tracker.track('cta_click')">
    Get started
  </button>\`,
})
export class CTAButtonComponent {
  tracker = useTracker();
}`,
  },
  preact: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: getJSXExample('preact-intlayer'),
  },
  solid: {
    fileName: 'CTAButton.tsx',
    lang: 'tsx',
    code: getJSXExample('solid-intlayer'),
  },
  vanilla: {
    fileName: 'main.ts',
    lang: 'typescript',
    code: `import { useTracker } from 'vanilla-intlayer/analytics';

const { track } = useTracker();
const button = document.querySelector('#cta');

button?.addEventListener('click', () => track('cta_click'));`,
  },
};
