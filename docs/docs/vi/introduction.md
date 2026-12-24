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

# Bắt đầu với Intlayer: i18n cho mọi framework

Intlayer là thư viện quốc tế hóa (i18n) mã nguồn mở cho ứng dụng JavaScript và TypeScript. Bạn khai báo văn bản của một component trong một tệp ngay bên cạnh, bằng mọi ngôn ngữ, và đọc nó bằng một hook duy nhất.

## Ví dụ về cách sử dụng

![Thư mục Home chứa component Home.tsx và tệp nội dung home.content.ts của nó](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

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

## Chọn framework của bạn

Mỗi hướng dẫn đi từ cài đặt đến một ứng dụng đa ngôn ngữ chạy được.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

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

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_lit.md)

### Các thiết lập front-end khác

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_elysia.md)

## Tại sao chọn Intlayer thay vì các giải pháp thay thế?

Với một catalog JSON tập trung, một trang thường tải cả văn bản của trang khác và ngôn ngữ khác. Intlayer biên dịch nội dung theo từng component: một trang nhận văn bản của các component mà nó dùng, và [dictionary động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) giới hạn ở ngôn ngữ hiện tại. Bạn cũng có thể di chuyển hoặc xóa thư mục của một tính năng cùng với văn bản của nó, và AI agent tìm thấy cả hai ở cùng một chỗ.

![Kích thước thư viện trên Next.js, nén gzip: 5,2 KiB cho next-intlayer, 12,2 cho lingui, 13,2 cho next-intl và 21,3 cho next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Xem [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md) cho các framework khác, và [tại sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) để so sánh từng tính năng.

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

| Trình soạn thảo trực quan                                                                                                                                                                                                           | `npx intlayer fill`                                                                                                                                                             |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![Lệnh npx intlayer fill dịch một tiêu đề sang tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Các loại nội dung

Một trường của [tệp nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md) có thể chứa nhiều hơn một bản dịch:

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

## Đóng góp & Phản hồi

Bạn thấy lỗi hoặc thiếu hướng dẫn? Hãy mở issue hoặc pull request trên [GitHub](https://github.com/aymericzip/intlayer).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Trên Next.js, thư viện nặng 5,2 KB khi nén gzip, so với 13,2 KB của `next-intl` và 21,3 KB của `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)). Phần còn lại là văn bản của bạn: tải từng ngôn ngữ một với [dictionary động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md), và loại bỏ các trường không dùng bằng tùy chọn `purge` ([tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)).

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Có. Các [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp cùng API với `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` và `Lingui`, nhưng đọc dictionary của Intlayer. Component của bạn giữ nguyên. Để chuyển dần sang `useIntlayer`, hãy làm theo các [hướng dẫn di chuyển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md).

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Trỏ một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tới các tệp JSON hoặc gettext PO của bạn, Intlayer sẽ đọc và ghi chúng tại chỗ. Ở v9, hãy dùng plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md). Các tệp `.content` cũng có thể được tách [theo ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md).

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) lấy văn bản ra khỏi component và ghi một tệp `.content` bên cạnh mỗi component. [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build. Văn bản chỉ tồn tại lúc runtime, như thông báo từ API, vẫn phải được khai báo.

</Question>
<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng JavaScript?">

| Cách tiếp cận             | Thư viện                                                                | Đánh đổi                                                                                                |
| :------------------------ | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| Catalog lúc runtime       | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Trưởng thành, nhưng mặc định không có kiểu và tải nguyên cả namespace                                   |
| Thông điệp được biên dịch | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Bundle nhẹ hơn và có kiểu một phần, nhưng catalog vẫn tập trung. `next-intl` cần bước trích xuất của nó |
| Nội dung theo component   | `Intlayer`                                                              | Kiểu, tree shaking và công cụ chỉnh sửa dùng chung các tệp nội dung                                     |

Xem [tại sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) để có so sánh chi tiết.

</Question>
<Question title="Làm cách nào để tự động dịch ứng dụng bằng AI?">

Chạy [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md). Lệnh này dịch nội dung còn thiếu bằng nhà cung cấp AI và API key của chính bạn. Trong [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md), thêm `--git-diff` để chỉ dịch những gì đã thay đổi trên branch.

</Question>
<Question title="Làm cách nào để tìm các bản dịch còn thiếu?">

Chạy `npx intlayer test`. Lệnh này báo lỗi khi một ngôn ngữ chưa đầy đủ, nên CI của bạn có thể chặn merge. Xem [kiểm thử nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/testing.md).

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định: `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"` và `"search-params"`. Mỗi ngôn ngữ cũng có thể có [domain riêng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_domains.md). Trong mọi trường hợp, `getMultilingualUrls` tạo các liên kết `hreflang`. Xem [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

</Question>
<Question title="Làm thế nào người dịch và biên tập viên có thể làm việc mà không cần chạm vào mã?">

Trong [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), họ nhấp vào một văn bản của ứng dụng đang chạy, và thay đổi được ghi vào tệp nội dung của bạn. Trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), nội dung được quản lý bên ngoài code, và [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) cập nhật ứng dụng mà không cần deploy.

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả dự án thương mại. Điều này áp dụng cho thư viện, CLI, compiler và trình soạn thảo trực quan. Intlayer Studio bản hosted là dịch vụ trả phí tùy chọn, và bạn có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

</Question>

</FAQ>
