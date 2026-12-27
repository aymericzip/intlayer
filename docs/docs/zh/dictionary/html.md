---
createdAt: 2026-01-20
updatedAt: 2026-12-26
priority: 8
title: "使用自定义组件的 HTML 内容"
description: "在 Intlayer 中声明 HTML 内容，并在渲染时将标签替换为你的组件，无需 dangerouslySetInnerHTML 即可显示翻译后的富文本。"
keywords:
  - HTML
  - 自定义组件
  - 富内容
  - Intlayer
  - Next.js
  - JavaScript
  - React
  - Vue
  - Svelte
  - Remix
  - Astro
slugs:
  - doc
  - concept
  - content
  - html
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Angular: render nodes with `useTrustedHTML` to keep custom tags"
  - version: 8.5.0
    date: 2026-03-24
    changes: "Add `intlayerHTML` plugin object; use `app.use(intlayerHTML)` instead of `app.use(installIntlayerHTML)`。将导入从 {{framework}}-intlayer 移动到 {{framework}}-intlayer/html"
  - version: 8.0.0
    date: 2026-01-22
    changes: "添加 HTMLRenderer / useHTMLRenderer / renderHTML 实用工具。添加 HTML 解析支持"
author: aymericzip
---

# HTML 内容 / Intlayer 中的 HTML

在词典中声明 HTML，再用标准标签或你自己的组件渲染。

## 声明 HTML 内容

您可以使用 `html` 函数声明 HTML 内容，或简单地将其作为字符串。

<Tabs>
  <Tab label="手动包裹" value="manual-wrapping">
    使用 `html` 函数显式声明 HTML 内容。即使自动检测被禁用，这也能确保标准标签被正确映射。

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, type Dictionary } from "intlayer";

    const htmlDictionary = {
      key: "app",
      contentAutoTransformation: true, // 可在配置文件中设置
      content: {
        myHtmlContent:  html("<p>Hello <strong>World</strong></p>"),
      },
    } satisfies Dictionary;

    export default htmlDictionary;
    ```

  </Tab>
  <Tab label="自动检测" value="automatic-detection">
    如果字符串包含常见的 HTML 标签（例如 `<p>`、`<div>`、`<strong>` 等），Intlayer 会自动将其识别为 HTML。

    ```typescript fileName="htmlDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // 可在配置文件中设置
      content: {
        myHtmlContent:  "<p>Hello <strong>World</strong></p>",
      },
    };
    ```

  </Tab>
  <Tab label="外部文件" value="external-files">
    从文件导入 HTML 内容。注意，目前 `file()` 函数返回的是字符串，如果该字符串包含标签，则会被自动检测为 HTML。

    ```typescript fileName="htmlDictionary.content.ts"
    import { html, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: html(file("./content.en.html")),
          fr: html(file("./content.fr.html")),
        }),
      },
    };
    ```

  </Tab>
</Tabs>

### `html()` 节点

`html()` 是 Intlayer v8 新增的函数，可显式声明 HTML，而不依赖自动检测：

- **类型安全**：`html()` 函数允许你为自定义组件定义预期的 props，从而在编辑器中提供更好的自动补全和类型检查。
- **显式声明**：它确保字符串始终被视为 HTML，即使它不包含会触发自动检测的标准 HTML 标签。
- **自定义组件定义**：你可以向 `html()` 传递第二个参数来定义自定义组件及其预期的 prop 类型。

```typescript
import { html } from "intlayer";

const myContent = html(
  "<MyCustomComponent title='你好'>世界</MyCustomComponent>",
  {
    MyCustomComponent: {
      title: "string",
      children: "node",
    },
  }
);
```

在 HTML 节点上使用 `.use()` 方法时，你提供的组件将根据 `html()` 函数中提供的定义（如果可用）进行检查。

## 渲染 HTML

`useIntlayer` 会为你准备好 HTML 节点；后文的工具用于手动渲染。

### 自动渲染（使用 `useIntlayer`）

通过 `useIntlayer` 访问内容时，HTML 节点已准备好渲染。

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    HTML 节点可以直接作为 JSX 渲染。标准标签会自动生效。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "react-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

    使用 `.use()` 方法可以提供自定义组件或覆盖标签：

    ```tsx
    {myHtmlContent.use({
      p: (props) => <p className="prose" {...props} />,
      CustomLink: ({ children }) => <a href="/details">{children}</a>,
    })}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    在 Vue 中，可以使用内置的 `component` 来渲染 HTML 内容。

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myHtmlContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myHtmlContent" />
    </template>
    ```

    使用 `.use()` 进行覆盖（overrides）：
    ```vue
    <component :is="myHtmlContent.use({ h1: 'h2' })" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte 将 HTML 节点呈现为字符串。使用 `{@html}` 来渲染它。

    ```svelte
    <script lang="ts">
    import { useIntlayer } from "svelte-intlayer";
    const content = useIntlayer("app");
    </script>

    {@html $content.myHtmlContent}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact 在 JSX 中直接支持 HTML 节点。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "preact-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid 在 JSX 中直接支持 HTML 节点。

    ```tsx fileName="App.tsx"
    import { useIntlayer } from "solid-intlayer";

    const AppContent = () => {
      const { myHtmlContent } = useIntlayer("app");
      return <div>{myHtmlContent}</div>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular 通过 `[innerHTML]` 和 `useTrustedHTML()` 渲染 HTML 内容：自定义标签会被保留，并用你的组件渲染。参见 [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/angular-intlayer/useTrustedHTML.md)。

    ```typescript fileName="app.component.ts"
    import { Component } from "@angular/core";
    import { useIntlayer } from "angular-intlayer";
    import { useTrustedHTML } from "angular-intlayer/html";

    @Component({
      selector: "app-root",
      template: `<div [innerHTML]="renderHTML(content().myHtmlContent)"></div>`,
    })
    export class AppComponent {
      content = useIntlayer("app");
      renderHTML = useTrustedHTML();
    }
    ```

    使用 `.use()` 方法可以提供自定义组件或覆盖标签：

    ```typescript
    content().myHtmlContent.use({
      p: { class: "prose" },
      CustomLink: { href: "/details" },
    })
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    在 Remix 3 中，HTML 节点解析为 HTML 字符串。使用 Remix JSX 的 `innerHTML` 属性注入它，或在 `html-template` 视图中使用 `html.raw`。

    ```tsx fileName="src/views/home.tsx"
    import { useIntlayer } from "remix-intlayer";

    export const HomePage = () => () => {
      const { myHtmlContent } = useIntlayer("app");

      return <div innerHTML={myHtmlContent.value} />;
    };
    ```

    ```ts fileName="src/views/home.ts"
    import { html } from "remix/html-template";
    import { useIntlayer } from "remix-intlayer";

    export const renderHomePage = () => {
      const { myHtmlContent } = useIntlayer("app");

      return html.raw`<div>${myHtmlContent.value}</div>`;
    };
    ```

    > Remix 默认会转义插值。`innerHTML` 和 `html.raw` 是两个例外选项，这正是 HTML 字符串所需要的。

    使用 `.use()` 方法覆盖标签或映射自定义组件。覆盖是返回 HTML 字符串的函数：

    ```tsx
    <div
      innerHTML={myHtmlContent.use({
        p: ({ children }) => `<p class="prose">${children}</p>`,
        CustomLink: ({ children }) => `<a href="/details">${children}</a>`,
      })}
    />
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    在 Astro 中，HTML 节点解析为 HTML 字符串。使用模板中的 `set:html` 指令注入它，或在客户端 `<script>` 中使用 `innerHTML`。

    ```astro fileName="src/pages/index.astro"
    ---
    import { useIntlayer } from "astro-intlayer";

    const { myHtmlContent } = useIntlayer("app");
    ---

    <div set:html={myHtmlContent.value} />
    ```

    ```astro fileName="src/components/Content.astro"
    <div id="content"></div>

    <script>
      import { useIntlayer } from "astro-intlayer";

      const { myHtmlContent } = useIntlayer("app");

      document.querySelector("#content")!.innerHTML = myHtmlContent.value;
    </script>
    ```

    > Astro 默认会转义 `{表达式}`。`set:html` 是例外选项，这正是 HTML 字符串所需要的。

    使用 `.use()` 方法覆盖标签或映射自定义组件。覆盖是返回 HTML 字符串的函数：

    ```astro
    <div
      set:html={myHtmlContent.use({
        p: ({ children }) => `<p class="prose">${children}</p>`,
        CustomLink: ({ children }) => `<a href="/details">${children}</a>`,
      })}
    />
    ```

  </Tab>
</Tabs>

## 使用 `HTMLProvider` 的全局配置

自定义组件只需定义一次，即可用于所有 HTML 内容。

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "react-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
          CustomLink: ({ children }) => <a href="/details">{children}</a>,
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    您也可以使用自己的 HTML 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "react-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('react-intlayer/html');
          return renderHTML(html);
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Vue" value="vue">

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerHTML } from "vue-intlayer/html";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerHTML, {
      components: {
        p: (props, { slots }) => h("p", { class: "prose", ...props }, slots.default?.()),
        CustomLink: (props, { slots }) => h("a", { href: "/details", ...props }, slots.default?.()),
      },
    });

    app.mount("#app");
    ```

    您也可以使用自己的 HTML 渲染器：

    ```typescript fileName="main.ts"
    import { createApp, h } from "vue";
    import { intlayer } from "vue-intlayer";
    import { intlayerHTML } from "vue-intlayer/html";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);
    app.use(intlayerHTML, {
      renderHTML: async (html) => {
        const { renderHTML } = await import('vue-intlayer/html');
        return renderHTML(html);
      },
    });

    app.mount("#app");
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { HTMLProvider } from "svelte-intlayer/html";
      import MyCustomP from "./MyCustomP.svelte";
    </script>

    <HTMLProvider
      components={{
        p: MyCustomP,
      }}
    >
      <slot />
    </HTMLProvider>
    ```

    您也可以使用自己的 HTML 渲染器：

    ```svelte fileName="App.svelte"
    <script lang="ts">
      import { HTMLProvider } from "svelte-intlayer/html";
    </script>

    <HTMLProvider
      renderHTML={async (html) => {
        const { renderHTML } = await import('svelte-intlayer/html');
        return renderHTML(html);
      }}
    >
      <slot />
    </HTMLProvider>
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "preact-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    您也可以使用自己的 HTML 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "preact-intlayer/html";

    export const AppProvider = ({ children }) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('preact-intlayer/html');
          return renderHTML(html);
        }}
      >
        {children}
      </HTMLProvider>
    );
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "solid-intlayer/html";

    export const AppProvider = (props) => (
      <HTMLProvider
        components={{
          p: (props) => <p className="prose" {...props} />,
        }}
      >
        {props.children}
      </HTMLProvider>
    );
    ```

    您也可以使用自己的 HTML 渲染器：

    ```tsx fileName="AppProvider.tsx"
    import { HTMLProvider } from "solid-intlayer/html";

    export const AppProvider = (props) => (
      <HTMLProvider
        renderHTML={async (html) => {
          const { renderHTML } = await import('solid-intlayer/html');
          return renderHTML(html);
        }}
      >
        {props.children}
      </HTMLProvider>
    );
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="app.config.ts"
    import { createIntlayerHTMLProvider } from "angular-intlayer/html";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerHTMLProvider({
          components: {
            p: { class: "prose" },
            CustomLink: { href: "/details" },
          },
        }),
      ],
    };
    ```

    您也可以使用自己的 HTML 渲染器：

    ```typescript fileName="app.config.ts"
    import { createIntlayerHTMLProvider } from "angular-intlayer/html";

    export const appConfig: ApplicationConfig = {
      providers: [
        createIntlayerHTMLProvider({
          renderHTML: async (html) => {
            const { renderHTML } = await import('angular-intlayer/html');
            return renderHTML(html);
          },
        }),
      ],
    };
    ```

    > 动态导入 HTML 渲染器可减小打包体积。

  </Tab>
  <Tab label="Remix" value="remix">

    Remix 没有组件树来承载 provider，因此配置在服务器启动时作为单例安装一次。它配置由 `useHTMLRenderer()` 返回的渲染器。由 `useIntlayer` 返回的 `html` 节点按原样渲染；通过 `.use()` 为每个节点覆盖其标签。

    ```typescript fileName="src/router.ts"
    import { installIntlayerHTML } from "remix-intlayer/html";

    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });
    ```

    > 使用 `installIntlayerHTMLDynamic(async () => …)` 延迟加载渲染器本身；加载器仅在第一次调用时运行。

  </Tab>
  <Tab label="Astro" value="astro">

    Astro 没有组件树来承载 provider，因此配置在中间件（服务器）和客户端 `<script>`（浏览器）中作为单例安装一次。它配置由 `useHTMLRenderer()` 返回的渲染器。由 `useIntlayer` 返回的 `html` 节点按原样渲染；通过 `.use()` 为每个节点覆盖其标签。

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerHTML } from "astro-intlayer/html";
    import { defineMiddleware } from "astro:middleware";

    // 服务器启动时运行一次；Intlayer 中间件本身由集成在此文件之前注册。
    installIntlayerHTML({
      renderHTML: (html) => html.replaceAll("<p>", '<p class="prose">'),
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    > 使用 `installIntlayerHTMLDynamic(async () => …)` 延迟加载渲染器本身；加载器仅在第一次调用时运行。

  </Tab>
</Tabs>

### 手动渲染与高级工具

需要渲染原始 HTML 字符串或控制组件映射时：

<Tabs group="framework">
  <Tab label="React / Next.js" value="react">
    #### `<HTMLRenderer />` 组件

使用特定组件渲染 HTML 字符串。

    ```tsx
    import { HTMLRenderer } from "react-intlayer/html";

    <HTMLRenderer components={{ p: MyCustomP }}>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### `useHTMLRenderer()` Hook
    获取一个预配置的渲染器函数。

    ```tsx
    import { useHTMLRenderer } from "react-intlayer/html";

    const renderHTML = useHTMLRenderer({
      components: { strong: (props) => <strong {...props} className="text-red-500" /> }
    });

    return renderHTML("<p>Hello <strong>World</strong></p>");
    ```

    #### `renderHTML()` 实用工具

    用于在组件外进行渲染的独立实用工具。

    ```tsx
    import { renderHTML } from "react-intlayer/html";

    const jsx = renderHTML("<p>Hello</p>", { components: { p: 'div' } });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### `<HTMLRenderer />` 组件

    ```vue
    <script setup>
    import { HTMLRenderer } from "vue-intlayer/html";
    </script>

    <template>
      <HTMLRenderer content="<p>Hello World</p>" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### `<HTMLRenderer />` 组件

    ```svelte
    <script lang="ts">
    import { HTMLRenderer } from "svelte-intlayer/html";
    </script>

    <HTMLRenderer value="<p>Hello World</p>" />
    ```

    #### `useHTMLRenderer()` Hook

    ```svelte
    <script lang="ts">
    import { useHTMLRenderer } from "svelte-intlayer/html";
    const render = useHTMLRenderer();
    </script>

    {@html render("<p>Hello World</p>")}
    ```

    #### `renderHTML()` 实用工具

    ```svelte
    <script lang="ts">
    import { renderHTML } from "svelte-intlayer/html";
    </script>

    {@html renderHTML("<p>Hello World</p>")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    #### `<HTMLRenderer />` 组件

    ```tsx
    import { HTMLRenderer } from "preact-intlayer/html";

    <HTMLRenderer>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### `useHTMLRenderer()` Hook

    ```tsx
    import { useHTMLRenderer } from "preact-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Hello World</p>")}</div>;
    ```

    #### `renderHTML()` 实用工具

    ```tsx
    import { renderHTML } from "preact-intlayer/html";

    return <div>{renderHTML("<p>Hello World</p>")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    #### `<HTMLRenderer />` 组件

    ```tsx
    import { HTMLRenderer } from "solid-intlayer/html";

    <HTMLRenderer>
      {"<p>Hello World</p>"}
    </HTMLRenderer>
    ```

    #### `useHTMLRenderer()` Hook

    ```tsx
    import { useHTMLRenderer } from "solid-intlayer/html";

    const render = useHTMLRenderer();

    return <div>{render("<p>Hello World</p>")}</div>;
    ```

    #### `renderHTML()` 实用工具

    ```tsx
    import { renderHTML } from "solid-intlayer/html";

    return <div>{renderHTML("<p>Hello World</p>")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### `IntlayerHTMLService` 服务
    使用该服务渲染 HTML 字符串。

    ```typescript
    import { IntlayerHTMLService } from "angular-intlayer/html";

    export class MyComponent {
      constructor(private markdownService: IntlayerHTMLService) {}

      renderHTML(html: string) {
        return this.markdownService.renderHTML(html);
      }
    }
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    #### `useHTMLRenderer()` Hook

    获取由 `installIntlayerHTML()` 预配置的渲染器函数。它返回一个 HTML 字符串。

    ```tsx
    import { useHTMLRenderer } from "remix-intlayer/html";

    const renderHTML = useHTMLRenderer();

    return <div innerHTML={renderHTML("<p>Hello <strong>World</strong></p>")} />;
    ```

    #### `renderHTML()` 实用工具

    忽略全局配置的独立实用工具。

    ```tsx
    import { renderHTML } from "remix-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### `useHTMLRenderer()` Hook

    获取由 `installIntlayerHTML()` 预配置的渲染器函数。它返回一个 HTML 字符串。

    ```astro
    ---
    import { useHTMLRenderer } from "astro-intlayer/html";

    const renderHTML = useHTMLRenderer();
    ---

    <div set:html={renderHTML("<p>Hello <strong>World</strong></p>")} />
    ```

    #### `renderHTML()` 实用工具

    忽略全局配置的独立实用工具。

    ```astro
    ---
    import { renderHTML } from "astro-intlayer/html";

    const html = renderHTML("<p>Hello</p>");
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## 选项参考

这些选项可以传递给 `HTMLProvider`、`HTMLRenderer`、`useHTMLRenderer` 和 `renderHTML`。

| 选项         | 类型                  | 默认   | 说明                                                                             |
| :----------- | :-------------------- | :----- | :------------------------------------------------------------------------------- |
| `components` | `Record<string, any>` | `{}`   | 一个将 HTML 标签或自定义组件名称映射到对应组件的映射表。                         |
| `renderHTML` | `Function`            | `null` | 完全替换默认 HTML 解析器的自定义渲染函数（Vue、Svelte、Remix 和 Astro 提供者）。 |

> 注意：对于 React 和 Preact，标准 HTML 标签会自动提供。只有当你想覆盖它们或添加自定义组件时，才需要传入 `components` prop。

## 常见问题

<FAQ>

<Question title="React 中如何在翻译句子里放链接或组件？">

在翻译字符串中写一个自定义标签，再用 `.use()` 映射它。翻译人员保留完整的句子，并可以按语言需要移动标签。

```tsx
// content: html("Read our <TermsLink>terms</TermsLink> first.")
myHtmlContent.use({
  TermsLink: ({ children }) => <a href="/terms">{children}</a>,
});
```

</Question>

<Question title="为什么 Intlayer 中我的 HTML 标签显示为文本？">

检查两点。内容必须是 HTML 节点：用 `html()` 声明，或启用 `contentAutoTransformation` 以便检测纯字符串中的标签。框架还必须渲染标记：Svelte 需要 `{@html}`，Astro 需要 `set:html`，Remix 需要 `innerHTML` prop，Angular 需要 `[innerHTML]` 配合 [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/angular-intlayer/useTrustedHTML.md)。

</Question>

<Question title="Intlayer 中 `html()` 和 `md()` 有什么区别？">

`html()` 解析标签，因此当文本已含标记，或需要在句子内使用自定义组件时使用它。`md()` 解析 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md)，对于文章、列表和标题等长文本更易书写。两者都支持通过 `.use()` 使用自定义组件，也都可以包在 `t()` 中为每种语言保存一个版本。

</Question>

<Question title="`html()` 会清理不受信任的 HTML 吗？">

不会，请把它当作渲染器而不是 sanitizer。它适用于你控制的内容，例如代码库中的字典或团队编辑的条目。如果字符串来自访问者或你不信任的来源，在传给 `html()`、`<HTMLRenderer />` 或 `renderHTML()` 之前，请用专门的 HTML sanitizer 清理。

</Question>

</FAQ>
