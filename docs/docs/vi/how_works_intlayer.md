---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "Cách Intlayer hoạt động: tổng quan kiến trúc"
description: Tìm hiểu cách Intlayer hoạt động bên trong. Hiểu kiến trúc và các thành phần làm cho Intlayer mạnh mẽ.
keywords:
  - Intlayer
  - Cách thức hoạt động
  - Kiến trúc
  - Thành phần
  - Hoạt động nội bộ
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "File thông điệp được đọc bằng content rules, các plugin sync deprecated"
  - version: 9.11.0
    date: 2026-12-12
    changes: "Dùng `await getIntlayer` thay cho `getIntlayerAsync` đã deprecated"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Thêm các adapter tương thích, nhóm các gói theo danh mục, cập nhật biểu đồ phụ thuộc, gộp @intlayer/editor-react vào @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Lịch sử khởi tạo"
author: aymericzip
---

# Cách Thức Hoạt Động của Intlayer

## Mục Lục

<TOC/>

## Tổng Quan

Intlayer quản lý nội dung theo từng thành phần: bạn có thể khai báo nội dung ở bất cứ đâu trong codebase, ví dụ cạnh thành phần sử dụng nó.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Intlayer tìm tất cả `tệp khai báo nội dung` của bạn, dù ở định dạng nào, rồi tạo `từ điển` từ chúng. Quá trình gồm hai bước:

- Bước build
- Bước diễn giải

![Luồng build của Intlayer: các tệp nội dung được biên dịch vào thư mục .intlayer, ứng dụng đọc bằng useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### Bước xây dựng từ điển

Có ba cách chạy build:

- CLI, với `npx intlayer build`
- [tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- plugin ứng dụng như [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/vite-intlayer/exports.md), hoặc bản tương đương cho [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/exports.md). Plugin build từ điển khi ứng dụng khởi động (dev) hoặc build (prod).

1. Khai báo tệp nội dung
   - Các định dạng gồm TypeScript, JavaScript (ESM hoặc CommonJS), JSON, YAML và Markdown.
   - Tệp có thể đặt ở bất cứ đâu trong dự án. Mặc định tên tệp là `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. [Quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trong [tệp cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) thay đổi các tệp được đọc.

2. Tạo `từ điển`
   - Từ điển được tạo từ các tệp nội dung, mặc định trong `.intlayer/dictionary`.
   - Chúng được xuất ở nhiều định dạng để đáp ứng mọi nhu cầu và tối ưu hiệu năng.

3. Tạo kiểu cho từ điển

Từ các từ điển, Intlayer tạo kiểu để ứng dụng của bạn sử dụng được.

- Kiểu được lấy từ `tệp khai báo nội dung` và mặc định ghi vào `.intlayer/types`.
- [Module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), một tính năng của TypeScript, cho phép Intlayer mở rộng kiểu của chính nó, nhờ đó trình soạn thảo gợi ý các đối số có sẵn và bắt buộc. Kiểu từ điển và kiểu cấu hình ngôn ngữ được thêm vào `types/intlayer.d.ts`, được các gói khác sử dụng. `tsconfig.json` của bạn phải bao gồm thư mục `.intlayer/types`.

### Bước diễn giải từ điển

Trong ứng dụng, đọc nội dung bằng hook `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Hook phát hiện locale và trả về nội dung tương ứng. Nó cũng diễn giải markdown, xử lý số nhiều và hơn thế nữa.

> Để xem mọi tính năng của Intlayer, hãy đọc [tài liệu từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

## Nội dung từ xa

Bạn có thể khai báo nội dung cục bộ rồi xuất sang Studio để đội ngũ không chuyên kỹ thuật chỉnh sửa.

Bạn push và pull nội dung giữa Studio và ứng dụng, giống như dùng Git cho mã nguồn.

Với các từ điển được đưa ra ngoài lên Studio, Intlayer lấy từ điển từ xa và hợp nhất với từ điển cục bộ. Nếu dự án được cấu hình như vậy, việc này diễn ra khi ứng dụng khởi động (dev) hoặc build (prod).

## Trình chỉnh sửa trực quan

[Trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), nằm trong gói riêng `intlayer-editor`, cho phép chỉnh sửa nội dung một cách trực quan.

- [Trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

![trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- Server là một ứng dụng Fastify. Nó phản hồi yêu cầu của client và giúp nội dung ứng dụng (`dictionaries`, cấu hình) truy cập được ở phía client.
- Client là một ứng dụng Preact để tương tác với nội dung qua giao diện trực quan.

Khi bật trình soạn thảo, `useIntlayer` bọc mỗi chuỗi trong một `IntlayerNode`. Node này giao tiếp qua `window.postMessage` với trình soạn thảo trực quan, nơi hiển thị ứng dụng của bạn trong iframe. Trình soạn thảo lắng nghe các thông điệp và mô phỏng tương tác thật với nội dung, nên bạn sửa văn bản ngay trong ngữ cảnh ứng dụng.

## Tối ưu hóa build ứng dụng

Hai plugin giúp giảm kích thước bundle: `@intlayer/babel` và `@intlayer/swc`.

Chúng phân tích Abstract Syntax Tree (AST) của ứng dụng và thay các lời gọi hàm Intlayer bằng mã đã tối ưu. Nhờ đó bundle production chỉ import những từ điển được dùng, với chunking tốt hơn.

Khi phát triển, Intlayer import từ điển tĩnh từ một nơi tập trung, giúp trải nghiệm phát triển đơn giản.

Đặt `importMode = "dynamic"` trong phần `dictionary` của [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) để tải từ điển bằng dynamic import. Tùy chọn này mặc định tắt để tránh xử lý bất đồng bộ khi render.

- [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

> `@intlayer/babel` có sẵn mặc định trong `vite-intlayer`.

> `@intlayer/swc` không được cài mặc định cùng `next-intlayer`, vì plugin SWC trên Next.js vẫn đang thử nghiệm.

Để cấu hình build, xem [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Các gói

Intlayer gồm nhiều gói, mỗi gói có vai trò riêng trong quá trình dịch. Dưới đây là sơ đồ các gói:

<Tabs group="framework">
  <Tab label="React" value="react">

![các gói của intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![các gói của intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![các gói của intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![các gói của intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![các gói của intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![các gói của intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![các gói của intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![các gói của intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![các gói của intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Công cụ phát triển" value="dev-tools">

![các gói của intlayer: Công cụ phát triển](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Gói `intlayer` được sử dụng trong các ứng dụng để khai báo nội dung trong các tệp nội dung.

### Framework Frontend

<Tabs group="framework">
  <Tab label="React" value="react">

Gói `react-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Gói `next-intlayer` được sử dụng như một lớp trên `react-intlayer` để làm cho các từ điển Intlayer có thể sử dụng trong các ứng dụng Next.js. Nó tích hợp các tính năng thiết yếu để làm cho Intlayer hoạt động trong môi trường Next.js, chẳng hạn như middleware dịch thuật, định tuyến, hoặc cấu hình tệp `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Gói `vue-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Gói `nuxt-intlayer` là một module Nuxt để làm cho các từ điển Intlayer có thể sử dụng trong các ứng dụng Nuxt. Nó tích hợp các tính năng thiết yếu để làm cho Intlayer hoạt động trong môi trường Nuxt, chẳng hạn như middleware dịch thuật, định tuyến, hoặc cấu hình tệp `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Gói `svelte-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Gói `solid-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Gói `preact-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Gói `angular-intlayer` được sử dụng để diễn giải các từ điển Intlayer và làm cho chúng có thể sử dụng trong các ứng dụng Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Gói `astro-intlayer` cung cấp các công cụ cần thiết để tích hợp Intlayer vào các ứng dụng Astro. Nó cấu hình định tuyến theo locale và quản lý từ điển.

  </Tab>
  <Tab label="Remix" value="remix">

Gói `remix-intlayer` cung cấp các công cụ cần thiết để tích hợp Intlayer vào các ứng dụng Remix. Nó cấu hình định tuyến theo locale, ngữ cảnh phía máy chủ và quản lý từ điển.

  </Tab>
  <Tab label="React Native" value="react-native">

Gói `react-native-intlayer` cung cấp các công cụ tích hợp plugin để Intlayer hoạt động với Metro bundler.

  </Tab>
  <Tab label="Lit" value="lit">

Gói `lit-intlayer` cung cấp các công cụ và thành phần để diễn giải và sử dụng từ điển Intlayer trong các ứng dụng Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Gói `vanilla-intlayer` cung cấp các công cụ để tích hợp Intlayer vào các ứng dụng JavaScript thuần, HTML hoặc PHP.

  </Tab>
</Tabs>

### Framework Backend

<Tabs group="backend">
  <Tab label="Express" value="express">

Gói `express-intlayer` được sử dụng để dùng Intlayer trên backend Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Gói `fastify-intlayer` cung cấp một plugin cho các ứng dụng Fastify để xử lý internationalization. Nó phát hiện locale của người dùng và mở rộng (decorate) đối tượng request.

  </Tab>
  <Tab label="Hono" value="hono">

Gói `hono-intlayer` cung cấp một middleware cho các ứng dụng Hono để xử lý quốc tế hóa. Nó phát hiện ngôn ngữ của người dùng và điền vào đối tượng ngữ cảnh.

  </Tab>
  <Tab label="Elysia" value="elysia">

Gói `elysia-intlayer` cung cấp một plugin cho các ứng dụng Elysia để xử lý internationalization. Nó phát hiện locale của người dùng và tiêm một đối tượng `intlayer` vào route context.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Gói `adonis-intlayer` cung cấp một middleware cho các ứng dụng AdonisJS để xử lý quốc tế hóa. Nó phát hiện ngôn ngữ của người dùng và cung cấp các hàm dịch.

  </Tab>
</Tabs>

### Adapter tương thích

Các adapter tương thích giữ nguyên API của một thư viện i18n hiện có và phục vụ nó từ các từ điển Intlayer, giúp bạn chuyển đổi mà không cần viết lại các component.

- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Gói `@intlayer/i18next` cung cấp API của `i18next` (`init`, `t`, `changeLanguage`). Xem [adapter i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18next.md).
- Gói `@intlayer/react-i18next` cung cấp API của `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Xem [adapter react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-i18next.md).
- Gói `@intlayer/next-i18next` cung cấp API của `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Xem [adapter next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Gói `@intlayer/next-intl` cung cấp API của `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Xem [adapter next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md).
- Gói `@intlayer/use-intl` cung cấp API của `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` được xây dựng dựa trên gói này.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Gói `@intlayer/react-intl` cung cấp API của `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Xem [adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Gói `@intlayer/vue-i18n` cung cấp API của `vue-i18n` (`createI18n`, `useI18n`). Xem [adapter vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Gói `@intlayer/nuxtjs-i18n` cung cấp API của `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Xem [adapter @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Gói `@intlayer/svelte-i18n` cung cấp API của `svelte-i18n` (`_`, `locale`, `format`). Xem [adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Gói `@intlayer/lingui` cung cấp API của `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Xem [adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Gói `@intlayer/ngx-translate` cung cấp API của `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Xem [adapter ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Gói nội bộ

Các gói này vận hành các gói Intlayer khác. Thông thường bạn không cần tự cài đặt chúng.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Gói `@intlayer/core` là gói chính của Intlayer. Nó chứa các chức năng quản lý dịch thuật và từ điển. `@intlayer/core` đa nền tảng và được các gói khác sử dụng để thực hiện việc diễn giải từ điển.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Gói `@intlayer/engine` được sử dụng để giám sát các tập tin nội dung và tái tạo lại từ điển đã chỉnh sửa mỗi khi có thay đổi.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

Gói `@intlayer/entry` trả về đường dẫn entry của các từ điển Intlayer: các từ điển đã hợp nhất từ thư mục gốc, và các từ điển chưa hợp nhất, từ xa (remote), động (dynamic) và fetch từ các đường dẫn con `/unmerged`, `/remote`, `/dynamic` và `/fetch`. Vì việc tìm kiếm hệ thống tập tin từ trình duyệt là không thể, nên việc sử dụng các bundler như Webpack hoặc Rollup để lấy đường dẫn entry của các từ điển cũng không khả thi. Gói này và các đường dẫn con của nó được thiết kế để được alias, cho phép tối ưu hóa bundling trên nhiều bundler khác nhau như Vite, Webpack và Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Gói `@intlayer/config` được sử dụng để cấu hình các thiết lập của Intlayer, chẳng hạn như các ngôn ngữ có sẵn, các tham số middleware của Next.js, hoặc các thiết lập của trình soạn thảo tích hợp.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Gói `@intlayer/types` chứa các kiểu TypeScript được dùng chung bởi các gói Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Gói `@intlayer/api` là một SDK API để tương tác với backend.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Gói `@intlayer/backend-contract` mô tả các route và schema của API backend Intlayer. Gói này được dùng chung bởi backend, `@intlayer/api` và tài liệu OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Gói `@intlayer/editor` cung cấp các tiện ích liên quan đến trình chỉnh sửa từ điển. Nó đặc biệt bao gồm API để kết nối một ứng dụng với trình chỉnh sửa Intlayer, và các tiện ích để thao tác với các từ điển. Gói này hỗ trợ đa nền tảng.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Gói `@intlayer/design-system` chia sẻ các component UI giữa CMS và trình chỉnh sửa trực quan. Gói này cũng cung cấp các state, context và hook React để kết nối ứng dụng với trình chỉnh sửa trực quan, thông qua `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Công cụ cho terminal, trình soạn thảo code, linter và các AI agent của bạn.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

Gói `@intlayer/cli` có thể được sử dụng để tạo từ điển bằng lệnh `npx intlayer dictionaries build`. Nếu `intlayer` đã được cài đặt, CLI sẽ tự động được cài đặt và gói này không cần thiết.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Gói `@intlayer/mcp` cung cấp một server MCP (Model Context Protocol) mang đến sự hỗ trợ IDE được trang bị AI, được tùy chỉnh cho hệ sinh thái Intlayer. Nó tự động tải tài liệu và tích hợp với CLI của Intlayer.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Gói `@intlayer/lsp` cung cấp máy chủ Language Server Protocol (LSP) dành riêng cho Intlayer. Nó mang lại các tính năng IDE như Đi đến định nghĩa, Tìm tham chiếu, xem trước khi di chuột, tự động hoàn thành khóa từ điển và cảnh báo chẩn đoán.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Gói `eslint-plugin-intlayer` cung cấp các quy tắc ESLint và oxlint để phát hiện chuỗi chưa được dịch, xác thực định nghĩa từ điển và thực thi các phương pháp hay nhất về i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Gói `prettier-plugin-intlayer` định dạng các file khai báo nội dung của bạn: sắp xếp các locale của `t()`, các category của `plural()` và các điều kiện của `enu()`. Xem [plugin Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/prettier.md).

  </Tab>
</Tabs>

### Gói mở rộng

Các gói tùy chọn giúp bổ sung tính năng cho Intlayer hoặc tối ưu bundle của bạn.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Gói tùy chọn `intlayer-editor` bật trình soạn thảo trực quan, ví dụ với `react-intlayer`. Gói gồm hai phần: server và client.

Client là giao diện trình soạn thảo, nơi ứng dụng của bạn kết nối tới.

Server dựng trên Fastify nhận yêu cầu của trình soạn thảo và quản lý hoặc sửa đổi các tệp nội dung.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Gói `@intlayer/ai` cung cấp các khả năng SDK cho các ứng dụng Intlayer, cho phép dịch tự động và tạo nội dung bằng AI.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Gói `@intlayer/analytics` cung cấp các công cụ để thu thập số liệu lượt hiển thị nội dung, phân tích cấp độ trang/ngôn ngữ và nút, đồng thời hỗ trợ thử nghiệm A/B nội dung.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Gói `@intlayer/babel` cung cấp các công cụ tối ưu hóa việc bundling các từ điển cho các ứng dụng dựa trên Vite và Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Gói `@intlayer/swc` cung cấp các công cụ tối ưu hóa việc bundling các từ điển cho các ứng dụng Next.js.

  </Tab>
</Tabs>

### Gói tương thích framework

Các gói này tích hợp Intlayer với bundler của bạn.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Bao gồm plugin Vite để tích hợp Intlayer với [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), cũng như middleware để phát hiện ngôn ngữ ưu tiên của người dùng, quản lý cookie và xử lý chuyển hướng URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Gói `@intlayer/webpack` được sử dụng để cung cấp cấu hình Webpack nhằm giúp một ứng dụng dựa trên Webpack hoạt động với Intlayer. Gói này cũng cung cấp một plugin để thêm vào một ứng dụng Webpack hiện có.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Bao gồm các lệnh và plugin `react-scripts-intlayer` để tích hợp Intlayer với ứng dụng dựa trên Create React App. Các plugin này dựa trên [craco](https://craco.js.org/) và bao gồm cấu hình bổ sung cho bundler [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Plugin

Plugin được thêm vào trường `plugins` trong file cấu hình của bạn.

Plugin gắn vào quá trình build dictionary. Đọc file thông điệp JSON hoặc PO (next-intl, i18next, vue-i18n, react-intl, Lingui) không còn cần plugin: khai báo chúng bằng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md). Các package `@intlayer/sync-json-plugin` và `@intlayer/sync-po-plugin` đã deprecated trong v10.

## Trò chuyện với tài liệu thông minh của chúng tôi

- [Đặt câu hỏi của bạn với tài liệu thông minh của chúng tôi](https://intlayer.org/doc/chat)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Khi nào từ điển được xây dựng: tại build time hay runtime?">

Tại build time. Plugin Intlayer quét các tệp `.content.ts`, biên dịch chúng thành các từ điển tối ưu hóa, và ghi vào thư mục `.intlayer`. Trong môi trường phát triển, quá trình này diễn ra tự động mỗi khi bạn lưu tệp.

</Question>
<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Ít hơn nhiều so with các cấu hình dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Mã hiển thị trên server phân giải nội dung ngay trên server, và compiler tại thời điểm build thay thế các lệnh gọi `useIntlayer` bằng chính xác các mục từ điển mà component sử dụng, do đó các khóa và ngôn ngữ không sử dụng sẽ bị loại bỏ. [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo từng locale. So với các giải pháp thông thường, Intlayer giảm kích thước bundle và trang tới 50%. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Có, theo hai cách. Bạn có thể di chuyển nội dung dần dần bằng [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) hoặc [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md). Hoặc bạn có thể giữ nguyên API hiện tại: [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác các API tương tự như `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` và `Lingui`, nhưng chạy trên các từ điển Intlayer, nhờ đó chỉ có các lệnh import thay đổi còn mã component vẫn giữ nguyên.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Khai báo chúng bằng [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md), và các tệp `/messages/{locale}/{namespace}.json` vẫn là nguồn chân lý. [Plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) cho danh mục gettext vẫn hoạt động, nhưng đã deprecated trong v10. [Tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép tách nội dung theo ngôn ngữ thay vì gộp các locale trong một tệp.

- [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Đối với quy trình làm việc hoàn toàn tự động, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build trên mã JSX, TSX, Vue và Svelte, tạo từ điển trên mỗi thay đổi mà không cần quản lý khóa thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: trải nghiệm tương tự trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa, và cảnh báo khi khóa chưa được khai báo ở bất kỳ đâu. Hỗ trợ cả các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa.

</Question>
<Question title="Thư mục .intlayer là gì và tôi có nên commit nó vào git không?">

Thư mục này là đầu ra được tạo: các từ điển đã biên dịch và các kiểu dữ liệu TypeScript được tạo. Nó hoàn toàn được sinh ra từ các tệp nội dung của bạn, vì vậy nên thêm vào `.gitignore` và tạo lại trong CI/CD bằng lệnh `intlayer build`.

</Question>
<Question title="Locale hoạt động được xác định như thế nào?">

Ưu tiên đầu tiên là tiền tố URL, khi `routing.mode` sử dụng nó. Sau đó là locale lưu trong các nguồn của `routing.storage` (mặc định là cookie), rồi tiêu đề `Accept-Language`, cuối cùng là locale mặc định của bạn. Locale mà người dùng chọn một cách rõ ràng sẽ được lưu lại, vì vậy nó vẫn được giữ ở lần truy cập tiếp theo. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Sự khác biệt giữa từ điển cục bộ và từ điển từ xa (remote) là gì?">

Từ điển cục bộ được khai báo trong codebase của bạn và được biên dịch cùng ứng dụng. Từ điển từ xa được quản lý trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) và được phân giải khi chạy, vì vậy nó có thể thay đổi mà không cần triển khai lại. Cả hai đều được đọc thông qua cùng các hook, và nội dung từ xa sẽ quay về khai báo cục bộ khi không khả dụng.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Intlayer có hoạt động mà không cần TypeScript không?">

Có. Các tệp nội dung có thể được viết bằng TypeScript, JavaScript, ESM, CommonJS, hoặc JSON. Tuy nhiên, TypeScript mang lại lợi thế tự động kiểm tra kiểu và gợi ý hoàn thành khóa trong trình soạn thảo của bạn.

</Question>
<Question title="Server rendering và client rendering chia sẻ cùng một nội dung như thế nào?">

Server giải quyết nội dung của các component render trên server trực tiếp, do đó không có từ điển nào được gửi tới client cho các component đó. Client component chỉ nhận các từ điển cần thiết cho tính tương tác trong trình duyệt.

</Question>
<Question title="Làm thế nào Intlayer tránh lỗi hydration mismatch liên quan đến ngôn ngữ?">

Ngôn ngữ được xác định một lần trên server và truyền tới client provider thay vì phát hiện lại trong trình duyệt, đảm bảo đầu ra HTML của server và client khớp nhau hoàn toàn.

</Question>
<Question title="Tôi có thể dùng Intlayer mà không cần provider toàn cục không?">

Có. `getIntlayer` và `getDictionary` là các hàm thông thường không cần provider nào, và `useIntlayer` cũng hoạt động bên ngoài provider. Khi không truyền locale, chúng resolve locale của request hiện tại trên server (qua middleware Intlayer của Express, Fastify, Hono, AdonisJS, Elysia, Remix và Astro, hoặc `IntlayerProvider` trong React Server Components), sau đó là locale mà bộ chuyển ngôn ngữ của bạn lưu trong trình duyệt, rồi đến `defaultLocale`. Khi dùng với `await`, `getIntlayer` cũng có thể chờ locale của request khi locale này chỉ đọc được bất đồng bộ, như `headers()` và `cookies()` của Next.js. Mỗi request resolve cookies và headers của riêng nó, nên những người dùng đồng thời không bao giờ dùng chung locale. Xem [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getIntlayer.md)

Khác biệt nằm ở tính reactive và chi phí render, không phải nội dung:

- **Với provider**, locale nằm trong state của framework. Mỗi `useIntlayer` đăng ký theo dõi nó, nên khi đổi locale các component được render lại tại chỗ, không cần reload. Trên trang được render ở server, provider chuyển cho client đúng locale mà server đã render, nên markup luôn khớp. Chi phí là code của provider trong bundle và việc render lại các consumer ở mỗi lần đổi.
- **Không có provider**, một lần đọc là một lời gọi hàm được memoize: không đọc context, không đăng ký, và cùng một object được trả về cho cùng `key + locale`. Không có gì được render lại khi đổi locale: locale mới xuất hiện ở lời gọi tiếp theo, thường là sau khi điều hướng hoặc reload. Locale đã lưu được đọc một lần và được cache đến lần đổi tiếp theo, thêm khoảng 100 byte (gzip) vào một bundle vốn đã có Intlayer. Đánh đổi nằm ở các trang render ở server nằm ngoài mọi tích hợp request: server render `defaultLocale` trong khi trình duyệt đọc locale đã lưu, có thể gây ra hydration mismatch.

Giữ provider cho các ứng dụng tương tác đổi locale tại chỗ hoặc render ở server. Bỏ provider cho backend, script, trang tĩnh có locale lấy từ URL (hãy truyền nó rõ ràng), hoặc code chỉ đọc nội dung một lần.

</Question>
<Question title="Tôi có cần rebuild khi thêm bản dịch không?">

Trong môi trường phát triển thì không: plugin theo dõi các tệp nội dung của bạn và build lại các từ điển bị ảnh hưởng khi lưu. Trong production, các từ điển là một phần của bản build, trừ khi nội dung là từ xa, khi đó [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) và [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md) áp dụng thay đổi mà không cần triển khai lại.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md)

</Question>

</FAQ>
