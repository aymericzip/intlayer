import type { CodeBlockProps } from '@intlayer/design-system/ide';
import type { Framework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';

/** One file of a customization example. */
export type CustomizationFile = {
  fileName: string;
  lang: CodeBlockProps['lang'];
  code: string;
};

/** The two scopes of a Markdown override, shown side by side. */
export type CustomizationExample = {
  /** Components declared once, for every Markdown node of the app. */
  global: CustomizationFile;
  /** Components overriding a single node with `.use()`. */
  local: CustomizationFile;
};

/**
 * Per-framework code shown by the customization section. Code is not
 * translated, so it lives here rather than in the dictionary.
 */
export const CUSTOMIZATION_EXAMPLES: Record<Framework, CustomizationExample> = {
  next: {
    global: {
      fileName: 'AppProvider.tsx',
      lang: 'tsx',
      code: `'use client';

import { MarkdownProvider } from 'next-intlayer/markdown';

export const AppProvider = ({ children }) => (
  <MarkdownProvider
    components={{
      h1: ({ children }) => <h1 className="text-3xl">{children}</h1>,
      MyButton: (props) => <button {...props} />, // MDX component
    }}
  >
    {children}
  </MarkdownProvider>
);`,
    },
    local: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { useIntlayer } from 'next-intlayer';

export const Article = () => {
  const { body } = useIntlayer('article');

  // Overrides the provider, for this node only
  return body.use({
    h1: ({ children }) => <h1 className="text-primary">{children}</h1>,
  });
};`,
    },
  },
  react: {
    global: {
      fileName: 'AppProvider.tsx',
      lang: 'tsx',
      code: `import { MarkdownProvider } from 'react-intlayer/markdown';

export const AppProvider = ({ children }) => (
  <MarkdownProvider
    components={{
      h1: ({ children }) => <h1 className="text-3xl">{children}</h1>,
      MyButton: (props) => <button {...props} />, // MDX component
    }}
  >
    {children}
  </MarkdownProvider>
);`,
    },
    local: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { useIntlayer } from 'react-intlayer';

export const Article = () => {
  const { body } = useIntlayer('article');

  // Overrides the provider, for this node only
  return body.use({
    h1: ({ children }) => <h1 className="text-primary">{children}</h1>,
  });
};`,
    },
  },
  vue: {
    global: {
      fileName: 'main.ts',
      lang: 'typescript',
      code: `import { createApp, h } from 'vue';
import { intlayer } from 'vue-intlayer';
import { intlayerMarkdown } from 'vue-intlayer/markdown';
import App from './App.vue';

const app = createApp(App);

app.use(intlayer);
app.use(intlayerMarkdown, {
  components: {
    h1: (props) => h('h1', { class: 'text-3xl' }, props.children),
    MyButton: (props) => h('button', props), // MDX component
  },
});

app.mount('#app');`,
    },
    local: {
      fileName: 'Article.vue',
      lang: 'vue',
      code: `<script setup lang="ts">
import { h } from 'vue';
import { useIntlayer } from 'vue-intlayer';

const { body } = useIntlayer('article');
</script>

<template>
  <!-- Overrides the plugin, for this node only -->
  <component
    :is="
      body.use({
        h1: (props) => h('h1', { class: 'text-primary' }, props.children),
      })
    "
  />
</template>`,
    },
  },
  svelte: {
    global: {
      fileName: 'AppProvider.svelte',
      lang: 'svelte',
      code: `<script lang="ts">
  import { MarkdownProvider } from 'svelte-intlayer/markdown';
  import Heading from './Heading.svelte';
  import MyButton from './MyButton.svelte';

  let { children } = $props();
</script>

<!-- MyButton is an MDX component -->
<MarkdownProvider components={{ h1: Heading, MyButton }}>
  {@render children()}
</MarkdownProvider>`,
    },
    local: {
      fileName: 'Article.svelte',
      lang: 'svelte',
      code: `<script lang="ts">
  import { useIntlayer } from 'svelte-intlayer';
  import Title from './Title.svelte';

  const content = useIntlayer('article');
</script>

<!-- Overrides the provider, for this node only -->
{@html $content.body.use({ h1: Title })}`,
    },
  },
  lit: {
    global: {
      fileName: 'main.ts',
      lang: 'typescript',
      code: `import { installIntlayer } from 'lit-intlayer';
import { installIntlayerMarkdown } from 'lit-intlayer/markdown';

installIntlayer();

// Used by <intlayer-markdown-renderer> and useMarkdownRenderer()
installIntlayerMarkdown({
  components: {
    h1: ({ children }) => \`<h1 class="text-3xl">\${children}</h1>\`,
  },
});`,
    },
    local: {
      fileName: 'app-article.ts',
      lang: 'typescript',
      code: `import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { useIntlayer } from 'lit-intlayer';

@customElement('app-article')
export class AppArticle extends LitElement {
  private content = useIntlayer('article').observe(this);

  override render() {
    // Overrides the tags of this node only
    return html\`\${unsafeHTML(
      this.content.body.use({
        h1: ({ children }) => \`<h1 class="text-primary">\${children}</h1>\`,
      })
    )}\`;
  }
}`,
    },
  },
  angular: {
    global: {
      fileName: 'app.config.ts',
      lang: 'typescript',
      code: `import type { ApplicationConfig } from '@angular/core';
import { provideIntlayer } from 'angular-intlayer';
import { provideIntlayerMarkdownComponents } from 'angular-intlayer/markdown';

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(),
    // Rendered by useTrustedHTML()
    provideIntlayerMarkdownComponents({
      h1: ({ children }) => \`<h1 class="text-3xl">\${children}</h1>\`,
    }),
  ],
};`,
    },
    local: {
      fileName: 'article.component.ts',
      lang: 'typescript',
      code: `import { Component, computed } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import { useTrustedHTML } from 'angular-intlayer/markdown';

@Component({
  selector: 'app-article',
  template: \`<article [innerHTML]="renderHTML(body())"></article>\`,
})
export class ArticleComponent {
  content = useIntlayer('article');
  renderHTML = useTrustedHTML();

  // Overrides the provider, for this node only
  body = computed(() =>
    this.content().body.use({ h1: { class: 'text-primary' } })
  );
}`,
    },
  },
  preact: {
    global: {
      fileName: 'AppProvider.tsx',
      lang: 'tsx',
      code: `import { MarkdownProvider } from 'preact-intlayer/markdown';

export const AppProvider = ({ children }) => (
  <MarkdownProvider
    components={{
      h1: ({ children }) => <h1 className="text-3xl">{children}</h1>,
      MyButton: (props) => <button {...props} />, // MDX component
    }}
  >
    {children}
  </MarkdownProvider>
);`,
    },
    local: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { useIntlayer } from 'preact-intlayer';

export const Article = () => {
  const { body } = useIntlayer('article');

  // Overrides the provider, for this node only
  return body.use({
    h1: ({ children }) => <h1 className="text-primary">{children}</h1>,
  });
};`,
    },
  },
  solid: {
    global: {
      fileName: 'AppProvider.tsx',
      lang: 'tsx',
      code: `import { MarkdownProvider } from 'solid-intlayer/markdown';

export const AppProvider = (props) => (
  <MarkdownProvider
    components={{
      h1: (props) => <h1 class="text-3xl">{props.children}</h1>,
      MyButton: (props) => <button {...props} />, // MDX component
    }}
  >
    {props.children}
  </MarkdownProvider>
);`,
    },
    local: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { useIntlayer } from 'solid-intlayer';

export const Article = () => {
  const content = useIntlayer('article');

  // Overrides the provider, for this node only
  return content.body.use({
    h1: (props) => <h1 class="text-primary">{props.children}</h1>,
  });
};`,
    },
  },
  vanilla: {
    global: {
      fileName: 'main.ts',
      lang: 'typescript',
      code: `import { installIntlayer } from 'vanilla-intlayer';
import { installIntlayerMarkdown } from 'vanilla-intlayer/markdown';

installIntlayer();

// Used by useMarkdownRenderer()
installIntlayerMarkdown({
  components: {
    h1: ({ children }) => \`<h1 class="text-3xl">\${children}</h1>\`,
  },
});`,
    },
    local: {
      fileName: 'article.ts',
      lang: 'typescript',
      code: `import { useIntlayer } from 'vanilla-intlayer';

const article = document.querySelector('#article')!;

const render = ({ body }) => {
  // Overrides the tags of this node only
  article.innerHTML = body.use({
    h1: ({ children }) => \`<h1 class="text-primary">\${children}</h1>\`,
  });
};

// First render, then again on every locale change
render(useIntlayer('article').onChange(render));`,
    },
  },
};
