---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ i18next sang Intlayer"
description: "Chuyển ứng dụng JavaScript hoặc TypeScript từ i18next sang Intlayer từng bước, bắt đầu với adapter @intlayer/i18next để không làm hỏng gì."
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from i18next to Intlayer

## Tại sao nên chuyển từ i18next sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Intlayer giúp **giảm kích thước bundle và trang của bạn lên tới 50%**.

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

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM lựa chọn của bạn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp **compiler** để tự động trích xuất nội dung, cũng như [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch ở chế độ nền**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Kết nối các tệp JSON khổng lồ với các component có thể dẫn đến các vấn đề về hiệu suất và phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm xây dựng.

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

Có hai chiến lược bổ sung nhau để di chuyển từ `i18next` sang Intlayer:

1. **Compat adapter (được khuyến nghị cho các ứng dụng hiện có)**: Cài đặt `@intlayer/i18next`. Gói này cung cấp **API giống hệt** với `i18next` nhưng ủy quyền tất cả công việc dịch cho Intlayer ở phía sau. Bạn giữ lại các lệnh gọi `i18next.t()`, `i18next.changeLanguage()` và `createInstance()` hiện có của mình, thay đổi duy nhất là đường dẫn import và khởi tạo.

2. **Di chuyển toàn bộ**: Thay thế dần các API `i18next` bằng các công cụ Intlayer gốc và đồng vị trí hóa nội dung trong các tệp `.content.ts`.

Hướng dẫn này bao gồm **Chiến lược 1** trước tiên (compat adapter plug-and-play), sau đó hướng dẫn qua quá trình di chuyển toàn bộ tùy chọn.

## Mục lục

<TOC/>

## Hướng dẫn sơ lược về cách chuyển đổi

Các bước sau đây là những bước tối thiểu cần thiết để chạy ứng dụng `i18next` hiện có của bạn trên Intlayer mà không cần thay đổi mã.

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

Lệnh này phát hiện `i18next` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/i18next`
- chuyển `i18next` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm `i18nextVitePlugin` vào `vite.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói Intlayer core và bộ adapter tương thích:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Giữ `i18next` được cài đặt: adapter khai báo nó là peer dependency và dùng kiểu của nó (`devDependencies` là đủ).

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
      // Thêm tất cả các locale hiện có của bạn ở đây
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // khớp với cú pháp placeholder i18next: {{name}}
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
<Step number={4} title="Cập nhật Alias Bundler (Tùy chọn)">

Nếu bạn đang sử dụng một bundler (Vite, Webpack, esbuild), bạn có thể tiêm một alias module sao cho `import ... from 'i18next'` tự động phân giải thành `@intlayer/i18next`. Điều này loại bỏ nhu cầu thay đổi thủ công bất kỳ import nào trong codebase của bạn.

**Cho Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` bao bọc plugin `intlayer()` của `vite-intlayer` và thêm
> alias `i18next` → `@intlayer/i18next` cho bạn. Sử dụng plugin `intlayer()` đơn giản
> từ `vite-intlayer` biên dịch các từ điển nhưng **không** thêm alias đó, bạn
> sẽ cần đổi tên các import thành `@intlayer/i18next` theo cách thủ công (xem bước tiếp theo).

</Step>

</Steps>

Đó là tất cả những gì bạn cần cho hướng dẫn sơ lược về cách chuyển đổi. Ứng dụng của bạn bây giờ chạy trên Intlayer trong khi giữ nguyên mọi import và API của `i18next`.

## Hoàn thành quá trình di chuyển

Các bước dưới đây là tùy chọn và có thể được thực hiện dần dần. Chúng mở khóa bộ tính năng đầy đủ của Intlayer: trình chỉnh sửa trực quan, Intlayer Studio, tệp nội dung được gõ, dịch tự động hóa bằng AI, và hơn thế nữa.

<Steps>
<Step number={5} title="Đổi tên nhập rõ ràng (tùy chọn)" isOptional={true}>

Nếu bạn muốn làm cho dependency rõ ràng trong các tệp nguồn của mình, hoặc nếu bạn không sử dụng plugin bundler để tạo alias cho các import, bạn có thể đổi tên các import theo cách thủ công:

| Trước                                      | Sau                                                  |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Đây là **drop-in replacements**, không cần thay đổi chữ ký hàm, đối số hoặc kiểu trả về.

</Step>
<Step number={6} title="Bật Tự động hóa Dịch được Cấp năng lượng bằng AI" isOptional={true}>

Khi Intlayer đã được thiết lập, hãy sử dụng CLI của nó để điền các bản dịch bị thiếu một cách tự động:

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

Khi adapter tương thích được triển khai, boilerplate `i18next` sau đây có thể được xóa:

| File / pattern                           | Lý do không còn cần thiết                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer khởi tạo mọi thứ tự động; không có bước tải runtime. Giữ lại lời gọi có thiết lập tùy chọn như `defaultNS` hoặc `interpolation`: adapter sẽ áp dụng chúng. |
| `i18next.use(...)`                       | Intlayer không sử dụng các plugin, backend hoặc language detector của i18next.                                                                                      |
| JSON language bundles (`locales/*.json`) | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON.                             |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (ở bất kỳ đâu trong dự án, trừ `node_modules` và thư mục build). Đặt `my-component.content.ts` cạnh `my-component.ts` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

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

<Question title="Cái gì thay thế i18next-browser-languagedetector và i18next-http-backend sau khi migrate?">

Không có gì phải tải qua HTTP: Intlayer biên dịch từ điển lúc build. Phát hiện ngôn ngữ thì khác. Instance `@intlayer/i18next` khởi động bằng `lng`, hoặc `defaultLocale` của bạn, và không chạy detector. Hãy tự đọc locale của khách truy cập và truyền vào `i18next.changeLanguage()`.

</Question>

<Question title="Tại sao resources truyền vào i18next.init() bị bỏ qua sau khi migrate?">

Adapter đọc message từ từ điển Intlayer đã biên dịch, nên `resources` truyền cho `init()` hoặc `createInstance()` bị bỏ qua và có cảnh báo được in ra. Trỏ một content rule vào các tệp JSON từng cấp `resources`, rồi xóa tùy chọn này. Giữ nguyên phần còn lại của lệnh `init()`, như `defaultNS` hoặc `interpolation`.

</Question>

<Question title="Namespace i18next tương ứng với từ điển Intlayer thế nào?">

Một namespace trở thành một từ điển, nên `t('common:title')` đọc trường `title` của từ điển `common`. Khi mỗi namespace là một tệp, dùng đường dẫn như `./src/locales/{{locale}}/{{key}}.json`. Khi mọi namespace là khóa cấp đầu của một tệp duy nhất cho mỗi locale, giữ `splitKeys: true`. Xem [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

</Question>

<Question title="Tôi có thể migrate backend Node.js từ i18next mà không cần bundler không?">

Có. Không có bundler để alias import, nên hãy đổi `from 'i18next'` thành `from '@intlayer/i18next'` trong các tệp server, và chạy `npx intlayer build` trước khi khởi động server để từ điển tồn tại. Trong request handler, `i18next.getFixedT(locale)` giữ ngôn ngữ trong phạm vi một request.

</Question>

</FAQ>

## Đi Xa Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
