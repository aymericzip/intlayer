---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Nội dung Markdown trong Intlayer"
description: "Khai báo Markdown đã dịch trong Intlayer bằng md() hoặc file .content.md, rồi render bằng component của bạn trong mọi framework."
keywords:
  - Markdown
  - Quốc tế hóa
  - Tài liệu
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
    changes: "Cho phép phân tích cú pháp trước AST Markdown cho SSR / hydrat hóa"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Thêm hỗ trợ cho các tệp `.content.md`"
  - version: 8.5.0
    date: 2026-03-24
    changes: "Thêm đối tượng plugin `intlayerMarkdown`; sử dụng `app.use(intlayerMarkdown)` thay vì `app.use(installIntlayerMarkdown)`. Di chuyển import từ `{{framework}}-intlayer` sang `{{framework}}-intlayer/markdown`"
  - version: 8.0.0
    date: 2026-01-22
    changes: "Thêm tiện ích MarkdownRenderer / useMarkdownRenderer / renderMarkdown và tùy chọn forceInline. Trang trí tự động nội dung markdown, hỗ trợ MDX và SSR"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Markdown / Nội dung Rich Text

Intlayer hỗ trợ rich text viết bằng Markdown, cho nội dung như blog và bài viết.

## Khai báo Nội dung Markdown

Khai báo Markdown bằng hàm `md`, trong tệp `.content.md`, hoặc dưới dạng chuỗi thông thường chứa cú pháp Markdown khi bật `contentAutoTransformation`.

<Tabs>
  <Tab label=".content.md" value=".content.md">

    Bắt đầu từ phiên bản `8.10.0`, bạn có thể khai báo nội dung Markdown trực tiếp trong các tệp `.content.md`. Intlayer sẽ tự động phát hiện và phân tích nội dung Markdown.

    ```md fileName="markdown-file.en.content.md"
    ---
    key: my-markdown-content
    description: Nội dung của tôi
    locale: en
    ---

    # Nội dung của tôi

    Dưới đây là một ví dụ về nội dung markdown
    ```

    Trường front-matter tùy chọn `locale` đặt ngôn ngữ của nội dung. Mặc định là ngôn ngữ mặc định, cũng là ngôn ngữ dự phòng khi một ngôn ngữ không có bản dịch.

    Ví dụ về cấu trúc tệp:

    ```text
    content
    ├── markdown-file.en.content.md
    ├── markdown-file.fr.content.md
    └── markdown-file.es.content.md
    ```

    Bạn có thể thêm vào front-matter bất kỳ thuộc tính nào được định nghĩa trong [Định nghĩa Từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

  </Tab>
  <Tab label="Bao bọc Thủ công" value="manual-wrapping">
    Sử dụng hàm `md` để khai báo rõ ràng nội dung Markdown. Điều này rất hữu ích nếu bạn muốn đảm bảo một chuỗi được xử lý như Markdown ngay cả khi nó không chứa cú pháp rõ ràng.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, type Dictionary } from "intlayer";

    const markdownDictionary = {
      key: "app",
      content: {
        myMarkdownContent: md("## Tiêu đề của tôi \n\nLorem Ipsum"),
      },
    } satisfies Dictionary;

    export default markdownDictionary;
    ```

  </Tab>

  <Tab label="Tệp Bên ngoài" value="external-files">
    Nhập trực tiếp các tệp `.md` bằng cách sử dụng hàm `file`.

    ```typescript fileName="markdownDictionary.content.ts"
    import { md, file, t } from "intlayer";

    export default {
      key: "app",
      content: {
        content: t({
          en: md(file("./myMarkdown.en.md")),
          vi: md(file("./myMarkdown.vi.md")),
        }),
      },
    };
    ```

  </Tab>

  <Tab label="Phát hiện Tự động" value="automatic-detection">
    Nếu chuỗi chứa các chỉ báo Markdown phổ biến (như tiêu đề, danh sách, liên kết, v.v.), Intlayer sẽ tự động chuyển đổi nó.

    ```typescript fileName="markdownDictionary.content.ts"
    export default {
      key: "app",
      contentAutoTransformation: true, // Bật phát hiện tự động nội dung Markdown - Có thể được đặt toàn cục trong intlayer.config.ts
      content: {
        myMarkdownContent: "## Tiêu đề của tôi \n\nLorem Ipsum",
      },
    };
    ```

  </Tab>

</Tabs>

## Render Markdown

Intlayer cung cấp hai cách độc lập để render Markdown:

1. **Thông qua `useIntlayer`**
   Intlayer tự động chuyển đổi node `md` thành đầu ra nguyên bản của framework (JSX, VNode, chuỗi HTML).
   - Frontmatter được phân tích cú pháp và hiển thị dưới dạng `.metadata`. Bạn có thể ghi đè quá trình render ở hai cấp độ, toàn cục với `MarkdownProvider` (hoặc tương đương trong framework) và cục bộ trên mỗi node bằng `.use()`. Cả hai đều có thể được kết hợp; `.use()` được ưu tiên hơn `MarkdownProvider`, và `MarkdownProvider` được ưu tiên hơn mặc định.

2. **Các tiện ích hỗ trợ**: `<MarkdownRenderer />`, `useMarkdownRenderer()`, và `renderMarkdown()` là các công cụ độc lập chấp nhận **chỉ các chuỗi Markdown thô**. Chúng độc lập với `useIntlayer` và không hoạt động với các node được trang trí mà nó trả về.

Render Markdown hỗ trợ **MDX**, sử dụng bất kỳ component JSX/framework nào bằng tên trực tiếp bên trong Markdown của bạn.

### 1. Render Tự động (thông qua `useIntlayer`)

<Tabs group="framework">
  <Tab label="React" value="react">
    Các node Markdown có thể được render trực tiếp dưới dạng JSX.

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
          MyButton: (props) => <button {...props} />, // Component MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Nếu không có `MarkdownProvider`, Intlayer sẽ render markdown bằng cách sử dụng trình phân tích cú pháp Markdown sang JSX mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">
    Các node Markdown có thể được render trực tiếp dưới dạng JSX.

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
          MyButton: (props) => <button {...props} />, // Component MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Nếu không có `MarkdownProvider`, Intlayer sẽ render markdown bằng cách sử dụng trình phân tích cú pháp Markdown sang JSX mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Vue" value="vue">
    Trong Vue, nội dung Markdown có thể được render bằng thẻ `component` tích hợp sẵn hoặc trực tiếp như một node.

    ```vue fileName="App.vue"
    <script setup>
    import { useIntlayer } from "vue-intlayer";
    const { myMarkdownContent } = useIntlayer("app");
    </script>

    <template>
      <component :is="myMarkdownContent" />
    </template>
    ```

    Cấu hình toàn cục thông qua plugin `intlayerMarkdown` (hỗ trợ các component tùy chỉnh MDX):

    ```ts fileName="main.ts"
    import { h } from "vue";
    import { intlayerMarkdown } from "vue-intlayer/markdown";

    app.use(intlayerMarkdown, {
      components: {
        h1: (props) => h('h1', { style: { color: 'green' } }, props.children),
        MyButton: (props) => h('button', props), // Component MDX
      },
    });
    ```

    > Nếu plugin `intlayerMarkdown` không được cài đặt, Intlayer sẽ render bằng trình biên dịch mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```vue
    <component :is="myMarkdownContent.use({
      h1: (props) => h('h1', { style: { color: 'red' } }, props.children),
    })" />
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```vue
    {{ myMarkdownContent.value }}
    {{ String(myMarkdownContent) }}
    {{ myMarkdownContent.toString() }}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```vue
    <component :is="myMarkdownContent.metadata" />
    <component :is="myMarkdownContent.metadata.title" />
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">
    Svelte render Markdown thành một chuỗi HTML theo mặc định. Sử dụng `{@html}` để render nó.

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

    > Nếu không có `MarkdownProvider`, Intlayer sẽ render markdown bằng trình biên dịch mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```svelte
    {@html $content.myMarkdownContent.use({ ... })}
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```svelte
    {$content.myMarkdownContent.value}
    {String($content.myMarkdownContent)}
    {$content.myMarkdownContent.toString()}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```svelte
    {$content.myMarkdownContent.metadata}
    {$content.myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    Preact hỗ trợ các node Markdown trực tiếp trong JSX.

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
          MyButton: (props) => <button {...props} />, // Component MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Nếu không có `MarkdownProvider`, Intlayer sẽ render markdown bằng trình phân tích cú pháp Markdown sang JSX mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: ({ children }) => <h1 style={{ color: "red" }}>{children}</h1>,
    })}
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    Solid hỗ trợ các node Markdown trực tiếp trong JSX.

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
          MyButton: (props) => <button {...props} />, // Component MDX
        }}
      >
        <AppContent />
      </MarkdownProvider>
    );
    ```

    > Nếu không có `MarkdownProvider`, Intlayer sẽ render markdown bằng trình phân tích cú pháp Markdown sang JSX mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```tsx
    {myMarkdownContent.use({
      h1: (props) => <h1 style={{ color: "red" }}>{props.children}</h1>,
    })}
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```tsx
    {myMarkdownContent.value}
    {String(myMarkdownContent)}
    {myMarkdownContent.toString()}
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```tsx
    {myMarkdownContent.metadata}
    {myMarkdownContent.metadata.title}
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    Angular render nội dung Markdown bằng `[innerHTML]` và `useTrustedHTML()`, giữ lại các thẻ tùy chỉnh và render chúng bằng component của bạn. Xem [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/useTrustedHTML.md).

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

    > Nếu provider IntlayerMarkdown không được cấu hình, Intlayer sẽ render bằng trình biên dịch mặc định.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các node cụ thể bằng phương thức `.use()`:

    ```typescript
    content().myMarkdownContent.use({
      h1: { class: "text-3xl font-bold" },
    })
    ```

    Bạn có thể lấy Markdown dưới dạng chuỗi:

    ```typescript
    content().myMarkdownContent.value
    String(content().myMarkdownContent)
    content().myMarkdownContent.toString()
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```typescript
    content().myMarkdownContent.metadata
    content().myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Remix" value="remix">
    Trong Remix 3, các nút Markdown được hiển thị trên máy chủ thành một chuỗi HTML. Chèn chuỗi đó bằng prop `innerHTML` của Remix JSX hoặc với `html.raw` trong chế độ xem `html-template`.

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

    > Remix mặc định thoát các giá trị được nội suy. `innerHTML` và `html.raw` là hai cách từ chối thoát, đây là điều mà một chuỗi Markdown được hiển thị cần.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các thẻ cụ thể bằng phương thức `.use()`. Các ghi đè là các hàm trả về một chuỗi HTML:

    ```tsx
    <div
      innerHTML={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` là chuỗi HTML đã hiển thị, trong khi `String()` / `.toString()` trả về nguồn Markdown thô:

    ```tsx
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```tsx
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    Trong Astro, các nút Markdown được hiển thị thành một chuỗi HTML. Chèn chuỗi đó bằng chỉ thị `set:html` trong mẫu hoặc với `innerHTML` trong `<script>` phía client.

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

    > Astro mặc định thoát `{biểu thức}`. `set:html` là cách từ chối thoát, đây là điều mà một chuỗi Markdown được hiển thị cần.

    Bạn cũng có thể cung cấp các ghi đè cục bộ cho các thẻ cụ thể bằng phương thức `.use()`. Các ghi đè là các hàm trả về một chuỗi HTML:

    ```astro
    <div
      set:html={myMarkdownContent.use({
        h1: ({ children }) => `<h1 class="text-3xl font-bold">${children}</h1>`,
      })}
    />
    ```

    `.value` là chuỗi HTML đã hiển thị, trong khi `String()` / `.toString()` trả về nguồn Markdown thô:

    ```astro
    myMarkdownContent.value // "<h1>…</h1>"
    String(myMarkdownContent) // "# …"
    myMarkdownContent.toString() // "# …"
    ```

    Và bạn có thể truy cập siêu dữ liệu markdown của mình như sau:

    ```astro
    myMarkdownContent.metadata
    myMarkdownContent.metadata.title
    ```

  </Tab>
</Tabs>

### 2. Các tiện ích hỗ trợ (Chỉ Chuỗi Markdown)

Các tiện ích này **chỉ render các chuỗi Markdown thô** và độc lập với `useIntlayer`. Hãy sử dụng chúng khi bạn cần render Markdown từ các nguồn khác ngoài từ điển của bạn.

<Tabs group="framework">
  <Tab label="React" value="react">

    #### Component `<MarkdownRenderer />`

    Render một chuỗi Markdown với các tùy chọn cụ thể.

    ```tsx
    import { MarkdownRenderer } from "react-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Tiêu đề của tôi"}
    </MarkdownRenderer>
    ```

    #### Hook `useMarkdownRenderer()`

    Nhận một hàm render đã được cấu hình trước.

    ```tsx
    import { useMarkdownRenderer } from "react-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Tiêu đề của tôi");
    ```

    #### Tiện ích `renderMarkdown()`
    Tiện ích độc lập để render bên ngoài các component.

    ```tsx
    import { renderMarkdown } from "react-intlayer/markdown";

    const jsx = renderMarkdown("# Tiêu đề của tôi", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    #### Component `<MarkdownRenderer />`

    Render một chuỗi Markdown với các tùy chọn cụ thể.

    ```tsx
    import { MarkdownRenderer } from "next-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Tiêu đề của tôi"}
    </MarkdownRenderer>
    ```

    #### Hook `useMarkdownRenderer()`

    Nhận một hàm render đã được cấu hình trước.

    ```tsx
    import { useMarkdownRenderer } from "next-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({
      forceBlock: true,
      components: { h1: (props) => <h1 {...props} className="custom" /> }
    });

    return renderMarkdown("# Tiêu đề của tôi");
    ```

    #### Tiện ích `renderMarkdown()`
    Tiện ích độc lập để render bên ngoài các component.

    ```tsx
    import { renderMarkdown } from "next-intlayer/markdown";

    const jsx = renderMarkdown("# Tiêu đề của tôi", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    #### Component `<MarkdownRenderer />`

    ```vue
    <script setup>
    import { MarkdownRenderer } from "vue-intlayer/markdown";
    </script>

    <template>
      <MarkdownRenderer :forceBlock="true" content="# Tiêu đề của tôi" />
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    #### Component `<MarkdownRenderer />`

    ```svelte
    <script lang="ts">
    import { MarkdownRenderer } from "svelte-intlayer/markdown";
    </script>

    <MarkdownRenderer forceBlock={true} value="# Tiêu đề của tôi" />
    ```

    #### Hook `useMarkdownRenderer()`

    ```svelte
    <script lang="ts">
    import { useMarkdownRenderer } from "svelte-intlayer/markdown";
    const render = useMarkdownRenderer();
    </script>

    {@html render("# Tiêu đề của tôi")}
    ```

    #### Tiện ích `renderMarkdown()`

    ```svelte
    <script lang="ts">
    import { renderMarkdown } from "svelte-intlayer/markdown";
    </script>

    {@html renderMarkdown("# Tiêu đề của tôi")}
    ```

  </Tab>
  <Tab label="Preact" value="preact">
    #### Component `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "preact-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Tiêu đề của tôi"}
    </MarkdownRenderer>
    ```

    #### Hook `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "preact-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Tiêu đề của tôi")}</div>;
    ```

    #### Tiện ích `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "preact-intlayer/markdown";

    return <div>{renderMarkdown("# Tiêu đề của tôi")}</div>;
    ```

  </Tab>
  <Tab label="Solid" value="solid">
    #### Component `<MarkdownRenderer />`

    ```tsx
    import { MarkdownRenderer } from "solid-intlayer/markdown";

    <MarkdownRenderer forceBlock={true}>
      {"# Tiêu đề của tôi"}
    </MarkdownRenderer>
    ```

    #### Hook `useMarkdownRenderer()`

    ```tsx
    import { useMarkdownRenderer } from "solid-intlayer/markdown";

    const render = useMarkdownRenderer();

    return <div>{render("# Tiêu đề của tôi")}</div>;
    ```

    #### Tiện ích `renderMarkdown()`

    ```tsx
    import { renderMarkdown } from "solid-intlayer/markdown";

    return <div>{renderMarkdown("# Tiêu đề của tôi")}</div>;
    ```

  </Tab>
  <Tab label="Angular" value="angular">
    #### Service `IntlayerMarkdownService`
    Render một chuỗi Markdown sử dụng service.

    ```typescript
    import { IntlayerMarkdownService } from "angular-intlayer/markdown";

    export class MyComponent {
      constructor(private markdownService: IntlayerMarkdownService) {}

      renderMarkdown(markdown: string) {
        return this.markdownService.renderMarkdown(markdown);
      }
    }
    ```

    > Service này cần `createIntlayerMarkdownProvider()` trong `providers`. Nếu thiếu, chuỗi được trả về nguyên vẹn còn AST được render thành chuỗi rỗng.

  </Tab>
  <Tab label="Remix" value="remix">
    #### Hook `useMarkdownRenderer()`

    Lấy một hàm renderer được cấu hình sẵn bởi `installIntlayerMarkdown()`. Nó trả về một chuỗi HTML.

    ```tsx
    import { useMarkdownRenderer } from "remix-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });

    return <div innerHTML={renderMarkdown("# My Title")} />;
    ```

    #### Tiện ích `renderMarkdown()`

    Tiện ích độc lập bỏ qua cấu hình toàn cục.

    ```tsx
    import { renderMarkdown } from "remix-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ```

  </Tab>
  <Tab label="Astro" value="astro">
    #### Hook `useMarkdownRenderer()`

    Lấy một hàm renderer được cấu hình sẵn bởi `installIntlayerMarkdown()`. Nó trả về một chuỗi HTML.

    ```astro
    ---
    import { useMarkdownRenderer } from "astro-intlayer/markdown";

    const renderMarkdown = useMarkdownRenderer({ forceBlock: true });
    ---

    <div set:html={renderMarkdown("# My Title")} />
    ```

    #### Tiện ích `renderMarkdown()`

    Tiện ích độc lập bỏ qua cấu hình toàn cục.

    ```astro
    ---
    import { renderMarkdown } from "astro-intlayer/markdown";

    const html = renderMarkdown("# My Title", { forceBlock: true });
    ---

    <div set:html={html} />
    ```

  </Tab>
</Tabs>

## Cấu hình Toàn cục với `MarkdownProvider`

`MarkdownProvider` (hoặc tương đương trong framework) đặt các mặc định render cho toàn bộ ứng dụng, cho cả `useIntlayer` và các tiện ích hỗ trợ. `.use()` ghi đè chúng theo từng node.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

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


    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomJSXComponent />`) đều được phân giải dựa trên bản đồ `components`.

    Bạn cũng có thể sử dụng trình render markdown của riêng mình:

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

    > Nhập trình render Markdown một cách động để giảm dung lượng bundle.

  </Tab>
  <Tab label="Angular" value="angular">

    Đăng ký các component cho thẻ Markdown của bạn, chuẩn hoặc tùy chỉnh, bằng `provideIntlayerMarkdownComponents`. Mỗi component trả về HTML. Chúng render các node bạn truyền vào `useTrustedHTML()`.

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

    > Hỗ trợ MDX, bất kỳ tên component nào được sử dụng bên trong Markdown của bạn (ví dụ: `<MyCustomComponent />`) đều được ánh xạ tới các component này. Xem [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/useTrustedHTML.md).

    Bạn cũng có thể sử dụng trình render markdown của riêng mình, một hàm trả về HTML:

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

    Remix không có cây thành phần để chứa provider, do đó cấu hình được cài đặt một lần, dưới dạng singleton, khi máy chủ khởi động. Nó cấu hình renderer được trả về bởi `useMarkdownRenderer()`. Các nút `md` được trả về bởi `useIntlayer` được hiển thị bằng trình biên dịch mặc định; ghi đè các thẻ của chúng trên mỗi nút bằng `.use()`.

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });
    ```

    Bạn cũng có thể sử dụng trình hiển thị markdown của riêng mình:

    ```typescript fileName="src/router.ts"
    import { installIntlayerMarkdown } from "remix-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Sử dụng `installIntlayerMarkdownDynamic(async () => …)` để tải chậm chính renderer; trình tải chỉ chạy trong lần gọi đầu tiên.

  </Tab>
  <Tab label="Astro" value="astro">

    Astro không có cây thành phần để chứa provider, do đó cấu hình được cài đặt một lần, dưới dạng singleton, trong middleware (máy chủ) và trong `<script>` phía client (trình duyệt). Nó cấu hình renderer được trả về bởi `useMarkdownRenderer()`. Các nút `md` được trả về bởi `useIntlayer` được hiển thị bằng trình biên dịch mặc định; ghi đè các thẻ của chúng trên mỗi nút bằng `.use()`.

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";
    import { defineMiddleware } from "astro:middleware";

    // Chạy một lần khi máy chủ khởi động; bản thân middleware Intlayer
    // được đăng ký bởi tích hợp, trước tệp này.
    installIntlayerMarkdown({
      forceBlock: true,
      components: {
        h1: ({ children }) => `<h1 class="text-2xl font-bold">${children}</h1>`,
      },
    });

    export const onRequest = defineMiddleware((_context, next) => next());
    ```

    Bạn cũng có thể sử dụng trình hiển thị markdown của riêng mình:

    ```typescript fileName="src/middleware.ts"
    import { installIntlayerMarkdown } from "astro-intlayer/markdown";

    installIntlayerMarkdown({
      renderMarkdown: async (md) => {
        const { marked } = await import("marked");
        return marked(md) as string;
      },
    });
    ```

    > Sử dụng `installIntlayerMarkdownDynamic(async () => …)` để tải chậm chính renderer; trình tải chỉ chạy trong lần gọi đầu tiên.

  </Tab>
</Tabs>

## Suspense

Trình render Markdown được tải động: chunk của parser khoảng 55kb, tải đồng bộ sẽ làm chậm lần render đầu và giảm First Contentful Paint (FCP).

Intlayer dùng Suspense API của React: tải parser trong nền và ném Promise trong khi tải.

Bọc các component render Intlayer Markdown trong ranh giới `<Suspense>`. Fallback hiển thị trong khi chunk tải xuống, phần còn lại của DOM được render ngay.

Cảnh báo: nếu không có ranh giới `<Suspense>`, React sẽ tạm dừng ở cấp gốc, chặn toàn bộ cây component cho đến khi chunk 55kb được tải.

<Tabs>
  <Tab label="Next.js" value="nextjs">

Trong Next.js App Router, bạn có thể sử dụng React `Suspense` cho các thành phần máy khách hoặc tệp `loading.tsx` cho các thành phần máy chủ.

**Thành phần máy khách:**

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

**Thành phần máy chủ với `loading.tsx`:**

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

Vue có một thành phần `<Suspense>` được tích hợp sẵn. Bọc thành phần kết xuất nội dung Markdown trong ranh giới `<Suspense>`.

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

Svelte không có Suspense API tương đương. Sử dụng khối `{#await}` để xử lý kết xuất không đồng bộ của nội dung Markdown.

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

Preact hỗ trợ Suspense API của React thông qua `preact/compat`.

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

Solid có thành phần `<Suspense>` riêng biệt từ `solid-js`.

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

Angular không có Suspense API. Sử dụng chế độ xem có thể trì hoãn (`@defer`) của Angular để xử lý nội dung Markdown được tải chậm (yêu cầu Angular 17+).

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

## Render Phía Server (SSR) và Hydrat Hóa

Khác với các parser như remark / rehype, Intlayer Markdown không có phụ thuộc và chạy trên cả client lẫn server.

Nó cũng tối ưu việc phân tích cú pháp cho các framework Server-Side Rendering (SSR) (Next.js App Router, React Router, Nuxt, SvelteKit, v.v.).

Thay vì gửi Markdown thô đến client và phân tích trên trình duyệt, gây tốn hiệu suất, hãy phân tích trước trên server thành Cây Cú Pháp Trừu Tượng (AST).

`parseMarkdown`, từ gói Intlayer của framework bạn dùng, trả về AST có thể tuần tự hóa (`ParsedMarkdown`) để chuyển cho frontend. Mọi tiện ích render (`<MarkdownRenderer>`, `useMarkdownRenderer`, v.v.) đều nhận nó.

### Ví dụ trong Kiến Trúc Server/Client

<Tabs group="framework">
  <Tab label="React Router" value="react">

    ```tsx fileName="server.ts"
    import { parseMarkdown } from "react-intlayer/markdown";

    // 1. Trên server: Phân tích cú pháp markdown thành AST có thể tuần tự hóa
    export const loader = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // Trả về AST dưới dạng JSON cho client
      return Response.json({ content: ast });
    };
    ```

    ```tsx fileName="client.tsx"
    import { useLoaderData } from "react-router";
    import { MarkdownRenderer } from "react-intlayer/markdown";

    // 2. Trên client: Hiển thị trực tiếp AST mà không cần phân tích cú pháp lại
    export default function Page() {
      const { content } = useLoaderData();

      // Trình kết xuất chấp nhận chuỗi thô hoặc AST đã được phân tích cú pháp
      return <MarkdownRenderer>{content}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="app/page.tsx"
    import { parseMarkdown } from "next-intlayer/markdown";
    import { MarkdownRenderer } from "next-intlayer/markdown";

    export default async function Page() {
      // 1. Phân tích cú pháp markdown thành AST có thể tuần tự hóa trên server
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // 2. Hiển thị trực tiếp AST
      // Trong một Server Component, hoạt động này diễn ra liền mạch và chuyển AST
    // trực tiếp đến các client component bên dưới nếu cần.
      return <MarkdownRenderer>{ast}</MarkdownRenderer>;
    }
    ```

  </Tab>
  <Tab label="Vue / Nuxt" value="vue">

    ```vue fileName="pages/index.vue"
    <script setup lang="ts">
    import { parseMarkdown } from "vue-intlayer/markdown";
    import { MarkdownRenderer } from "vue-intlayer/markdown";

    // 1. Lấy và phân tích cú pháp markdown thành AST trên server
    const { data: ast } = await useAsyncData('markdown', () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      return parseMarkdown(markdownString);
    });
    </script>

    <template>
      <!-- 2. Trên client: Hiển thị trực tiếp AST mà không cần phân tích cú pháp lại -->
      <MarkdownRenderer :content="ast" />
    </template>
    ```

  </Tab>
  <Tab label="SvelteKit" value="svelte">

    ```typescript fileName="+page.server.ts"
    import { parseMarkdown } from "svelte-intlayer/markdown";

    // 1. Trên server: Phân tích cú pháp markdown thành AST có thể tuần tự hóa
    export const load = async () => {
      const markdownString = "## My title \n\nLorem Ipsum";
      const ast = parseMarkdown(markdownString);

      // Trả về AST cho client
      return { content: ast };
    };
    ```

    ```svelte fileName="+page.svelte"
    <script lang="ts">
      import { MarkdownRenderer } from "svelte-intlayer/markdown";
      export let data;
    </script>

    <!-- 2. Trên client: Hiển thị trực tiếp AST mà không cần phân tích cú pháp lại -->
    <MarkdownRenderer value={data.content} />
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    Angular SSR thường giải quyết dữ liệu trên server trong lần tải đầu tiên và hydrat hóa trên client. Bạn có thể sử dụng resolver để truyền AST.

    ```typescript fileName="app.resolver.ts"
    import { Injectable } from "@angular/core";
    import { Resolve } from "@angular/router";
    import { parseMarkdown, type ParsedMarkdown } from "angular-intlayer/markdown";

    @Injectable({ providedIn: "root" })
    export class MarkdownResolver implements Resolve<ParsedMarkdown> {
      resolve(): ParsedMarkdown {
        const markdownString = "## My title \n\nLorem Ipsum";
        // 1. Trên server: Phân tích cú pháp markdown thành AST có thể tuần tự hóa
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
        // 2. Trên client: Hiển thị trực tiếp AST mà không cần phân tích cú pháp lại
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

    Remix 3 hiển thị trên máy chủ và phát trực tuyến HTML, vì vậy không có AST nào cần truyền sang máy khách. Phân tích cú pháp một lần và hiển thị AST ở bất kỳ nơi nào trang được xây dựng:

    ```tsx fileName="src/views/article.tsx"
    import { parseMarkdown, renderMarkdown } from "remix-intlayer/markdown";

    // 1. Phân tích cú pháp markdown thành AST có thể tuần tự hóa (ví dụ: một lần khi tải mô-đun)
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");

    export const ArticlePage = () => () => (
      // 2. Hiển thị AST: trình hiển thị chấp nhận chuỗi thô hoặc AST đã được phân tích cú pháp
      <article innerHTML={renderMarkdown(ast)} />
    );
    ```

  </Tab>
  <Tab label="Astro" value="astro">

    Các trang Astro được hiển thị trên máy chủ, vì vậy không có AST nào cần truyền sang máy khách. Phân tích cú pháp Markdown trong frontmatter và hiển thị nó bằng `set:html`:

    ```astro fileName="src/pages/article.astro"
    ---
    import { parseMarkdown, renderMarkdown } from "astro-intlayer/markdown";

    // 1. Phân tích cú pháp markdown thành AST có thể tuần tự hóa
    const ast = parseMarkdown("## My title \n\nLorem Ipsum");
    ---

    <!-- 2. Hiển thị AST: trình hiển thị chấp nhận chuỗi thô hoặc AST đã được phân tích cú pháp -->
    <article set:html={renderMarkdown(ast)} />
    ```

  </Tab>
</Tabs>

Khi đó việc phân tích chạy hoàn toàn trên server, giảm thời gian thực thi phía client và hydrate nhanh hơn.

## Tham chiếu tùy chọn

Các tùy chọn này có thể được truyền đến `MarkdownProvider`, `MarkdownRenderer`, `useMarkdownRenderer` và `renderMarkdown`.

| Option                | Type        | Default | Mô tả                                                                                                                                               |
| :-------------------- | :---------- | :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| `forceBlock`          | `boolean`   | `false` | Bắt buộc đầu ra phải được bọc trong một phần tử cấp khối (ví dụ: `<div>`).                                                                          |
| `forceInline`         | `boolean`   | `false` | Bắt buộc đầu ra phải được bọc trong một phần tử nội tuyến (ví dụ: `<span>`).                                                                        |
| `tagfilter`           | `boolean`   | `false` | Loại bỏ các thẻ HTML nguy hiểm như `script`, `iframe`, `style`. Hãy bật cho nội dung bạn không kiểm soát. Không thay thế một HTML sanitizer đầy đủ. |
| `preserveFrontmatter` | `boolean`   | `false` | Nếu `true`, frontmatter ở đầu chuỗi Markdown sẽ không bị tước đi.                                                                                   |
| `components`          | `Overrides` | `{}`    | Bản đồ các thẻ HTML cho các thành phần tùy chỉnh (ví dụ: `{ h1: MyHeading }`).                                                                      |
| `wrapper`             | `Component` | `null`  | Thành phần tùy chỉnh để bọc Markdown đã kết xuất.                                                                                                   |
| `renderMarkdown`      | `Function`  | `null`  | Chức năng kết xuất tùy chỉnh để thay thế hoàn toàn trình biên dịch Markdown mặc định.                                                               |

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có cần react-markdown hay remark để render Markdown với Intlayer không?">

Không. Intlayer đi kèm parser và compiler Markdown riêng, không có dependency. Với `react-intlayer` hoặc `next-intlayer`, node `md()` đọc qua `useIntlayer` được render thành JSX, còn chuỗi thô đi qua `<MarkdownRenderer />` từ entry point `/markdown`. Nếu bạn thích parser khác, hãy truyền nó vào tùy chọn `renderMarkdown` của `MarkdownProvider` hoặc thành phần tương đương của framework.

</Question>

<Question title="Tại sao Markdown hiển thị dưới dạng văn bản thuần trong Intlayer?">

Chuỗi chưa được khai báo là Markdown. Bọc nó trong `md()`, chuyển vào tệp `.content.md`, hoặc đặt `contentAutoTransformation: true`, tùy chọn này mặc định tắt và phát hiện cú pháp Markdown trong chuỗi thuần. Trong Svelte, node phân giải thành chuỗi HTML, nên bạn cũng cần `{@html}`. Trong Astro dùng `set:html`, còn trong Angular bind vào `[innerHTML]`.

</Question>

<Question title="Làm thế nào để render component kiểu MDX đã dịch trong React hoặc Next.js?">

Dùng thẻ component bên trong Markdown, như `<MyButton>`, và ánh xạ tên đó trong prop `components` của `MarkdownProvider`. Mỗi ngôn ngữ giữ câu riêng quanh thẻ, còn component nằm trong code. Với một node riêng lẻ, truyền cùng map đó vào `.use()`, nó được ưu tiên hơn provider.

</Question>

<Question title="Render Markdown do người dùng gửi bằng Intlayer có an toàn không?">

Hãy sanitize trước. Compiler loại bỏ URL `javascript:` và `vbscript:` trong link và ảnh, nhưng vẫn chấp nhận HTML thô và không phải HTML sanitizer đầy đủ. Điều đó ổn với nội dung nhóm bạn viết trong codebase. Với bình luận, hồ sơ hoặc dữ liệu người dùng khác, hãy chạy một sanitizer chuyên dụng trước khi render hoặc lưu Markdown.

</Question>

</FAQ>
