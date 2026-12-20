import type { Framework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import type { CustomizationFile } from './customizationExamples';

/** The two halves of the parse-once flow, shown side by side. */
export type SSRExample = {
  /** Parses the Markdown into a serialisable AST on the server. */
  server: CustomizationFile;
  /** Renders the received AST in the browser, without re-parsing. */
  client: CustomizationFile;
};

const SAMPLE_MARKDOWN = "'## My title\\n\\nLorem Ipsum'";

/** Server half shared by frameworks without a dedicated server convention. */
const createApiRouteFile = (packageName: string): CustomizationFile => ({
  fileName: 'api/article.ts',
  lang: 'typescript',
  code: `import { parseMarkdown } from '${packageName}/markdown';

export const GET = () => {
  // Walked once, on the server
  const ast = parseMarkdown(${SAMPLE_MARKDOWN});

  return Response.json({ content: ast });
};`,
});

/**
 * Per-framework code shown by the SSR section. Code is not translated, so it
 * lives here rather than in the dictionary.
 */
export const SSR_EXAMPLES: Record<Framework, SSRExample> = {
  next: {
    server: {
      fileName: 'app/article/page.tsx',
      lang: 'tsx',
      code: `import { parseMarkdown } from 'next-intlayer/markdown';
import { Article } from './Article';

export default function Page() {
  // Walked once, in the Server Component
  const ast = parseMarkdown(${SAMPLE_MARKDOWN});

  return <Article content={ast} />;
}`,
    },
    client: {
      fileName: 'app/article/Article.tsx',
      lang: 'tsx',
      code: `'use client';

import { MarkdownRenderer } from 'next-intlayer/markdown';

export const Article = ({ content }) => (
  // No re-parsing in the browser
  <MarkdownRenderer>{content}</MarkdownRenderer>
);`,
    },
  },
  react: {
    server: {
      fileName: 'route.server.ts',
      lang: 'typescript',
      code: `import { parseMarkdown } from 'react-intlayer/markdown';

export const loader = async () => {
  // Walked once, on the server
  const ast = parseMarkdown(${SAMPLE_MARKDOWN});

  return Response.json({ content: ast });
};`,
    },
    client: {
      fileName: 'Page.tsx',
      lang: 'tsx',
      code: `import { useLoaderData } from 'react-router';
import { MarkdownRenderer } from 'react-intlayer/markdown';

export default function Page() {
  const { content } = useLoaderData();

  // No re-parsing in the browser
  return <MarkdownRenderer>{content}</MarkdownRenderer>;
}`,
    },
  },
  vue: {
    server: {
      fileName: 'server/api/article.get.ts',
      lang: 'typescript',
      code: `import { parseMarkdown } from 'vue-intlayer/markdown';

export default defineEventHandler(() => {
  // Walked once, on the server
  const ast = parseMarkdown(${SAMPLE_MARKDOWN});

  return { content: ast };
});`,
    },
    client: {
      fileName: 'pages/article.vue',
      lang: 'vue',
      code: `<script setup lang="ts">
import { MarkdownRenderer } from 'vue-intlayer/markdown';

const { data } = await useFetch('/api/article');
</script>

<template>
  <!-- No re-parsing in the browser -->
  <MarkdownRenderer :content="data.content" />
</template>`,
    },
  },
  svelte: {
    server: {
      fileName: '+page.server.ts',
      lang: 'typescript',
      code: `import { parseMarkdown } from 'svelte-intlayer/markdown';

export const load = () => {
  // Walked once, on the server
  const ast = parseMarkdown(${SAMPLE_MARKDOWN});

  return { content: ast };
};`,
    },
    client: {
      fileName: '+page.svelte',
      lang: 'svelte',
      code: `<script lang="ts">
  import { MarkdownRenderer } from 'svelte-intlayer/markdown';

  let { data } = $props();
</script>

<!-- No re-parsing in the browser -->
<MarkdownRenderer value={data.content} />`,
    },
  },
  lit: {
    server: createApiRouteFile('lit-intlayer'),
    client: {
      fileName: 'article-page.ts',
      lang: 'typescript',
      code: `import { LitElement, html } from 'lit';
import 'lit-intlayer/markdown'; // registers <intlayer-markdown-renderer>

export class ArticlePage extends LitElement {
  static properties = { content: { type: Object } };

  async connectedCallback() {
    super.connectedCallback();
    const response = await fetch('/api/article');
    this.content = (await response.json()).content;
  }

  // No re-parsing in the browser
  render() {
    return html\`<intlayer-markdown-renderer .content=\${this.content}>
    </intlayer-markdown-renderer>\`;
  }
}`,
    },
  },
  angular: {
    server: createApiRouteFile('angular-intlayer'),
    client: {
      fileName: 'article.component.ts',
      lang: 'typescript',
      code: `import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import {
  compileMarkdown,
  type ParsedMarkdown,
} from 'angular-intlayer/markdown';

@Component({
  selector: 'app-article',
  template: \`<article [innerHTML]="html()"></article>\`,
})
export class ArticleComponent {
  private article = toSignal(
    inject(HttpClient).get<{ content: ParsedMarkdown }>('/api/article')
  );

  // No re-parsing in the browser
  html = () => compileMarkdown(this.article()?.content);
}`,
    },
  },
  preact: {
    server: createApiRouteFile('preact-intlayer'),
    client: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { useEffect, useState } from 'preact/hooks';
import { MarkdownRenderer } from 'preact-intlayer/markdown';

export const Article = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    fetch('/api/article')
      .then((response) => response.json())
      .then((data) => setContent(data.content));
  }, []);

  // No re-parsing in the browser
  return content && <MarkdownRenderer>{content}</MarkdownRenderer>;
};`,
    },
  },
  solid: {
    server: {
      fileName: 'article.server.ts',
      lang: 'typescript',
      code: `'use server';

import { parseMarkdown } from 'solid-intlayer/markdown';

export const getArticle = async () =>
  // Walked once, on the server
  parseMarkdown(${SAMPLE_MARKDOWN});`,
    },
    client: {
      fileName: 'Article.tsx',
      lang: 'tsx',
      code: `import { createResource } from 'solid-js';
import { createAsync } from '@solidjs/router';
import { renderMarkdown } from 'solid-intlayer/markdown';
import { getArticle } from './article.server';

export const Article = () => {
  const ast = createAsync(() => getArticle());

  // No re-parsing in the browser
  const [content] = createResource(ast, (tree) => renderMarkdown(tree));

  return <article>{content()}</article>;
};`,
    },
  },
  vanilla: {
    server: createApiRouteFile('vanilla-intlayer'),
    client: {
      fileName: 'main.ts',
      lang: 'typescript',
      code: `import { renderMarkdown } from 'vanilla-intlayer/markdown';

const { content } = await (await fetch('/api/article')).json();

// No re-parsing in the browser
document.querySelector('#article').innerHTML = renderMarkdown(content);`,
    },
  },
};
