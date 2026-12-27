---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ next-intl sang Intlayer"
description: "Chuyển ứng dụng Next.js từ next-intl sang Intlayer từng bước, bắt đầu với adapter @intlayer/next-intl để không làm hỏng gì."
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Chuyển từ next-intl sang Intlayer

## Tại sao nên chuyển từ next-intl sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Trên bản build Next.js tĩnh, thư viện `next-intlayer` nặng **5,2 KiB** gzip, so với 13,2 KiB của `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)).

![Kích thước thư viện gzip trên bản build Next.js tĩnh: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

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

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp một **compiler** để tự động hóa trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch trong nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Kết nối các tệp JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm xây dựng.

</Accordion>
<Accordion header="Mở rộng với những người không phải nhà phát triển">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** giúp dịch giả, copywriter và đồng đội quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Chiến lược di chuyển

Với ứng dụng hiện có, hãy dùng **compat adapter**. `@intlayer/next-intl` cung cấp **API giống hệt** `next-intl`, còn Intlayer đảm nhận việc dịch ở bên dưới.

Giữ nguyên `useTranslations`, `getTranslations`, `NextIntlClientProvider` và phần còn lại: **chỉ đường dẫn import thay đổi**, không phải chữ ký gọi hàm, props hay cấu trúc component.

Sau này, bạn có thể chuyển từng file sang định dạng `.content.ts` phong phú hơn để có trình chỉnh sửa trực quan, Intlayer Studio và nội dung theo từng component. Bước này không bắt buộc.

## Mục Lục

<TOC/>

## Quá trình migration nhanh

Các bước sau là mức tối thiểu cần thiết để chạy ứng dụng `next-intl` hiện tại của bạn trên Intlayer mà không cần thay đổi code.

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

Lệnh này phát hiện `next-intl` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/next-intl`
- chuyển `next-intl` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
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

Cài đặt các gói lõi của Intlayer và adapter tương thích `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Giữ `next-intl` đã cài: adapter khai báo nó là peer dependency và dùng các kiểu của nó (`devDependencies` là đủ). Adapter cũng xử lý **định tuyến URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

</Step>
<Step number={3} title="Cấu hình Intlayer">

Lệnh `intlayer init` tạo một `intlayer.config.ts` ban đầu. Cập nhật nó cho khớp với các locale hiện có và trỏ một content rule đến các file thông điệp của bạn:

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
      // 'icu' khớp với cú pháp placeholder ICU của next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ánh xạ một locale tới file JSON của nó, tính từ gốc dự án. Intlayer theo dõi các file này khi phát triển. `format: 'next-intl'` phân tích các placeholder ICU như `{name}` và `{count, plural, one {# item} other {# items}}`.

> Để xem danh sách đầy đủ các tùy chọn cấu hình, xem [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Thêm Plugin Intlayer vào Next.js">

Bao bọc cấu hình Next.js hiện tại của bạn với `createNextIntlPlugin` từ `@intlayer/next-intl/plugin`. Wrapper này soạn `withIntlayer` **và** đăng ký các alias `next-intl` → `@intlayer/next-intl` cho bạn:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* các tùy chọn cấu hình hiện tại của bạn */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` bọc `withIntlayer`: nó phát hiện **Webpack** hoặc **Turbopack**, theo dõi nội dung, biên dịch từ điển và **chèn alias** để khi build chuyển các `import … from 'next-intl'` của bạn, gồm cả `/server`, `/routing`, `/navigation` và `/middleware`, sang `@intlayer/next-intl`. Không cần sửa mã nguồn.
>
> Với `withIntlayer` thông thường từ `next-intlayer/server`, từ điển vẫn được biên dịch nhưng alias `next-intl` **không** được thêm: hãy tự đổi tên import (Bước 5).

> **Bạn không còn cần `getRequestConfig` hay `loadMessages`.** Intlayer biên dịch toàn bộ từ điển tại **thời điểm build**, nên bạn có thể xóa `src/i18n.ts` vốn tải bundle JSON ở mỗi request (chỉ giữ phần định tuyến nếu vẫn dùng `createNavigation`).

</Step>

</Steps>

Đó là tất cả cho quá trình migration nhanh. Ứng dụng của bạn bây giờ chạy trên Intlayer trong khi giữ nguyên mọi import và API `next-intl`.

> **Khóa dịch có kiểu.** Khi từ điển đã biên dịch, hãy import `useTranslations` từ `@intlayer/next-intl` và `getTranslations` từ `@intlayer/next-intl/server` (xem Bước 5) để được định kiểu theo nội dung của bạn: IDE tự hoàn thành khóa và đường dẫn sai là lỗi TypeScript khi build. Các import `next-intl` giữ nguyên vẫn dùng kiểu của thư viện gốc. Không cần thiết lập gì thêm.
>
> ```tsx
> // Client component, 'about' là một khóa từ điển đã đăng ký
> const t = useTranslations("about");
> t("counter.label"); // ✓ tự động hoàn thành
> t("does.not.exist"); // ✗ Lỗi TypeScript
>
> // Server component
> const t = await getTranslations("about");
> t("counter.label"); // ✓ được gõ
> ```

## Hoàn thành migration

Các bước dưới đây là tùy chọn và có thể được thực hiện theo từng bước. Chúng mở khóa bộ tính năng đầy đủ của Intlayer: trình chỉnh sửa trực quan, Intlayer Studio, các tệp nội dung được định kiểu, dịch thuật được hỗ trợ bởi AI, và hơn thế nữa.

<Steps>
<Step number={5} title="Đổi tên nhập khẩu rõ ràng (tùy chọn)" isOptional={true}>

`createNextIntlPlugin()` đã tạo alias `next-intl` → `@intlayer/next-intl` trong bundler. Để phụ thuộc hiển thị rõ trong mã nguồn (và dùng plugin `withIntlayer` thông thường), hãy đổi tên import:

| Trước                                                 | Sau                                                             |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Các import định tuyến cũng có phiên bản trong adapter, hãy đổi tên tương tự. `createMiddleware` đọc locale từ `intlayer.config.ts` và bỏ qua tham số của nó:
>
> ```ts
> // Phiên bản adapter của các import định tuyến từ next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` từ `@intlayer/next-intl/routing` tự động gộp cấu hình locale trong `intlayer.config.ts` của bạn.

</Step>
<Step number={6} title="Kích hoạt Tự động hóa Dịch thuật được hỗ trợ bởi AI" isOptional={true}>

Sau khi Intlayer được kết nối, bạn có thể sử dụng CLI của nó để điền các bản dịch bị thiếu tự động bằng LLM mà bạn chọn:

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

Thêm `OPENAI_API_KEY` (hoặc khóa nhà cung cấp ưu tiên của bạn) vào tệp `.env` của bạn, sau đó mở rộng `intlayer.config.ts` của bạn:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> Xem [tài liệu CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để biết tất cả các tùy chọn có sẵn.

- [tài liệu CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

</Step>

</Steps>

## Những gì bạn có thể xóa sau khi migrate

Once `@intlayer/next-intl` is in place, the following `next-intl` boilerplate can be removed:

| File / pattern                                    | Why it's no longer needed                                                                                                                                        |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → `getRequestConfig` export         | Intlayer compiles dictionaries at build time; there is no per-request message loading. Keep the file only if it also exports `createNavigation` routing helpers. |
| `loadMessages()` / `getMessages()` call in layout | The `NextIntlClientProvider` from `@intlayer/next-intl` reads from compiled output; no `messages` prop is required.                                              |
| `locales/{locale}/*.json` imports in layout       | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON.                          |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (ở bất kỳ đâu trong dự án, trừ `node_modules` và thư mục build). Đặt `about.content.ts` cạnh `about/page.tsx` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

## Cấu hình TypeScript

Intlayer sử dụng module augmentation để cung cấp đầy đủ intellisense TypeScript cho các khóa dịch của bạn. Đảm bảo rằng `tsconfig.json` của bạn bao gồm các kiểu được tạo tự động:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tạo tự động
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

<Question title="URL của tôi có thay đổi khi migrate từ next-intl sang Intlayer không?">

Có thể. Middleware và API điều hướng của adapter theo `routing.mode` trong `intlayer.config.ts`. Giá trị mặc định, `'prefix-no-default'`, tương ứng với `localePrefix: 'as-needed'`. next-intl mặc định là `'always'`, nên đặt `mode: 'prefix-all'` để giữ `/en/about`. Dùng `'no-prefix'` cho `'never'`.

</Question>

<Question title="Tại sao chuyển hướng locale của next-intl ngừng hoạt động sau khi chạy intlayer init?">

Trong cấu hình mới cho ứng dụng đã có thư viện i18n, `intlayer init` ghi `routing.enableProxy: false`. `createMiddleware` của adapter dùng proxy Intlayer, khi đó proxy cho mọi request đi qua. Xóa dòng đó, hoặc đặt thành `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Làm thế nào để migrate pathname bản địa hóa từ next-intl?">

Chuyển chúng sang `routing.rewrite`. Adapter chấp nhận `pathnames` để tương thích API nhưng không áp dụng. Khai báo mỗi đường dẫn đã dịch bằng `nextjsRewrite` từ `intlayer/routing`, dùng đoạn `[locale]` trong pattern. Xem [viết lại URL tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md).

</Question>

<Question title="Khách truy cập có giữ được ngôn ngữ đã lưu sau khi migrate từ next-intl không?">

Mặc định thì không. next-intl lưu lựa chọn trong cookie `NEXT_LOCALE`, còn Intlayer đọc `INTLAYER_LOCALE`. Middleware của adapter vẫn ghi `NEXT_LOCALE`, nhưng để đọc cookie hiện có, hãy khai báo tên nó trong cấu hình storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Đi Xa Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
