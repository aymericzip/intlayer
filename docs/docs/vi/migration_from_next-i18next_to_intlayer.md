---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ next-i18next sang Intlayer"
description: "Chuyển ứng dụng Next.js từ next-i18next sang Intlayer từng bước, bắt đầu với adapter @intlayer/next-i18next để không làm hỏng gì."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Di chuyển từ next-i18next sang Intlayer

## Tại sao nên migrate từ next-i18next sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Trên bản build Next.js tĩnh, thư viện `next-intlayer` nặng **5,2 KiB** gzip, so với 21,3 KiB của `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)).

![Kích thước thư viện gzip trên bản build Next.js tĩnh: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Dễ bảo trì">

Nội dung được scope **giúp bảo trì dễ hơn** với ứng dụng lớn: nhân bản hoặc xóa thư mục của một tính năng mà không cần rà lại toàn bộ codebase nội dung. Intlayer còn **được định kiểu đầy đủ**, giúp nội dung luôn chính xác.

Intlayer cũng có **tốc độ phát triển tích cực nhất** trong hệ sinh thái i18n: sửa lỗi nhanh, thường xuyên có adapter framework mới và core API được tinh chỉnh từ phản hồi thực tế.

</Accordion>
<Accordion header="AI Agent">

Đặt nội dung cạnh component **giảm lượng context** mà LLM cần. **CLI** để kiểm tra bản dịch còn thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)** cũng cải thiện trải nghiệm lập trình với AI agent.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM lựa chọn của bạn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp một **compiler** để tự động hóa trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch trong nền**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Kết nối các tệp JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và tính phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm xây dựng.

</Accordion>
<Accordion header="Mở rộng quy mô với non-dev">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** giúp dịch giả, copywriter và đồng đội quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Chiến lược di chuyển

Vì `next-i18next` bao bọc `react-i18next` và `i18next` bên dưới, có hai chiến lược bổ sung để di chuyển sang Intlayer:

1. **Compat adapter (khuyến nghị cho các ứng dụng hiện có)**: Cài đặt `@intlayer/next-i18next`, `@intlayer/react-i18next`, và `@intlayer/i18next`. Những package này hiển thị **API hoàn toàn giống nhau** với các đối tác của chúng nhưng ủy thác tất cả công việc dịch cho Intlayer bên dưới. Bạn giữ nguyên các lệnh gọi `useTranslation`, `appWithTranslation`, `serverSideTranslations` và định tuyến Next.js Pages không thay đổi, thay đổi duy nhất là quá trình khởi tạo.

2. **Di chuyển toàn bộ**: Dần dần thay thế các API `next-i18next` bằng các hook Intlayer gốc (`useIntlayer`) và đặt cùng vị trí nội dung trong các tệp `.content.ts` bên cạnh các thành phần của bạn.

Hướng dẫn này bao gồm **Chiến lược 1** trước tiên (compat adapter sẵn sàng sử dụng), sau đó hướng dẫn qua quá trình di chuyển toàn bộ tùy chọn.

## Mục lục

<TOC/>

## Migración nhanh

Các bước sau đây là yêu cầu tối thiểu để chạy ứng dụng Next.js Pages Router hiện tại của bạn trên Intlayer mà không cần thay đổi mã trong các trang và thành phần của bạn.

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Lệnh này phát hiện `next-i18next` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và các adapter `@intlayer/next-i18next`, `@intlayer/react-i18next` và `@intlayer/i18next`
- chuyển `next-i18next` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- bọc `next.config.ts` bằng plugin của adapter
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói lõi Intlayer và bộ điều hợp tương thích:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Giữ `next-i18next`, `react-i18next` và `i18next` được cài đặt: các adapter khai báo chúng là peer dependency và dùng kiểu của chúng (`devDependencies` là đủ).

</Step>
<Step number={3} title="Cấu hình Intlayer">

Lệnh `intlayer init` tạo một `intlayer.config.ts` ban đầu. Cập nhật nó cho khớp với các locale hiện có và trỏ một content rule đến các file thông điệp `next-i18next` (thường nằm trong `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Thêm tất cả các locale hiện tại của bạn ở đây
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // khớp với cú pháp placeholder i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** ánh xạ một locale và một namespace (`key`) đến đường dẫn file JSON của chúng tính từ thư mục gốc dự án. Intlayer theo dõi các file này trong quá trình phát triển. Tùy chọn `format: 'i18next'` đảm bảo các placeholder của `next-i18next` được parse đúng.

</Step>
<Step number={4} title="Cập nhật Cấu hình Next.js">

Bọc `next.config.ts` (hoặc `.js`) hiện tại của bạn với `createNextI18nPlugin` từ `@intlayer/next-i18next/plugin`. Wrapper này soạn `withIntlayer` **và** tiêm các alias `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, vì vậy các cuộc gọi `import { useTranslation } from 'next-i18next'` hiện tại của bạn được chuyển hướng một cách trong suốt tại thời gian xây dựng. Không cần thay đổi tệp nguồn.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: giữ block i18n tích hợp để định tuyến các locale
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Giữ `next-i18next.config.js` khi `next.config.ts` còn import block `i18n` từ đó**: Pages Router dùng block này để định tuyến locale, và plugin đọc `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` và `interpolation.escapeValue` từ file. Việc tải từ điển không cần cấu hình: Intlayer biên dịch tất cả từ điển tại **thời gian xây dựng**.
>
> Thích cách sử dụng `withIntlayer` từ `next-intlayer/server`? Nó biên dịch từ điển của bạn nhưng **không** thêm các alias `next-i18next` / `react-i18next` / `i18next`, bạn sẽ phải đổi tên imports thành `@intlayer/*` theo cách thủ công (xem Bước 5).

</Step>

</Steps>

Vậy là xong cho quá trình migration nhanh. Ứng dụng Next.js của bạn bây giờ chạy trên Intlayer trong khi giữ nguyên mọi cuộc gọi `useTranslation`, `serverSideTranslations` và `appWithTranslation`.

> **Khóa dịch có kiểu.** Khi từ điển đã biên dịch, hãy import `useTranslation` từ `@intlayer/next-i18next` và instance i18next của bạn (cho `getFixedT`) từ `@intlayer/i18next` (xem Bước 5) để được định kiểu theo nội dung của bạn: IDE tự hoàn thành khóa và đường dẫn sai là lỗi TypeScript khi build. Các import `next-i18next` / `react-i18next` / `i18next` giữ nguyên vẫn dùng kiểu của thư viện gốc. Không cần thiết lập gì thêm.
>
> ```tsx
> // Pages Router, 'about' là một khóa từ điển được đăng ký
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ tự động hoàn thành
> t("does.not.exist"); // ✗ Lỗi TypeScript
>
> // getStaticProps / getServerSideProps (instance i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ được gõ
> ```

## Hoàn tất quá trình di chuyển

Các bước dưới đây là tuỳ chọn và có thể được thực hiện theo từng giai đoạn. Chúng mở khóa bộ tính năng đầy đủ của Intlayer: trình soạn thảo trực quan, Intlayer Studio, các tệp nội dung được gõ, dịch tự động bằng AI, và hơn thế nữa.

<Steps>
<Step number={5} title="Đổi tên nhập rõ ràng (tuỳ chọn)" isOptional={true}>

Plugin Intlayer đã xử lý việc tạo bí danh ở mức bundler. Nếu bạn muốn làm cho phụ thuộc rõ ràng trong các tệp nguồn của mình, bạn có thể đổi tên các lần nhập theo cách thủ công:

| Trước                                                                          | Sau                                                               |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Đây là các **thay thế sẵn sàng sử dụng**, không cần thay đổi chữ ký cuộc gọi, đối số hoặc kiểu trả về.

</Step>
<Step number={6} title="Bật Tự động dịch được hỗ trợ bởi AI" isOptional={true}>

Khi Intlayer được kết nối, hãy sử dụng CLI của nó để điền các bản dịch bị thiếu một cách tự động:

```bash packageManager="npm"
# Kiểm tra các bản dịch bị thiếu (thêm vào CI)
npx intlayer test

# Điền các bản dịch bị thiếu bằng AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Thêm cấu hình AI vào `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> Xem [tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để biết tất cả các tuỳ chọn có sẵn.

- [tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

</Step>

</Steps>

## Những gì bạn có thể xóa sau khi di chuyển

Khi compat adapter được triển khai, boilerplate `next-i18next` sau đây có thể được xóa:

| File / pattern                                  | Tại sao nó không còn được cần                                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                        | Việc tải từ điển chuyển sang `intlayer.config.ts`. Giữ file này cho block routing `i18n` hoặc các tùy chọn runtime như `fallbackNS`.    |
| `next-i18next` từ `package.json`                | Chuyển sang `devDependencies`: `@intlayer/next-i18next` thay chỗ nó trong bundle, nhưng vẫn khai báo nó là peer dependency.             |
| JSON language bundles (`public/locales/*.json`) | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON. |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (ở bất kỳ đâu trong dự án, trừ `node_modules` và thư mục build). Đặt `my-component.content.ts` cạnh `MyComponent.tsx` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

## Cấu hình TypeScript

Intlayer sử dụng module augmentation để cung cấp đầy đủ TypeScript intellisense cho các khóa dịch của bạn. Hãy đảm bảo rằng `tsconfig.json` của bạn bao gồm các loại được tự động tạo:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các loại được tự động tạo
  ],
}
```

## Cấu hình Git

Thêm thư mục được tạo bởi Intlayer vào `.gitignore` của bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể migrate từ next-i18next mà không chuyển sang App Router không?">

Có. Giữ Pages Router, `getStaticProps` và `appWithTranslation`, và bọc `next.config.ts` bằng `createNextI18nPlugin()`. URL theo locale giữ nguyên vì khối `i18n` tích hợp của Next.js vẫn định tuyến chúng. Migrate sang App Router là một dự án riêng mà bạn có thể lên kế hoạch sau.

</Question>

<Question title="Tôi có còn cần serverSideTranslations sau khi migrate từ next-i18next không?">

Bạn có thể giữ các lệnh gọi. Phiên bản của adapter không còn tải tệp JSON: nó trả về cấu trúc props mà `appWithTranslation` mong đợi, và áp dụng config ghi đè nếu bạn truyền vào. Khi phát triển, nó ghi log rằng lệnh này không còn tác dụng với Intlayer. Trang mới không cần nó để lấy từ điển.

</Question>

<Question title="next-i18next.config.js có còn hoạt động sau khi migrate sang Intlayer không?">

Một phần. Plugin đọc `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` và `interpolation.escapeValue` từ đó, và Pages Router vẫn dùng khối `i18n` của nó. Việc tải message chuyển sang `intlayer.config.ts`, nên hãy khai báo cùng các locale ở đó và trỏ một content rule vào `public/locales`.

</Question>

</FAQ>

## Đi Sâu Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md)
