---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ react-i18next sang Intlayer"
description: "Chuyển ứng dụng React hoặc Next.js từ react-i18next sang Intlayer từng bước, bắt đầu với các adapter tương thích để không làm hỏng gì."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from react-i18next / i18next to Intlayer

## Tại sao nên chuyển từ react-i18next / i18next sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Trên bản build TanStack Start (React) tĩnh, thư viện `react-intlayer` nặng **4,8 KiB** gzip, so với 20,0 KiB của `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)).

![Kích thước thư viện trên TanStack Start (React), nén gzip: 4,8 KiB cho react-intlayer, 3,7 cho lingui, 13,0 cho use-intl và 20,0 cho react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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
<Accordion header="Automation">

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp một **compiler** để tự động hóa việc trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch trong nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Kết nối các tệp JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và phản ứng. Intlayer tối ưu hóa tải nội dung của bạn tại thời điểm xây dựng.

</Accordion>
<Accordion header="Scaling with non-dev">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** giúp dịch giả, copywriter và đồng đội quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Chiến lược di chuyển

Có hai chiến lược bổ sung cho việc di chuyển từ `react-i18next` / `i18next` sang Intlayer:

1. **Compat adapter (được khuyến nghị cho các ứng dụng hiện có)**: Cài đặt `@intlayer/react-i18next` (cho các thành phần React) và/hoặc `@intlayer/i18next` (cho instance `i18n` cốt lõi). Các gói này công khai **API chính xác giống nhau** như `react-i18next` / `i18next` nhưng ủy thác toàn bộ công việc dịch cho Intlayer dưới nắp. Bạn giữ lại các lệnh gọi `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` hiện có, thay đổi duy nhất là đường dẫn import.

2. **Di chuyển toàn bộ**: Dần dần thay thế các API `react-i18next` bằng các hook Intlayer native (`useIntlayer`, `IntlayerProvider`) và đặt nội dung cùng vị trí trong các file `.content.ts` bên cạnh các thành phần của bạn.

Hướng dẫn này bao gồm **Chiến lược 1** trước (compat adapter plug-and-play), sau đó hướng dẫn qua quá trình di chuyển toàn bộ tùy chọn.

## Mục lục

<TOC/>

## Sự di chuyển nhanh chóng

Các bước sau đây là tối thiểu cần thiết để chạy ứng dụng `react-i18next` hiện tại của bạn trên Intlayer mà không cần thay đổi mã.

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

Lệnh này phát hiện `react-i18next` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và các adapter `@intlayer/react-i18next` và `@intlayer/i18next`
- chuyển `react-i18next` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm plugin của adapter vào `vite.config.ts` hoặc `next.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói core của Intlayer và các bộ chuyển đổi tương thích:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Giữ `react-i18next` và `i18next` được cài đặt: các adapter khai báo chúng là peer dependency và dùng kiểu của chúng (`devDependencies` là đủ).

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
      // khớp với cú pháp placeholder react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** ánh xạ một locale đến đường dẫn file JSON của nó tính từ thư mục gốc dự án. Intlayer theo dõi các file này trong quá trình phát triển. Tùy chọn `format: 'i18next'` đảm bảo các placeholder như `{{name}}` được parse đúng.

</Step>
<Step number={4} title="Thêm Plugin Intlayer vào Bundler của bạn">

Bọc cấu hình bundler hiện tại của bạn bằng plugin tương thích. Nó tổng hợp plugin core Intlayer, dây dẫn các nội dung theo dõi, và, rất quan trọng, **tiêm module aliases** để các lệnh `import … from 'react-i18next'` (và `'i18next'`) hiện tại của bạn được chuyển hướng một cách trong suốt đến `@intlayer/react-i18next` / `@intlayer/i18next` tại thời gian xây dựng. Không cần thay đổi tệp tin nguồn.

**Đối với Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` bọc plugin `intlayer()` của `vite-intlayer` và thêm các alias `react-i18next` / `i18next`. Sử dụng plugin `intlayer()` đơn giản từ `vite-intlayer` biên dịch các từ điển nhưng **không** thêm các alias đó, bạn sau đó sẽ phải đổi tên các import thành `@intlayer/*` theo cách thủ công (xem Bước 5).

**Đối với Next.js:**

Nếu bạn đang sử dụng `next-i18next` (tích hợp Pages Router), hãy cài đặt `@intlayer/next-i18next` và `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Sau đó thêm plugin tương thích vào `next.config.ts` của bạn (nó tiêm các alias `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* các tùy chọn của bạn */};

export default withIntlayer(nextConfig);
```

> **Bạn không còn cần `i18next.init()` hoặc khởi động provider thủ công.** Intlayer biên dịch tất cả các từ điển tại **thời gian xây dựng**, vì vậy không có bước tải hạng nhân tài nào. Nhà cung cấp bị tính bí danh xử lý việc khởi tạo cho bạn.

</Step>

</Steps>

Đó là tất cả cho sự di chuyển nhanh chóng. Ứng dụng của bạn hiện chạy trên Intlayer trong khi giữ nguyên mọi import và API `react-i18next`.

> **Khóa dịch có kiểu.** Khi từ điển đã biên dịch, hãy import `useTranslation` từ `@intlayer/react-i18next` và instance i18next của bạn (cho `getFixedT`) từ `@intlayer/i18next` (xem Bước 5) để được định kiểu theo nội dung của bạn: IDE tự hoàn thành khóa và đường dẫn sai là lỗi TypeScript khi build. Các import `react-i18next` / `i18next` giữ nguyên vẫn dùng kiểu của thư viện gốc. Không cần thiết lập gì thêm.
>
> ```tsx
> // 'about' là một khóa từ điển được đăng ký → t() chỉ chấp nhận các đường dẫn dot hợp lệ
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ tự động hoàn thành
> t("does.not.exist"); // ✗ lỗi TypeScript
>
> // Phía máy chủ (instance i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ được gõ
> ```

## Quá trình di chuyển hoàn toàn

Các bước dưới đây là tùy chọn và có thể được thực hiện từng bước. Chúng mở khóa bộ tính năng Intlayer đầy đủ: trình chỉnh sửa trực quan, Intlayer Studio, các tệp nội dung được gõ, dịch được hỗ trợ bởi AI, và hơn thế nữa.

<Steps>
<Step number={5} title="Đổi tên nhập rõ ràng (tùy chọn)" isOptional={true}>

Các plugin Intlayer đã xử lý aliasing ở mức bundler. Nếu bạn muốn làm cho sự phụ thuộc rõ ràng trong các tệp nguồn của mình, bạn có thể đổi tên các bản import theo cách thủ công:

| Trước                                              | Sau                                                          |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Đối với Next.js (`next-i18next`):

| Trước                                                                          | Sau                                                               |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="Bật Tự động dịch được hỗ trợ bởi AI" isOptional={true}>

Sau khi Intlayer được kết nối, hãy sử dụng CLI của nó để điền các bản dịch còn thiếu tự động:

```bash packageManager="npm"
# Kiểm tra các bản dịch còn thiếu (thêm vào CI)
npx intlayer test

# Điền các bản dịch còn thiếu bằng AI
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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Xem [tài liệu CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để biết tất cả các tùy chọn có sẵn.

- [tài liệu CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

</Step>

</Steps>

## Những gì bạn có thể xóa sau khi di chuyển

Khi các compat adapters đã được triển khai, boilerplate `react-i18next` / `i18next` sau đây có thể được xóa:

| File / pattern                           | Lý do nó không còn cần thiết                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer's provider khởi tạo mọi thứ tự động; không có bước tải lúc runtime.                                                            |
| `I18nextProvider` / `initReactI18next`   | The Intlayer plugin xử lý injection và bootstrapping under the hood.                                                                    |
| JSON language bundles (`locales/*.json`) | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON. |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (ở bất kỳ đâu trong dự án, trừ `node_modules` và thư mục build). Đặt `my-component.content.ts` cạnh `MyComponent.tsx` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

## Cấu hình TypeScript

Intlayer sử dụng module augmentation để cung cấp đầy đủ intellisense TypeScript cho các khóa dịch của bạn. Đảm bảo rằng `tsconfig.json` của bạn bao gồm các loại được tạo tự động:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các loại được tạo tự động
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

<Question title="Làm thế nào để lazy load bản dịch sau khi migrate từ react-i18next?">

Bạn không còn cần `i18next-http-backend`, và `loadNamespaces()` không làm gì trong adapter. Intlayer chia nội dung theo từ điển lúc build. Để tải từng locale theo nhu cầu, đặt `dictionary.importMode` thành `'dynamic'` trong `intlayer.config.ts`. Chế độ dynamic dựa vào Suspense, nên giữ một boundary `<Suspense>` quanh các component được dịch.

</Question>

<Question title="Tôi có thể dùng useIntlayer và useTranslation của react-i18next trong cùng ứng dụng không?">

Có. Khi adapter đã được thiết lập, cả hai hook đều đọc từ điển Intlayer, nên bạn có thể migrate từng component một. Component hiện có giữ `useTranslation`, còn component mới khai báo tệp `.content.ts` và gọi `useIntlayer` từ `react-intlayer`. Khi chuyển một namespace, hãy xóa các mục JSON của nó để mỗi khóa chỉ được khai báo ở một nguồn.

</Question>

<Question title="Dịch bằng AI có ghi đè các tệp JSON react-i18next hiện có không?">

`intlayer fill` mặc định chạy ở chế độ `complete`: nó thêm phần còn thiếu và giữ nguyên bản dịch đã có. Nó ghi vào tệp JSON của bạn và giữ thứ tự khóa, cách lồng và thụt lề. `--mode review` còn xem lại cả khóa hiện có. Xem [lệnh `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md).

</Question>

</FAQ>

## Đi Xa Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
