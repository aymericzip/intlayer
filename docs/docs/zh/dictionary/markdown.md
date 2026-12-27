---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer 中的 Markdown 内容"
description: "使用 md() 或 .content.md 文件在 Intlayer 中声明翻译后的 Markdown，并在任意框架中用自己的组件渲染。"
keywords:
  - Markdown
  - 国际化
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
  - Remix
  - Astro
slugs:
  - doc
  - concept
  - content
  - markdown
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Angular: render nodes with `useTrustedHTML` to keep custom tags"
  - version: 8.11.0
    date: 2026-05-28
    changes: "允许为 SSR / 注水（hydration）预解析 Markdown AST"
  - version: 8.10.0
    date: 2026-05-19
    changes: "添加对 `.content.md` 文件的支持"
  - version: 8.5.0
    date: 2026-03-24
    changes: "添加 `intlayerMarkdown` 插件对象；使用 `app.use(intlayerMarkdown)` 代替 `app.use(installIntlayerMarkdown)`。将导入从 `{{framework}}-intlayer` 移动到 `{{framework}}-intlayer/markdown`"
  - version: 8.0.0
    date: 2026-01-22
    changes: "添加 MarkdownRenderer / useMarkdownRenderer / renderMarkdown 实用程序和 forceInline 选项。Markdown 内容的自动装饰，MDX 和 SSR 支持"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# Markdown / 富文本内容

Intlayer 支持用 Markdown 编写的富文本，适用于博客、文章等内容。

## 声明 Markdown 内容

可以用 `md` 函数、`.content.md` 文件声明 Markdown；启用 `contentAutoTransformation` 时，也可以直接使用包含 Markdown 语法的普通字符串。

<Tabs>
  <Tab label=".content.md" value=".content.md">

    从 `8.10.0` 版本开始，您可以在 `.content.md` 文件中直接声明 Markdown 内容。Intlayer 会自动检测并解析 Markdown 内容。

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: 我的内容
    locale: en
    ---

    # 我的内容

    这里是一个 Markdown 内容示例
    ```

    可选的 front-matter 字段 `locale` 用于设置内容的语言环境。省略时使用默认语言环境；当某个语言环境没有翻译时，也会回退到默认语言环境。

    文件结构示例：

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    您可以在 front-matter 中添加任何在[字典定义](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)中定义的属性。

  </Tab>
  <Tab label="手动包装" value="manual-wrapping">
    使用 `md` 函数显式声明 Markdown 内容。如果您想确保即使字符串不包含明显的语法也被视为 Markdown，这将非常有用。

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## 我的标题 \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="外部文件" value="external-files">
    使用 `file` 函数直接导入 `.md` 文件。

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          zh: md(file("./myMarkdown.zh.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="自动检测" value="automatic-detection">
    如果字符串包含常见的 Markdown 指示符（如标题、列表、链接等），Intlayer 会自动转换它。

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // 启用 Markdown 内容的自动检测 - 可以在 intlayer.config.ts 中全局设置
      content: {
        myMarkdownContent: "## 我的标题 \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## 渲染 Markdown

Intlayer 提供两种独立的方式来渲染 Markdown：

1. **通过 `useIntlayer`**
   Intlayer 会自动将 `md` 节点转换为框架的原生输出（JSX，VNode，HTML 字符串）。
   - Frontmatter 被解析并作为 `.metadata` 暴露。您可以在两个级别上覆盖渲染，使用 `MarkdownProvider`（或框架等效物）进行全局覆盖，或使用 `.use()` 针对每个节点进行局部覆盖。两者可以结合使用；`.use()` 优先于 `MarkdownProvider`，而 `MarkdownProvider` 优先于默认渲染。

2. **辅助实用程序**：`<MarkdownRenderer />`，`useMarkdownRenderer()` 和 `renderMarkdown()` 是独立的工具，**仅接受原始 Markdown 字符串**。它们独立于 `useIntlayer`，不与它返回的修饰节点一起工作。

Markdown 渲染支持 **MDX**，在您的 Markdown 中直接按名称使用任何 JSX/框架组件。

### 1. 自动渲染（通过 `useIntlayer`）

<Tabs group="framework">
  <Tab label="React" value="react">
    Markdown 节点可以直接呈现为 JSX。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";
    import { MarkdownProvider } from "react-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX 组件
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > 如果没有提供 `MarkdownProvider`，Intlayer 将使用默认的 Markdown 转 JSX 解析器渲染 markdown。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    您可以以字符串形式检索 Markdown：

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    Markdown 节点可以直接呈现为 JSX。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "next-intlayer";
    import { MarkdownProvider } from "next-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX 组件
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > 如果没有提供 `MarkdownProvider`，Intlayer 将使用默认的 Markdown 转 JSX 解析器渲染 markdown。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    您可以以字符串形式检索 Markdown：

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    在 Vue 中，Markdown 内容可以使用内置的 `component` 或直接作为节点来呈现。

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    通过 `intlayerMarkdown` 插件进行全局配置（支持 MDX 自定义组件）：

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // MDX 组件
      },
    });
    ```

    > 如果未安装 `intlayerMarkdown` 插件，Intlayer 将使用默认编译器进行渲染。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    您可以以字符串形式检索 Markdown：

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    默认情况下，Svelte 将 Markdown 呈现为 HTML 字符串。使用 `{@html}` 来渲染它。

    ```svelte fileName="App.svelte"
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    import { MarkdownProvider } from "svelte-intlayer/markdown";
    import MyHeading from "./MyHeading.svelte";

    const content = useIntlayer("app");
    </script>

    <MarkdownProvider components={{ h1: MyHeading }}>
      {@html $content.myMarkdownContent}
    </MarkdownProvider>
    ```

    > 如果未提供 `MarkdownProvider`，Intlayer 将使用默认编译器渲染 markdown。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    您可以以字符串形式检索 Markdown：

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact 直接支持 JSX 中的 Markdown 节点。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";
    import { MarkdownProvider } from "preact-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");
      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX 组件
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > 如果未提供 `MarkdownProvider`，Intlayer 将使用默认的 Markdown 转 JSX 解析器渲染 markdown。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    您可以以字符串形式检索 Markdown：

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid 直接支持 JSX 中的 Markdown 节点。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";
    import { MarkdownProvider } from "solid-intlayer/markdown";

    const AppContent = () => {
      const { myMarkdownContent } = useIntlayer("app");
      return <div>{myMarkdownContent}</div>;
    };

    const App = () => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
          MyButton: (props) => <button {...props} />, // MDX 组件
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > 如果未提供 `MarkdownProvider`，Intlayer 将使用默认的 Markdown 转 JSX 解析器渲染 markdown。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    您可以以字符串形式检索 Markdown：

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    您可以像这样访问您的 markdown 元数据：

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular 通过 `[innerHTML]` 和 `useTrustedHTML()` 渲染 Markdown 内容：自定义标签会被保留，并用你的组件渲染。参见 [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/angular-intlayer/useTrustedHTML.md)。

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { useIntlayer } from "angular-intlayer";
    import { useTrustedHTML } from "angular-intlayer/markdown";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderHTML(content().myMarkdownContent)"></div>`,
    })
    export class AppComponent {
      content = useIntlayer("app");
      renderHTML = useTrustedHTML();
    }
    ```

    > 如果未配置 IntlayerMarkdown 提供程序，Intlayer 将使用默认编译器进行渲染。

    您还可以使用 `.use()` 方法提供特定节点的局部覆盖：

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    您可以以字符串形式检索 Markdown：

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    您可以像这样访问您的 markdown 元数据：

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    在 Remix 3 中，Markdown 节点在服务器端渲染为 HTML 字符串。使用 Remix JSX 的 `innerHTML` 属性注入它，或在 `html-template` 视图中使用 `html.raw`。

    ```tsx fileName="src/views/home.tsx"
    import { useIntlayer } from "remix-intlayer";

    export const HomePage = () => () => {
      const { myMarkdownContent } = useIntlayer("app");

      return <div innerHTML={myMarkdownContent.value} />;
    };
    ```

    ```ts fileName="src/views/home.ts"
    import { html } from "remix/html-template";
    import { useIntlayer } from "remix-intlayer";

    export const renderHomePage = () => {
      const { myMarkdownContent } = useIntlayer("app");

      return html.raw`<div>${myMarkdownContent.value}</div>`;
    };
    ```

    > Remix 默认会转义插值。`innerHTML` 和 `html.raw` 是两个例外选项，这正是渲染后的 Markdown 字符串所需要的。

    你还可以使用 `.use()` 方法为特定标签提供本地覆盖。覆盖是返回 HTML 字符串的函数：

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` 是渲染后的 HTML 字符串，而 `String()` / `.toString()` 返回原始 Markdown 源码：

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    你还可以像这样访问 Markdown 元数据：

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    在 Astro 中，Markdown 节点渲染为 HTML 字符串。使用模板中的 `set:html` 指令注入它，或在客户端 `<script>` 中使用 `innerHTML`。

    ```astro fileName="src/pages/index.astro"
    ---
    import { useIntlayer } from "astro-intlayer";

    const { myMarkdownContent } = useIntlayer("app");
    ---

    <div set:html={myMarkdownContent.value} />
    ```

    ```astro fileName="src/components/Content.astro"
    <div id="content"></div>

    <script>
      import { useIntlayer } from "astro-intlayer";

      const { myMarkdownContent } = useIntlayer("app");

      document.querySelector("#content")!.innerHTML = myMarkdownContent.value;
    </script>
    ```

    > Astro 默认会转义 `{表达式}`。`set:html` 是例外选项，这正是渲染后的 Markdown 字符串所需要的。

    你还可以使用 `.use()` 方法为特定标签提供本地覆盖。覆盖是返回 HTML 字符串的函数：

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` 是渲染后的 HTML 字符串，而 `String()` / `.toString()` 返回原始 Markdown 源码：

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    你还可以像这样访问 Markdown 元数据：

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. 辅助实用程序（仅限 Markdown 字符串）

这些实用程序渲染 **仅限原始 Markdown 字符串** 且独立于 `useIntlayer`。当您需要从词典以外的来源渲染 Markdown 时使用它们。

<Tabs group="framework">
  <Tab label="React" value="react">

    #### `<MarkdownRenderer />` 组件

    使用特定选项渲染 Markdown 字符串。

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 我的标题"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Hook

    获取预配置的渲染器函数。

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# 我的标题");
    ```

    #### `renderMarkdown()` 实用程序
    组件外部渲染的独立实用程序。

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# 我的标题", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### `<MarkdownRenderer />` 组件

    使用特定选项渲染 Markdown 字符串。

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 我的标题"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Hook

    获取预配置的渲染器函数。

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# 我的标题");
    ```

    #### `renderMarkdown()` 实用程序
    组件外部渲染的独立实用程序。

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# 我的标题", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### `<MarkdownRenderer />` 组件

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# 我的标题" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### `<MarkdownRenderer />` 组件

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# 我的标题" />
    ```

    #### `useMarkdownRenderer()` Hook

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# 我的标题")}
    ```

    #### `renderMarkdown()` 实用程序

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# 我的标题")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### `<MarkdownRenderer />` 组件

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 我的标题"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Hook

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# 我的标题")}</div>;
    ```

    #### `renderMarkdown()` 实用程序

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# 我的标题")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### `<MarkdownRenderer />` 组件

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# 我的标题"}
    </MarkdownRenderer>
    ```

    #### `useMarkdownRenderer()` Hook

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# 我的标题")}</div>;
    ```

    #### `renderMarkdown()` 实用程序

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# 我的标题")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### `IntlayerMarkdownService` 服务
    使用服务呈现 Markdown 字符串。

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > 该服务需要在 `providers` 中加入 `createIntlayerMarkdownProvider()`。否则字符串会原样返回，AST 则渲染为空字符串。

  </Tab>
  <Tab label="Remix" value="remix">
    #### `useMarkdownRenderer()` Hook

    获取由 `installIntlayerMarkdown()` 预配置的渲染器函数。它返回一个 HTML 字符串。

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### `renderMarkdown()` 实用工具

    忽略全局配置的独立实用工具。

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### `useMarkdownRenderer()` Hook

    获取由 `installIntlayerMarkdown()` 预配置的渲染器函数。它返回一个 HTML 字符串。

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### `renderMarkdown()` 实用工具

    忽略全局配置的独立实用工具。

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## 使用 `MarkdownProvider` 进行全局配置

`MarkdownProvider`（或框架中的等效组件）为整个应用设置默认渲染选项，同时作用于 `useIntlayer` 和辅助实用程序。`.use()` 可按节点覆盖这些选项。

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "react-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{color: 'green'}} {...props} />,
          a: ({ href, ...props }) => <a style={{color: 'red'}} {...props} />,
          MyCustomJSXComponent: (props) => <span style={{color: 'red'}} {...props} />,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "react-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          // Use dynamic import to reduce the bundle size of your application
          const { renderMarkdown } = await import('react-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "next-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 style={{color: 'green'}} {...props} />,
          a: ({ href, ...props }) => <a style={{color: 'red'}} {...props} />,
          MyCustomJSXComponent: (props) => <span style={{color: 'red'}} {...props} />,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "next-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          // Use dynamic import to reduce the bundle size of your application
          const { renderMarkdown } = await import('next-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Vue" value="vue">

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerMarkdown } from "vue-intlayer/markdown";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerMarkdown, {
      components: {
        h1: (props) =>
        h('h1', { style: { color: 'orange' }, ...props }, props.children),
        ComponentDemo: () => h('div', { style: { background: 'grey' } }, 'DEMO'),
        bold: (props) => h('strong', props),
        code: (props) => h('code', props),
      },
    });

    app.mount("#app");
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```typescript fileName="main.ts"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerMarkdown } from "vue-intlayer/markdown";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerMarkdown, {
      renderMarkdown: async (md) => {
        const { renderMarkdown } = await import('vue-intlayer/markdown');
        return renderMarkdown(md);
      },
    });

    app.mount("#app");
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { MarkdownProvider } from "svelte-intlayer/markdown";
      import MyHeading from "./MyHeading.svelte";
    </script>

    <MarkdownProvider
      components={{
        h1: MyHeading,
      }}
    >
      <slot />
    </MarkdownProvider>
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { MarkdownProvider } from "svelte-intlayer/markdown";
    </script>

    <MarkdownProvider
      renderMarkdown={async (md) => {
        const { renderMarkdown } = await import('svelte-intlayer/markdown');
        return renderMarkdown(md);
      }}
    >
      <slot />
    </MarkdownProvider>
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "preact-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        components={{
          h1: ({ children }) => <h1 className="text-2xl font-bold">{children}</h1>,
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "preact-intlayer/markdown";

    export const AppProvider = ({ children }) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          const { renderMarkdown } = await import('preact-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {children}
      </MarkdownProvider>
    );
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "solid-intlayer/markdown";

    export const AppProvider = (props) => (
      <MarkdownProvider
        components={{
          h1: (props) => <h1 class="text-2xl font-bold">{props.children}</h1>,
        }}
      >
        {props.children}
      </MarkdownProvider>
    );
    ```


    > 支持 MDX，Markdown 内部使用的任何组件名称（例如 `<MyCustomJSXComponent />`）都会根据 `components` 映射进行解析。

    您还可以使用自己的 markdown 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { MarkdownProvider } from "solid-intlayer/markdown";

    export const AppProvider = (props) => (
      <MarkdownProvider
        renderMarkdown={async (md) => {
          const { renderMarkdown } = await import('solid-intlayer/markdown');
          return renderMarkdown(md);
        }}
      >
        {props.children}
      </MarkdownProvider>
    );
    ```

    > 动态导入 Markdown 渲染器可以减小 bundle 体积。

  </Tab>
  <Tab label="Angular" value="angular">

    使用 `provideIntlayerMarkdownComponents` 注册 Markdown 标签（标准标签或自定义标签）的组件。每个组件返回 HTML，用于渲染传给 `useTrustedHTML()` 的节点。

    ```typescript fileName="app.config.ts"
    import type { ApplicationConfig } from "@angular/core";
    import { provideIntlayerMarkdownComponents } from "angular-intlayer/markdown";

    export const appConfig: ApplicationConfig = {
      providers: [
        provideIntlayerMarkdownComponents({
          h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
          MyCustomComponent: ({ children }) =>
            `<aside class="callout">${children}</aside>`,
        }),
      ],
    };
    ```

    > 支持 MDX，任何在 Markdown 中使用的组件名称（例如 `<MyCustomComponent />`）都会根据这些组件进行解析。参见 [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/angular-intlayer/useTrustedHTML.md)。

    你也可以使用自己的 markdown 渲染器，即一个返回 HTML 的函数：

    ```typescript fileName="app.config.ts"
    import type { ApplicationConfig } from "@angular/core";
    import {
      compileMarkdown,
      createIntlayerMarkdownProvider,
    } from "angular-intlayer/markdown";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerMarkdownProvider((markdown) =>
          compileMarkdown(markdown, { forceBlock: true })
        ),
      ],
    };
    ```

  </Tab>
  <Tab label="Remix" value="remix">

    Remix 没有组件树来承载 provider，因此配置在服务器启动时作为单例安装一次。它配置由 `useMarkdownRenderer()` 返回的渲染器。由 `useIntlayer` 返回的 `md` 节点使用默认编译器渲染；通过 `.use()` 为每个节点覆盖其标签。

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    你也可以使用自己的 markdown 渲染器：

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > 使用 `installIntlayerMarkdownDynamic(async () => …)` 延迟加载渲染器本身；加载器仅在第一次调用时运行。

  </Tab>
  <Tab label="Astro" value="astro">

    Astro 没有组件树来承载 provider，因此配置在中间件（服务器）和客户端 `<script>`（浏览器）中作为单例安装一次。它配置由 `useMarkdownRenderer()` 返回的渲染器。由 `useIntlayer` 返回的 `md` 节点使用默认编译器渲染；通过 `.use()` 为每个节点覆盖其标签。

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // 服务器启动时运行一次；Intlayer 中间件本身由集成在此文件之前注册。
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    你也可以使用自己的 markdown 渲染器：

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > 使用 `installIntlayerMarkdownDynamic(async () => …)` 延迟加载渲染器本身；加载器仅在第一次调用时运行。

  </Tab>
</Tabs>

## Suspense (悬念)

Markdown 渲染器是动态加载的：解析器代码块约 55kb，同步加载会延迟首次渲染并降低首次内容绘制（FCP）。

Intlayer 使用 React 的 Suspense API：在后台获取解析器，下载期间抛出 Promise。

请将渲染 Intlayer Markdown 的组件包装在 `<Suspense>` 边界中。下载代码块时显示后备内容，DOM 的其余部分立即渲染。

警告：如果没有 `<Suspense>` 边界，React 会在根级别挂起，阻塞整个组件树，直到 55kb 代码块加载完成。

<Tabs>
  <Tab label="Next.js" value="nextjs">

在Next.js App Router中，您可以为客户端组件使用React `Suspense`，或为服务器组件使用`loading.tsx`文件。

**客户端组件：**

```tsx fileName="components/MyComponent.tsx"
"use client";
import { useIntlayer } from "next-intlayer";
import { Suspense } from "react";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

**带有`loading.tsx`的服务器组件：**

```tsx fileName="app/loading.tsx"
export default function Loading() {
  return <div>Loading...</div>;
}
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "next-intlayer/server";

const MyPage = () => {
  const markdownContent = useIntlayer("my-markdown");
  return <div>{markdownContent}</div>;
};

export default MyPage;
```

  </Tab>

  <Tab label="React" value="react">

```tsx
import { useIntlayer } from "react-intlayer";
import { Suspense } from "react";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>

  <Tab label="Vue" value="vue">

Vue内置了`<Suspense>`组件。将渲染Markdown内容的组件包装在`<Suspense>`边界中。

```vue fileName="MyComponent.vue"
<script setup>
import { useIntlayer } from "vue-intlayer";

const { markdownContent } = useIntlayer("my-markdown");
</script>

<template>
  <Suspense>
    <component :is="markdownContent" />
    <template #fallback>
      <div>Loading...</div>
    </template>
  </Suspense>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Svelte没有Suspense API的等效项。使用`{#await}`块处理Markdown内容的异步渲染。

```svelte fileName="MyComponent.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-markdown");
</script>

{#await $content.markdownContent}
  <div>Loading...</div>
{:then rendered}
  {@html rendered}
{/await}
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact通过`preact/compat`支持React的Suspense API。

```tsx fileName="MyComponent.tsx"
import { useIntlayer } from "preact-intlayer";
import { Suspense } from "preact/compat";

const MyComponent = () => {
  const markdownContent = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>
  <Tab label="Solid" value="solid">

Solid有自己的来自`solid-js`的`<Suspense>`组件。

```tsx fileName="MyComponent.tsx"
import { useIntlayer } from "solid-intlayer";
import { Suspense } from "solid-js";

const MyComponent = () => {
  const { markdownContent } = useIntlayer("my-markdown");

  return (
    <Suspense fallback={<div>Loading...</div>}>{markdownContent}</Suspense>
  );
};
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular没有Suspense API。使用Angular的可延迟视图（`@defer`）来处理延迟加载的Markdown内容（需要Angular 17+）。

```typescript fileName="my.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my",
  template: `
    @defer {
      <div [innerHTML]="content().markdownContent"></div>
    } @loading {
      <div>Loading...</div>
    }
  `,
})
export class MyComponent {
  content = useIntlayer("my-markdown");
}
```

  </Tab>
</Tabs>

## 服务端渲染 (SSR) 与 注水 (Hydration)

与 remark / rehype 等解析器不同，Intlayer Markdown 没有依赖项，可在客户端和服务端运行。

它还针对服务端渲染 (SSR) 框架（Next.js App Router、React Router、Nuxt、SvelteKit 等）优化了解析。

与其把原始 Markdown 发送到客户端并在浏览器中解析（会损失性能），不如在服务端将其预解析为抽象语法树 (AST)。

框架的 Intlayer 包中的 `parseMarkdown` 返回可序列化的 AST（`ParsedMarkdown`），可将其传给前端。所有渲染工具（`<MarkdownRenderer>`、`useMarkdownRenderer` 等）都接受它。

### 服务端/客户端架构中的示例

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. 在服务端：将 markdown 解析为可序列化的 AST
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 将 AST 作为 JSON 返回给客户端
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. 在客户端：直接渲染 AST，无需重新解析
    export default function Page() {
      const { content } = useLoaderData();

      // 渲染器既接受原始字符串，也接受解析后的 AST
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. 在服务端将 markdown 解析为可序列化的 AST
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. 直接渲染 AST
      // 在服务端组件（Server Component）中，这可以无缝工作，并在需要时
    // 直接将 AST 传递给底层的客户端组件。
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. 在服务端获取并解析 markdown 为 AST
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. 在客户端：直接渲染 AST，无需重新解析 -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. 在服务端：将 markdown 解析为可序列化的 AST
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 将 AST 返回给客户端
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. 在客户端：直接渲染 AST，无需重新解析 -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    Angular SSR 通常在初始加载期间在服务端解析数据，并在客户端进行注水。您可以使用解析器（resolvers）来传递 AST。

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. 在服务端：将 markdown 解析为可序列化的 AST
        return parseMarkdown(markdownString);
      }
    }
    ```

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { ActivatedRoute } from "@angular/router";
    import { IntlayerMarkdownService, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderedMarkdown"></div>`,
    })
    export class AppComponent {
      renderedMarkdown: string = "";

      constructor(
        private route: ActivatedRoute,
        private markdownService: IntlayerMarkdownService
      ) {
        // 2. 在客户端：直接渲染 AST，无需重新解析
        this.route.data.subscribe((data) => {
          this.renderedMarkdown = this.markdownService.renderMarkdown(
            data.markdownAst
          ) as string;
        });
      }
    }
    ```

  </Tab>
  <Tab label="Remix" value="remix">

    Remix 3 在服务器端渲染并流式传输 HTML，因此无需将 AST 传递给客户端。解析一次，并在构建页面的任何位置渲染 AST：

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. 将 Markdown 解析为可序列化的 AST（例如在模块加载时解析一次）
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. 渲染 AST：渲染器接受原始字符串或解析后的 AST
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    Astro 页面在服务器端渲染，因此无需将 AST 传递给客户端。在 frontmatter 中解析 Markdown 并使用 `set:html` 渲染：

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. 将 Markdown 解析为可序列化的 AST
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. 渲染 AST：渲染器接受原始字符串或解析后的 AST -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

这样解析完全在服务端执行，减少客户端执行时间并加快水合。

## 选项参考

这些选项可传递给`MarkdownProvider`、`MarkdownRenderer`、`useMarkdownRenderer`和`renderMarkdown`。

| Option                | Type        | Default | 描述                                                                                                                      |
| :-------------------- | :---------- | :------ | :------------------------------------------------------------------------------------------------------------------------ |
| `forceBlock`          | `boolean`   | `false` | 强制将输出包装在块级元素（例如`<div>`）中。                                                                               |
| `forceInline`         | `boolean`   | `false` | 强制将输出包装在内联元素（例如`<span>`）中。                                                                              |
| `tagfilter`           | `boolean`   | `false` | 移除 `script`, `iframe`, `style` 等危险的 HTML 标签。对于不受你控制的内容，请开启此选项。它不能替代完整的 HTML 清理工具。 |
| `preserveFrontmatter` | `boolean`   | `false` | 如果为`true`，则不会剥离Markdown字符串开头的frontmatter。                                                                 |
| `components`          | `Overrides` | `{}`    | HTML标签到自定义组件的映射（例如`{ h1: MyHeading }`）。                                                                   |
| `wrapper`             | `Component` | `null`  | 用于包装渲染Markdown的自定义组件。                                                                                        |
| `renderMarkdown`      | `Function`  | `null`  | 自定义渲染函数，用于完全替换默认的Markdown编译器。                                                                        |

## 常见问题

<FAQ>

<Question title="用 Intlayer 渲染 Markdown 需要 react-markdown 或 remark 吗？">

不需要。Intlayer 自带无依赖的 Markdown parser 和 compiler。在 `react-intlayer` 或 `next-intlayer` 中，通过 `useIntlayer` 读取的 `md()` 节点渲染为 JSX，原始字符串则通过 `/markdown` 入口的 `<MarkdownRenderer />` 渲染。如果想用其他 parser，把它传给 `MarkdownProvider`（或对应框架版本）的 `renderMarkdown` 选项。

</Question>

<Question title="为什么我的 Markdown 在 Intlayer 中显示为纯文本？">

该字符串没有声明为 Markdown。用 `md()` 包裹它，移到 `.content.md` 文件中，或设置 `contentAutoTransformation: true`（默认关闭，用于检测纯字符串中的 Markdown 语法）。在 Svelte 中节点解析为 HTML 字符串，因此还需要 `{@html}`。在 Astro 中使用 `set:html`，在 Angular 中绑定到 `[innerHTML]`。

</Question>

<Question title="如何在 React 或 Next.js 中渲染翻译过的 MDX 风格组件？">

在 Markdown 中使用组件标签，例如 `<MyButton>`，并在 `MarkdownProvider` 的 `components` prop 中映射该名称。每种语言保留标签周围自己的句子，组件仍留在代码中。对单个节点，把同样的映射传给 `.use()`，它优先于 provider。

</Question>

<Question title="用 Intlayer 渲染用户提交的 Markdown 安全吗？">

请先清理。compiler 会移除链接和图片中的 `javascript:` 和 `vbscript:` URL，但它接受原始 HTML，并不是完整的 HTML sanitizer。对团队在代码库中编写的内容没有问题。对于评论、个人资料或其他用户输入，请在渲染或存储 Markdown 之前运行专门的 sanitizer。

</Question>

</FAQ>
