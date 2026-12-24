---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Bắt đầu với Intlayer: i18n cho mọi framework"
description: "Dịch ứng dụng Next.js, React, Vue, Svelte, Angular, Astro hoặc backend Node.js với Intlayer. Xem code trông như thế nào, rồi mở hướng dẫn cho framework của bạn."
keywords:
  - Giới thiệu
  - Bắt đầu
  - Intlayer
  - Ứng dụng
  - Các gói
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Tài liệu

Tại đây, bạn sẽ tìm thấy mọi thứ bạn cần để tích hợp, định cấu hình và làm chủ Intlayer cho mọi nhu cầu quốc tế hóa (i18n) của mình, cho dù bạn đang làm việc với Next.js, React, Vite, Express hay một môi trường JavaScript khác.

## Giới thiệu

### Intlayer là gì?

Intlayer là thư viện quốc tế hóa (i18n) mã nguồn mở cho ứng dụng JavaScript và TypeScript. Bạn khai báo văn bản của một component trong một tệp ngay bên cạnh, bằng mọi ngôn ngữ, và đọc nó bằng một hook duy nhất.

Intlayer cũng cung cấp một trình soạn thảo trực quan tùy chọn cho phép bạn dễ dàng chỉnh sửa và quản lý nội dung của mình.

### Ví dụ về cách sử dụng

![Thư mục Home chứa component Home.tsx và tệp nội dung home.content.ts của nó](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Khai báo văn bản của component:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      vi: "Chào Thế giới",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "vi": "Chào Thế giới"
      }
    }
  }
}
```

Sau đó đọc nó bằng `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Khi build, Intlayer biên dịch các tệp nội dung thành dictionary có kiểu, nên editor của bạn tự động hoàn thành từng trường. Chi tiết có trong [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md).

### Tại sao chọn Intlayer thay vì các giải pháp thay thế?

So với `next-intl` hoặc `i18next`, Intlayer tích hợp sẵn các tối ưu hóa sau:

<AccordionGroup>
<Accordion header="Kích thước Bundle (Bundle size)">

Thay vì tải các tệp JSON khổng lồ vào các trang của bạn, chỉ tải nội dung cần thiết. Intlayer giúp **giảm kích thước bundle và trang của bạn lên tới 50%**.

![Kích thước thư viện trên Next.js, nén gzip: 5,2 KiB cho next-intlayer, 12,2 cho lingui, 13,2 cho next-intl và 21,3 cho next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì (Maintainability)">

Việc định phạm vi (scoping) nội dung ứng dụng của bạn **tạo điều kiện cho việc bảo trì** các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải chịu gánh nặng khi xem xét toàn bộ cơ sở mã nội dung của bạn. Ngoài ra, Intlayer **được định kiểu hoàn toàn (fully typed)** để đảm bảo độ chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="Đại lý AI (AI Agent)">

Việc đặt nội dung cùng vị trí **làm giảm ngữ cảnh cần thiết** đối với các Mô hình Ngôn ngữ Lớn (LLM). Intlayer cũng đi kèm với một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch bị thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để làm cho trải nghiệm của nhà phát triển (DX) trở nên mượt mà hơn cho các đại lý AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa (Automation)">

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp một **trình biên dịch (compiler)** để tự động hóa việc trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Lệnh npx intlayer fill dịch một tiêu đề sang tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Hiệu suất (Performance)">

Việc kết nối các tệp JSON khổng lồ với các thành phần (components) có thể dẫn đến các vấn đề về hiệu suất và khả năng phản hồi. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm build (build time).

</Accordion>
<Accordion header="Mở rộng với những người không phải nhà phát triển (Scaling with non-dev)">

Không chỉ là một giải pháp i18n, Intlayer cung cấp một **[trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) có thể tự lưu trữ** và một **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ của mình theo **thời gian thực**, giúp việc cộng tác với người dịch, copywriter và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Các tính năng chính

| Bạn muốn                                              | Hãy dùng                                                                                                                                                                                      |
| :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Để người dịch sửa văn bản ngay trong ứng dụng         | [Trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)                                                                          |
| Thay đổi nội dung mà không cần deploy lại             | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)                                                                                           |
| Dịch nội dung còn thiếu bằng LLM bạn chọn             | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)                                                                                              |
| Tìm bản dịch còn thiếu, ở máy local hoặc trong CI     | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md)                                                                                               |
| Trích xuất văn bản từ các component có sẵn            | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) |
| Giữ API của `i18next`, `next-intl` hoặc `vue-i18n`    | [Adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)                                                                                               |
| Nhảy tới tệp nội dung và xem trước bản dịch trong IDE | [Tiện ích VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)           |
| Cung cấp tài liệu và lệnh cho AI agent của bạn        | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)             |
| Phát hiện văn bản hardcode                            | [Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)                                                                                                      |
| Thiết lập locale và routing, tra cứu một lệnh         | [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)                 |

## Các khái niệm cốt lõi

### Từ điển (Dictionary)

Tổ chức nội dung đa ngôn ngữ của bạn gần với mã để giữ cho mọi thứ nhất quán và dễ bảo trì.

- [Bắt đầu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Dịch thuật (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)
- [Số nhiều (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [Lựa chọn (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md)
- [Liệt kê (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md)
- [Điều kiện (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/condition.md)
- [Giới tính (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [Chèn (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Nhúng tệp (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)
- [Lồng nhau (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md)
- [Lấy hàm (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md)
- [Xác thực schema (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/schema.md)

### Môi trường & Tích hợp

Mỗi hướng dẫn đi từ cài đặt đến một ứng dụng đa ngôn ngữ chạy được.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vinext.md)
- [Intlayer với next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-intl.md)
- [Intlayer với next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_lit.md)

#### Các thiết lập front-end khác

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_elysia.md)

## Đóng góp & Phản hồi

Bạn thấy lỗi hoặc thiếu hướng dẫn? Hãy mở issue hoặc pull request trên [GitHub](https://github.com/aymericzip/intlayer).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer được sử dụng để làm gì?">

Intlayer là thư viện quốc tế hóa (i18n) cho các ứng dụng JavaScript và TypeScript. Bạn khai báo nội dung component ngay bên cạnh component trong tệp `.content.ts`, Intlayer biên dịch các khai báo đó thành từ điển có kiểu dữ liệu tại thời điểm build, và các component của bạn đọc chúng qua hook như `useIntlayer`. Thư viện bao gồm dịch thuật, quy tắc số nhiều, giới tính, Markdown, định tuyến theo locale, metadata SEO, dịch tự động bằng AI, và visual editor cho người không chuyên.

</Question>
<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Trên Next.js, thư viện nặng 5,2 KB khi nén gzip, so với 13,2 KB của `next-intl` và 21,3 KB của `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)). Phần còn lại là văn bản của bạn: tải từng ngôn ngữ một với [dictionary động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md), và loại bỏ các trường không dùng bằng tùy chọn `purge` ([tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Có. Các [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp cùng API với `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` và `Lingui`, nhưng đọc dictionary của Intlayer. Component của bạn giữ nguyên. Để chuyển dần sang `useIntlayer`, hãy làm theo các [hướng dẫn di chuyển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md).

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Trỏ một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tới các tệp JSON hoặc gettext PO của bạn, Intlayer sẽ đọc và ghi chúng tại chỗ. Ở v9, hãy dùng plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md). Các tệp `.content` cũng có thể được tách [theo ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md).

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) lấy văn bản ra khỏi component và ghi một tệp `.content` bên cạnh mỗi component.

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build. Văn bản chỉ tồn tại lúc runtime, như thông báo từ API, vẫn phải được khai báo.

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
<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng JavaScript?">

Lĩnh vực này được chia thành ba thế hệ:

- **Thư viện catalog runtime**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Trưởng thành, nhưng mặc định không có kiểu và tải nguyên cả namespace.
- **Thư viện tin nhắn thời điểm biên dịch**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Bundle nhẹ hơn và có kiểu một phần, nhưng catalog vẫn tập trung. `next-intl` cần bước trích xuất của nó.
- **Thư viện lớp nội dung (Content layer)**: `Intlayer`. Kiểu, tree shaking và công cụ chỉnh sửa dùng chung các tệp nội dung.

Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Intlayer hỗ trợ những framework nào?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro với mọi framework island, React Native với Expo, Lynx, và ở phía máy chủ là Express, Fastify, NestJS, Hono, Elysia và AdonisJS. Mỗi nền tảng đều có hướng dẫn riêng trong phần [môi trường](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/introduction.md).

- [môi trường](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/introduction.md)

</Question>
<Question title="Tại sao nên khai báo nội dung cạnh component thay vì trong tệp JSON tập trung?">

Có ba lý do. Trang chỉ tải những mục mà component của nó hiển thị, không phải toàn bộ namespace, nên bundle nhỏ hơn. Bạn có thể sao chép hoặc xóa cả thư mục tính năng trong một lần, không để lại khóa mồ côi trong catalog dùng chung. Và agent AI khi chỉnh sửa component sẽ tìm thấy nội dung ngay trong cùng thư mục. Xem [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md).

- [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md)

</Question>
<Question title="Làm cách nào để tự động dịch ứng dụng bằng AI?">

Chạy [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md). Lệnh này dịch nội dung còn thiếu bằng nhà cung cấp AI và API key của chính bạn. Trong [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md), thêm `--git-diff` để chỉ dịch những gì đã thay đổi trên branch.

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Làm cách nào để tìm các bản dịch còn thiếu?">

Chạy `npx intlayer test`. Lệnh này sẽ báo lỗi nếu có bất kỳ locale đã khai báo nào bị thiếu nội dung, đảm bảo không có chuỗi chưa dịch nào lọt vào môi trường production. Tiện ích mở rộng VS Code đánh dấu các lỗi này ngay trong trình soạn thảo, và plugin ESLint gắn cờ các chuỗi văn bản thuần chưa được bọc. Xem [kiểm thử nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md).

- [Tiện ích mở rộng chính thức cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Plugin ESLint | Quy tắc Lint cho Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)
- [kiểm thử nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md)

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định: `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"` và `"search-params"`. Mỗi ngôn ngữ cũng có thể có [domain riêng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_domains.md). Trong mọi trường hợp, `getMultilingualUrls` tạo các liên kết `hreflang`. Xem [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm thế nào người dịch và biên tập viên có thể làm việc mà không cần chạm vào mã?">

Trong [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), họ nhấp vào một văn bản của ứng dụng đang chạy, và thay đổi được ghi vào tệp nội dung của bạn. Trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), nội dung được quản lý bên ngoài code, và [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) cập nhật ứng dụng mà không cần deploy.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [intlayer live: đồng bộ nội dung CMS khi chạy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả dự án thương mại. Điều này áp dụng cho thư viện, CLI, compiler và trình soạn thảo trực quan. Intlayer Studio bản hosted là dịch vụ trả phí tùy chọn, và bạn có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
