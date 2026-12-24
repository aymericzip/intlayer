---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Vì sao chọn Intlayer? Ưu điểm so với các thư viện i18n khác"
description: Khám phá những lợi ích và ưu điểm của việc sử dụng Intlayer trong các dự án của bạn. Hiểu tại sao Intlayer nổi bật giữa các khung khác.
keywords:
  - Lợi ích
  - Ưu điểm
  - Intlayer
  - Khung
  - So sánh
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Thêm phần Tại sao Intlayer thay thế"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Phát hành Trình biên dịch"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Cập nhật bảng so sánh"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Tại sao bạn nên cân nhắc sử dụng Intlayer?

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer là gì?

**Intlayer** là một thư viện quốc tế hóa được thiết kế đặc biệt cho các nhà phát triển JavaScript. Nó cho phép khai báo nội dung của bạn ở bất cứ đâu trong mã của bạn. Nó chuyển đổi các khai báo nội dung đa ngôn ngữ thành các từ điển có cấu trúc để tích hợp dễ dàng vào mã của bạn. Sử dụng TypeScript, **Intlayer** làm cho quá trình phát triển của bạn mạnh mẽ và hiệu quả hơn.

## Tại sao Intlayer thay thế các lựa chọn thay thế?

So với `next-intl` hay `i18next`, Intlayer tích hợp sẵn các tối ưu sau:

<AccordionGroup>
<Accordion header="Kích thước bundle">

Mỗi trang chỉ tải nội dung nó dùng, không tải cả tệp JSON. Nhờ đó **bundle và trang giảm tới 50%**.

![JavaScript tải xuống mỗi trang với 13 cấu hình i18n cho Next.js, static và scoped dynamic: từ 145.2 KB với next-intlayer đến 281.4 KB với tolgee, so với 144.3 KB khi không có i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

Nội dung được tách theo tính năng, giúp **dễ bảo trì** các ứng dụng lớn: sao chép hoặc xóa một thư mục tính năng mà không cần rà soát toàn bộ nội dung. Intlayer cũng **được định kiểu đầy đủ**, nên nội dung luôn chính xác.

</Accordion>
<Accordion header="Đại lý AI">

Nội dung đặt cạnh component **giảm ngữ cảnh** mà một mô hình ngôn ngữ lớn (LLM) cần. Các AI agent còn có **CLI** để tìm bản dịch thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tính năng">

Những tính năng các giải pháp i18n khác không có: [hỗ trợ Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md), [lấy nội dung bên ngoài](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md), [tải nội dung từ tệp](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md), [cập nhật nội dung trực tiếp](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md), [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) và hơn thế.

- [Hỗ trợ Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [tìm nạp nội dung bên ngoài](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md)
- [nội dung tệp loading](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)
- [cập nhật nội dung trực tiếp](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md)
- [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Tự động hóa">

Dịch trong pipeline CI/CD bằng LLM bạn chọn, theo giá của nhà cung cấp AI của bạn. **Trình biên dịch** tự trích xuất nội dung, và [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) giúp **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Gắn các tệp JSON lớn vào component có thể làm giảm hiệu năng và độ phản ứng. Intlayer tối ưu việc tải nội dung ngay khi build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** tự lưu trữ và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** cho phép người dịch, người viết nội dung và đồng đội quản lý nội dung theo **thời gian thực**. Nội dung được lưu cục bộ, từ xa hoặc cả hai.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Thiết kế khung chéo">

Bạn dùng nhiều framework (React, React Native, Vue, Angular, Svelte, v.v.)? Intlayer cung cấp **một cú pháp và cách triển khai chung trên các framework frontend chính**, và bạn có thể chia sẻ khai báo nội dung giữa design system, ứng dụng và backend.

</Accordion>
</AccordionGroup>

## Tại sao Intlayer được tạo ra?

Intlayer giải quyết vấn đề chung của các thư viện i18n như `next-intl`, `react-i18next`, `react-intl`, `next-i18next` và `vue-i18n`: chúng quản lý nội dung tại một nơi tập trung. Ví dụ:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Hoặc ở đây sử dụng namespaces:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Kiến trúc này làm chậm việc phát triển và khiến codebase khó bảo trì hơn:

1. **Đối với bất kỳ component mới nào được tạo, bạn nên:**
   - Tạo resource/namespace mới trong thư mục `locales`
   - Nhớ import namespace mới trong page của bạn
   - Dịch nội dung của bạn (thường được thực hiện thủ công bằng copy/paste từ các nhà cung cấp AI)

2. **Đối với bất kỳ thay đổi nào được thực hiện trên components của bạn, bạn nên:**
   - Tìm kiếm resource/namespace liên quan (xa component)
   - Dịch nội dung của bạn
   - Đảm bảo nội dung của bạn được cập nhật cho bất kỳ locale nào
   - Xác minh namespace của bạn không bao gồm các keys/values không được sử dụng
   - Đảm bảo cấu trúc của các tệp JSON của bạn giống nhau cho tất cả locales

Các dự án chuyên nghiệp thường thêm nền tảng bản địa hóa để quản lý bản dịch, và chi phí tăng dần khi dự án lớn lên.

Intlayer tách nội dung theo từng component và giữ nó ngay cạnh component, như cách ta thường làm với CSS (`styled-components`), kiểu, tài liệu (`storybook`) hay unit test (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      vi: "Xin chào Thế giới",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Cách tiếp cận này cho phép bạn:

1. **Tăng tốc độ phát triển**
   - Các tệp `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` có thể được tạo bằng cách sử dụng extension VSCode
   - Các công cụ hoàn thành tự động AI trong IDE của bạn (như GitHub Copilot) có thể giúp bạn khai báo nội dung của bạn, giảm copy/paste

2. **Làm sạch codebase của bạn**
   - Giảm độ phức tạp
   - Tăng khả năng bảo trì

3. **Sao chép components và nội dung liên quan của chúng dễ dàng hơn (Ví dụ: login/register components, vv)**
   - Bằng cách hạn chế rủi ro tác động đến nội dung của các components khác
   - Bằng cách copy/paste nội dung của bạn từ ứng dụng này sang ứng dụng khác mà không cần phụ thuộc bên ngoài

4. **Tránh làm ô nhiễm codebase của bạn bằng các keys/values không được sử dụng cho các components không được sử dụng**
   - Nếu bạn không sử dụng một component, Intlayer sẽ không import nội dung liên quan của nó
   - Nếu bạn xóa một component, bạn sẽ dễ dàng nhớ để xóa nội dung liên quan của nó vì nó sẽ có trong cùng một thư mục

5. **Giảm chi phí suy luận cho các AI agents để khai báo nội dung đa ngôn ngữ của bạn**
   - AI agent sẽ không phải quét toàn bộ codebase của bạn để biết nơi triển khai nội dung của bạn
   - Dịch có thể dễ dàng thực hiện bằng các công cụ hoàn thành tự động AI trong IDE của bạn (như GitHub Copilot)

6. **Tối ưu hóa hiệu suất tải**
   - Nếu một component được lazy-loaded, nội dung liên quan của nó sẽ được tải cùng lúc

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các tính năng bổ sung của Intlayer

| Tính năng                                                                                                                       | Mô tả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Hỗ trợ đa Framework**<br><br>Hoạt động với mọi framework và thư viện chính, gồm Next.js, React, Vite, Vue.js, Nuxt, Preact, Express và hơn thế.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Quản lý nội dung được hỗ trợ bởi JavaScript**<br><br>Định nghĩa và quản lý nội dung với sự linh hoạt của JavaScript. <br><br> - [Khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compiler**<br><br>Trích xuất nội dung từ component và tạo tệp từ điển.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Tệp khai báo nội dung theo Locale**<br><br>Chỉ khai báo nội dung một lần, trước khi tự động sinh, để phát triển nhanh hơn.<br><br> - [Tệp khai báo nội dung theo Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Môi trường An toàn về Kiểu**<br><br>TypeScript bắt lỗi trong nội dung và mã, còn IDE tự động hoàn thành.<br><br> - [Cấu hình TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Thiết lập đơn giản**<br><br>Bắt đầu với cấu hình tối thiểu. Quốc tế hóa, định tuyến, AI, build và xử lý nội dung đều tùy chỉnh được. <br><br> - [Khám phá tích hợp Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Truy xuất nội dung được đơn giản hóa**<br><br>Một hook trả về toàn bộ nội dung, không cần gọi `t` cho từng chuỗi.<br><br> - [Tích hợp React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Triển khai thành phần máy chủ nhất quán**<br><br>Client component và server component của Next.js dùng cùng một mã, không cần truyền hàm `t`. <br><br> - [Server Components](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Codebase được tổ chức**<br><br>1 component = 1 từ điển trong cùng thư mục, nên bản dịch dễ tìm và dễ bảo trì. <br><br> - [Cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Định tuyến nâng cao**<br><br>Hỗ trợ định tuyến đầy đủ, kể cả cấu trúc phức tạp, cho Next.js, React, Vite, Vue.js, v.v.<br><br> - [Khám phá tích hợp Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Hỗ trợ Markdown**<br><br>Nhập tệp cục bộ và Markdown từ xa cho các trang đa ngôn ngữ như chính sách quyền riêng tư hay tài liệu, và đọc metadata Markdown trong mã.<br><br> - [Content files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Trình chỉnh sửa hình ảnh & Intlayer Studio miễn phí**<br><br>Người viết nội dung dùng trình chỉnh sửa trực quan miễn phí và Intlayer Studio, không cần nền tảng bản địa hóa. Đồng bộ nội dung qua Git, hoặc chuyển một phần hay toàn bộ sang Intlayer Studio.<br><br> - [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Nội dung có thể Tree-shakable**<br><br>Tải nội dung theo component và loại nội dung không dùng khỏi bundle. Hỗ trợ lazy loading. <br><br> - [Tối ưu hóa bản dựng ứng dụng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Kết xuất tĩnh**<br><br>Không cản trở kết xuất tĩnh. <br><br> - [Tích hợp Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Dịch được hỗ trợ bởi AI**<br><br>Dịch website sang 231 ngôn ngữ chỉ với một cú nhấp, bằng nhà cung cấp AI và API key của bạn. <br><br> - [Tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) <br> - [Tự động điền](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md)                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Tích hợp MCP Server**<br><br>Máy chủ MCP (Model Context Protocol) để quản lý nội dung và quy trình i18n ngay từ IDE. <br><br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Phần mở rộng VSCode**<br><br>Quản lý nội dung và bản dịch, build từ điển, dịch và hơn thế. <br><br> - [VSCode Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Khả năng tương tác**<br><br>Hoạt động với react-i18next, next-i18next, next-intl và react-intl. <br><br> - [Intlayer và react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_react-intl.md) <br> - [Intlayer và next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-intl.md) <br> - [Intlayer và next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-i18next.md) <br> - [Compat adapter của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) |
| Testing Missing Translations (CLI/CI)                                                                                           | ✅ CLI: npx intlayer content test (CI-friendly audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## So sánh Intlayer với các giải pháp khác

| Tính năng                                        | `intlayer`                                                                                                                                 | `react-i18next`                                                                                        | `react-intl` (FormatJS)                                                                                                       | `lingui`                                                            | `next-intl`                                                    | `next-i18next`                                                                                         | `vue-i18n`                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| **Bản dịch gần các Component**                   | ✅ Có, nội dung được đặt cùng với mỗi component                                                                                            | ❌ Không                                                                                               | ❌ Không                                                                                                                      | ❌ Không                                                            | ❌ Không                                                       | ❌ Không                                                                                               | ✅ Có - sử dụng `Single File Components` (SFCs)                |
| **Tích hợp TypeScript**                          | ✅ Nâng cao, các kiểu được tạo tự động một cách nghiêm ngặt                                                                                | ⚠️ Cơ bản; cần cấu hình thêm để đảm bảo an toàn                                                        | ✅ Tốt, nhưng ít nghiêm ngặt hơn                                                                                              | ⚠️ Typings, cần cấu hình                                            | ✅ Tốt                                                         | ⚠️ Cơ bản                                                                                              | ✅ Tốt (có loại; key-safety cần thiết lập)                     |
| **Phát hiện bản dịch bị thiếu**                  | ✅ Lỗi TypeScript và lỗi/cảnh báo thời gian xây dựng                                                                                       | ⚠️ Chủ yếu là chuỗi fallback tại runtime                                                               | ⚠️ Chuỗi fallback                                                                                                             | ⚠️ Cần cấu hình thêm                                                | ⚠️ Fallback runtime                                            | ⚠️ Fallback runtime                                                                                    | ⚠️ Fallback/cảnh báo runtime (có thể cấu hình)                 |
| **Nội dung phong phú (JSX/Markdown/components)** | ✅ Hỗ trợ trực tiếp                                                                                                                        | ⚠️ Hạn chế / chỉ nội suy                                                                               | ⚠️ Cú pháp ICU, không phải JSX thực sự                                                                                        | ⚠️ Hạn chế                                                          | ❌ Không được thiết kế cho các nút phong phú                   | ⚠️ Hạn chế                                                                                             | ⚠️ Hạn chế (components qua `<i18n-t>`, Markdown qua plugins)   |
| **Dịch được cung cấp bởi AI**                    | ✅ Có, hỗ trợ nhiều nhà cung cấp AI. Có thể sử dụng bằng khóa API của riêng bạn. Xem xét ngữ cảnh của ứng dụng và phạm vi nội dung của bạn | ❌ Không                                                                                               | ❌ Không                                                                                                                      | ❌ Không                                                            | ❌ Không                                                       | ❌ Không                                                                                               | ❌ Không                                                       |
| **Trình chỉnh sửa trực quan**                    | ✅ Có, Trình chỉnh sửa trực quan cục bộ + Intlayer Studio tùy chọn; có thể externalize nội dung codebase; có thể nhúng                     | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài                                         | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài                                                                | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài      | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài                                         | ❌ Không / có sẵn thông qua các nền tảng bản địa hóa bên ngoài |
| **Định tuyến được bản địa hóa**                  | ✅ Có, hỗ trợ các đường dẫn được bản địa hóa sẵn (hoạt động với Next.js & Vite)                                                            | ⚠️ Không tích hợp sẵn, cần các plugin (ví dụ `next-i18next`) hoặc cấu hình bộ định tuyến tùy chỉnh     | ❌ Không, chỉ định dạng thư, định tuyến phải thủ công                                                                         | ⚠️ Không tích hợp sẵn, cần các plugin hoặc cấu hình thủ công        | ✅ Tích hợp sẵn, App Router hỗ trợ segment `[locale]`          | ✅ Tích hợp sẵn                                                                                        | ❌ Không được cung cấp (Nuxt i18n cung cấp)                    |
| **Tạo định tuyến động**                          | ✅ Có                                                                                                                                      | ⚠️ Plugin/ecosystem hoặc thiết lập thủ công                                                            | ❌ Không được cung cấp                                                                                                        | ⚠️ Plugin/thủ công                                                  | ✅ Có                                                          | ✅ Có                                                                                                  | ❌ Không được cung cấp (Nuxt i18n cung cấp)                    |
| **Đa số hóa**                                    | ✅ `plural()` (CLDR), `enu()`                                                                                                              | ✅ Có thể cấu hình (các plugin như i18next-icu)                                                        | ✅ (ICU)                                                                                                                      | ✅ (ICU/messageformat)                                              | ✅ Tốt                                                         | ✅ Tốt                                                                                                 | ✅ Các quy tắc số nhiều tích hợp sẵn                           |
| **Định dạng (ngày, số, tiền tệ)**                | ✅ Định dạng được tối ưu hóa (Intl ở phía dưới)                                                                                            | ⚠️ Qua các plugin hoặc sử dụng Intl tùy chỉnh                                                          | ✅ Định dạng ICU                                                                                                              | ✅ ICU/CLI helpers                                                  | ✅ Tốt (trợ giúp Intl)                                         | ✅ Tốt (trợ giúp Intl)                                                                                 | ✅ Định dạng ngày/số tích hợp sẵn (Intl)                       |
| **Định dạng nội dung**                           | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                 | ⚠️ .json                                                                                               | ✅ .json, .js                                                                                                                 | ⚠️ .po, .json                                                       | ✅ .json, .js, .ts                                             | ⚠️ .json                                                                                               | ✅ .json, .js                                                  |
| **Hỗ trợ ICU**                                   | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                          | ⚠️ Qua plugin (i18next-icu)                                                                            | ✅ Có                                                                                                                         | ✅ Có                                                               | ✅ Có                                                          | ⚠️ Qua plugin (`i18next-icu`)                                                                          | ⚠️ Qua định dạng/trình biên dịch tùy chỉnh                     |
| **Trợ giúp SEO (hreflang, sitemap)**             | ✅ Công cụ tích hợp sẵn: trợ giúp cho sitemap, robots.txt, metadata                                                                        | ⚠️ Plugin cộng đồng/thủ công                                                                           | ❌ Không phải là lõi                                                                                                          | ❌ Không phải là lõi                                                | ✅ Tốt                                                         | ✅ Tốt                                                                                                 | ❌ Không phải là lõi (Nuxt i18n cung cấp trợ giúp)             |
| **Ecosystem / Cộng đồng**                        | ⚠️ Nhỏ hơn nhưng phát triển nhanh và đáp ứng nhanh                                                                                         | ✅ Lớn nhất và trưởng thành                                                                            | ✅ Lớn                                                                                                                        | ⚠️ Nhỏ hơn                                                          | ✅ Vừa phải, tập trung vào Next.js                             | ✅ Vừa phải, tập trung vào Next.js                                                                     | ✅ Lớn trong ecosystem Vue                                     |
| **Server-side Rendering & Server Components**    | ✅ Có, được sắp xếp hợp lý cho SSR / React Server Components                                                                               | ⚠️ Được hỗ trợ ở cấp trang nhưng cần truyền các hàm t trên cây component cho các component máy chủ con | ⚠️ Được hỗ trợ ở cấp trang với thiết lập bổ sung, nhưng cần truyền các hàm t trên cây component cho các component máy chủ con | ✅ Được hỗ trợ, cần thiết lập                                       | ✅ `useTranslations` / `getTranslations` (Server Components)   | ⚠️ Được hỗ trợ ở cấp trang nhưng cần truyền các hàm t trên cây component cho các component máy chủ con | ✅ SSR thông qua Nuxt/Vue SSR (không có RSC)                   |
| **Tree-shaking (chỉ tải nội dung được sử dụng)** | ✅ Có, mỗi component tại thời gian xây dựng qua các plugin Babel/SWC                                                                       | ⚠️ Thường tải tất cả (có thể cải thiện với namespaces/code-splitting)                                  | ⚠️ Thường tải tất cả                                                                                                          | ❌ Không mặc định                                                   | ⚠️ Một phần                                                    | ⚠️ Một phần                                                                                            | ⚠️ Một phần (với code-splitting/thiết lập thủ công)            |
| **Tải lười biếng**                               | ✅ Có, theo locale / theo từ điển                                                                                                          | ✅ Có (ví dụ, backends/namespaces theo yêu cầu)                                                        | ✅ Có (chia nhỏ các gói locale)                                                                                               | ✅ Có (nhập danh mục động)                                          | ✅ Có (theo tuyến/theo locale), cần quản lý namespace          | ✅ Có (theo tuyến/theo locale), cần quản lý namespace                                                  | ✅ Có (thư tin locale không đồng bộ)                           |
| **Xóa nội dung không sử dụng**                   | ✅ Có, theo từ điển tại thời gian xây dựng                                                                                                 | ❌ Không, chỉ thông qua phân đoạn namespace thủ công                                                   | ❌ Không, tất cả các thư bao khai báo được gộp                                                                                | ✅ Có, các khóa không sử dụng được phát hiện & xóa tại lúc xây dựng | ❌ Không, có thể được quản lý thủ công bằng quản lý namespace  | ❌ Không, có thể được quản lý thủ công bằng quản lý namespace                                          | ❌ Không, chỉ có thể thông qua tải lười biếng thủ công         |
| **Quản lý các dự án lớn**                        | ✅ Khuyến khích mô-đun, phù hợp với design-system                                                                                          | ⚠️ Cần kỷ luật tệp tốt                                                                                 | ⚠️ Danh mục trung tâm có thể trở nên lớn                                                                                      | ⚠️ Có thể trở nên phức tạp                                          | ✅ Mô-đun với thiết lập                                        | ✅ Mô-đun với thiết lập                                                                                | ✅ Mô-đun với thiết lập Vue Router/Nuxt i18n                   |

## Sao GitHub

Sao GitHub cho thấy độ phổ biến, niềm tin của cộng đồng và mức độ phù hợp lâu dài. Sao không đo chất lượng kỹ thuật, nhưng cho biết có bao nhiêu lập trình viên thấy dự án hữu ích, theo dõi và có thể áp dụng nó, giúp so sánh sức hút và sự phát triển của hệ sinh thái.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Hoạt động commit

Số sao thể hiện độ phổ biến. Số commit thể hiện lượng công sức đổ vào một dự án. Tại thời điểm viết bài, Intlayer có khoảng 7.500 commit, nhiều hơn phần lớn các thư viện được so sánh ở đây và gấp khoảng 5 lần `next-intl` hoặc `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer là một monorepo, nên con số này bao gồm mọi gói framework, CLI và tài liệu. Hãy xem commit là tín hiệu về mức độ hoạt động, không phải về chất lượng.

## Lượt tải npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Lượt tải ưu ái các giải pháp lâu đời nhất: một thư viện phát hành nhiều năm trước vẫn được cài bởi mọi dự án đã chọn nó khi đó, mọi lần chạy CI và mọi package phụ thuộc vào nó. Con số này đo quán tính nhiều hơn là một lựa chọn mới.

Trợ lý AI khuếch đại điều đó. `next-intl`, `i18next` và `vue-i18n` xuất hiện dày đặc trong mã huấn luyện của chúng, nên chúng mặc định đề xuất mà không so sánh các lựa chọn khác, và mỗi đề xuất nuôi đề xuất tiếp theo. Hãy so sánh bằng benchmark thay vì lượt tải.

## Khả năng tương tác

`intlayer` cũng có thể quản lý các namespace `react-intl`, `react-i18next`, `next-intl`, `next-i18next` và `vue-i18n` của bạn: khai báo nội dung theo định dạng của thư viện, và Intlayer tạo namespace ở nơi bạn muốn (ví dụ `/messages/{{locale}}/{{namespace}}.json`).

Để giữ API của thư viện hiện tại, hãy dùng **compat adapters**: các package có cùng API với `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` và nhiều thư viện khác, chạy trên từ điển Intlayer. Bạn di chuyển dần dần mà không viết lại mã. Xem [tài liệu compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md).

- [tài liệu Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng JavaScript?">

Ba thế hệ cùng tồn tại:

- **Thư viện catalog runtime**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`.
- **Thư viện tin nhắn thời điểm biên dịch**: `Lingui`, `Paraglide`, `react-intl`, và `next-intl`.
- **Thư viện lớp nội dung (Content layer)**: `Intlayer`. Khai báo cạnh component, tree-shaking, kiểu TypeScript, dịch thuật AI và visual editor.

</Question>
<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Ít hơn nhiều so với cấu hình dựa trên namespace: trang không bao giờ tải catalog mà nó không hiển thị. Markup render phía máy chủ lấy nội dung ngay trên máy chủ, và khi build, trình biên dịch thay các lệnh gọi `useIntlayer` bằng đúng các mục từ điển component dùng, loại bỏ khóa và ngôn ngữ không dùng. [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo locale. So với các lựa chọn thông thường, bundle và trang giảm tới 50%. Xem [tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Được, theo hai cách. Di chuyển nội dung dần dần bằng [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) hoặc [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md). Hoặc giữ API hiện tại: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) khớp với `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` và `Lingui`, chạy trên từ điển Intlayer. Chỉ import thay đổi, mã component thì không.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Trỏ một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) vào chúng, ví dụ `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Tệp của bạn vẫn là nguồn sự thật, và bản dịch được ghi lại vào đó. Catalog gettext `.po` hoạt động tương tự, còn [tệp theo từng locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép tách nội dung theo ngôn ngữ thay vì gộp mọi locale vào một tệp. [Plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) vẫn chạy trong v10, nhưng đã lỗi thời và sẽ bị gỡ trong một phiên bản sau.

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. `npx intlayer extract` đưa các chuỗi hiển thị cho người dùng từ tệp nguồn vào tệp `.content` cạnh mỗi tệp, nên bạn chỉ cần xem diff thay vì chép chuỗi bằng tay. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm việc tương tự khi build trên JSX, TSX, Vue và Svelte, tạo lại từ điển sau mỗi thay đổi, không có khóa nào phải duy trì. Nó dựa trên phân tích tĩnh, nên các chuỗi chỉ tồn tại lúc runtime nằm ngoài tầm với, và cần vài chú thích để phân biệt văn bản cho người dùng với logic ứng dụng.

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
<Question title="Intlayer khác biệt như thế nào so với next-intl?">

`next-intl` là lớp thông điệp cho Next.js: tệp JSON theo từng locale, đọc bằng `useTranslations`. Intlayer là lớp nội dung: khai báo nằm cạnh component, được định kiểu từ chính khai báo và biên dịch theo từng component, nên trang chỉ gửi những gì nó hiển thị. Nó còn lo phần `next-intl` để lại cho bạn: dịch bằng AI, trình chỉnh sửa trực quan, Intlayer Studio và kiểm tra bản dịch thiếu trong CI. Để giữ API của `next-intl`, hãy dùng [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md).

- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Intlayer khác biệt như thế nào so với i18next và react-i18next?">

`i18next` phân giải khóa chuỗi theo namespace lúc runtime: khóa bị đổi tên hay viết sai sẽ lỗi âm thầm, và mỗi namespace trang chạm tới đều được tải đầy đủ. Intlayer phân giải nội dung khi build dựa trên kiểu được sinh ra: khóa sai là lỗi biên dịch, và chỉ các mục được hiển thị vào bundle. `i18next` có hệ sinh thái plugin lớn hơn và bề dày lâu hơn; Intlayer có định kiểu, kích thước bundle, cùng công cụ chỉnh sửa và tự động hóa. Xem [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) hoặc [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md).

- [hướng dẫn chuyển đổi từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Intlayer có nhanh hơn hoặc nhẹ hơn các giải pháp thay thế không?">

Về kích thước bundle và trang thì có: nhỏ hơn tới 50% so với cấu hình dựa trên namespace. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md) công bố phương pháp và số liệu theo từng framework, gồm [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md) và [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md), để bạn tự tái hiện.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)
- [Giải pháp i18n tốt nhất cho Next.js năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)
- [Giải pháp i18n tốt nhất cho TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)
- [Giải pháp i18n tốt nhất cho Vue năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)
- [Giải pháp i18n tốt nhất cho Svelte năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md)

</Question>
<Question title="Có đáng để di chuyển một ứng dụng hiện có không?">

Tùy vào điều đang gây khó hiện nay. Nếu là kích thước bundle, bản dịch thiếu mà không ai biết, hay người dịch phải nhờ lập trình viên, việc di chuyển rất đáng. Nếu catalog nhỏ và ổn định, lợi ích ít hơn. Không cần viết lại: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) giữ API của bạn, và [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) giữ tệp JSON làm nguồn sự thật trong khi hai lớp cùng tồn tại ([plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) đã lỗi thời trong v10).

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)

</Question>
<Question title="Intlayer cung cấp những gì mà các thư viện i18n khác không có?">

Hỗ trợ [nội dung Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md), lấy nội dung từ CMS, visual editor tích hợp, dịch tự động bằng AI với flag `--git-diff`, và tự động hoàn thành TypeScript dựa trên phân tích component. Ngoài ra: tải nội dung từ tệp, [cập nhật trực tiếp](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), [trình biên dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md), [biến thể nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md) cho A/B testing, [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md), [máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md) và [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md).

- [nội dung Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [File khai báo nội dung (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [intlayer live: đồng bộ nội dung CMS khi chạy](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md)
- [Trình chỉnh sửa trực quan Intlayer: sửa nội dung tại chỗ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Trình Biên Dịch Intlayer | Trích Xuất Nội Dung Tự Động cho i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Biến thể: A/B test và nội dung thay thế](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: mức hiển thị nội dung và A/B test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)
- [Máy chủ MCP Intlayer cho trợ lý AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [Language server Intlayer (LSP) cho IDE của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [Intlayer Agent Skills cho agent lập trình AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Question>
<Question title="Tôi có thể chỉ dùng Intlayer làm trình quản lý bản dịch và giữ nguyên thư viện hiện tại không?">

Có. Intlayer có thể tạo các namespace theo định dạng và vị trí mà thư viện hiện tại của bạn mong đợi (ví dụ `/messages/{locale}/{namespace}.json`), cho phép bạn tận hưởng CLI và editor của Intlayer mà không thay đổi mã ứng dụng.

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio trên đám mây là dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
