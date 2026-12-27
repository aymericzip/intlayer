---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ @nuxtjs/i18n sang Intlayer"
description: "Chuyển ứng dụng Nuxt từ @nuxtjs/i18n sang Intlayer từng bước, bắt đầu với adapter @intlayer/nuxtjs-i18n để không làm hỏng gì."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating từ @nuxtjs/i18n to Intlayer

## Tại sao nên chuyển đổi từ @nuxtjs/i18n sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Intlayer giúp bạn **giảm kích thước bundle và trang lên đến 50%**.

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

Sử dụng tự động hóa để dịch trong đường ống CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp một **compiler** để tự động hóa trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp bạn **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Kết nối các file JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm xây dựng.

</Accordion>
<Accordion header="Mở rộng quy mô với những người không phải dev">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** giúp dịch giả, copywriter và đồng đội quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [trình soạn thảo hình ảnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Chiến lược di chuyển

Vì `@nuxtjs/i18n` được hỗ trợ bởi `vue-i18n` ở phía dưới, có hai chiến lược bổ sung cho việc di chuyển sang Intlayer:

1. **Compat adapter (khuyến nghị cho ứng dụng hiện có)**: Cài đặt `@intlayer/nuxtjs-i18n`, gói này bao gồm `@intlayer/vue-i18n` và `nuxt-intlayer`. Nó cung cấp **cùng API** như `@nuxtjs/i18n` nhưng dịch bằng Intlayer. `$t`, `useI18n()` và routing Nuxt của bạn giữ nguyên; chỉ module thay đổi.

2. **Di chuyển đầy đủ**: Từng bước thay thế các API `@nuxtjs/i18n` bằng các hook Intlayer gốc (`useIntlayer`) và đặt cùng vị trí nội dung trong các file `.content.ts` bên cạnh các component của bạn.

Hướng dẫn này bao gồm **Chiến lược 1** trước (compat adapter drop-in), sau đó hướng dẫn qua di chuyển đầy đủ tùy chọn.

## Mục lục

<TOC/>

## Quá trình di chuyển nhanh

Các bước sau là mức tối thiểu cần thiết để chạy ứng dụng Nuxt hiện có của bạn trên Intlayer mà không cần thay đổi bất kỳ mã nào trong các thành phần của bạn.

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

Lệnh này phát hiện `@nuxtjs/i18n` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/nuxtjs-i18n`
- chuyển `@nuxtjs/i18n` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm module `@intlayer/nuxtjs-i18n` vào `nuxt.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói lõi Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` bao gồm `nuxt-intlayer` và `@intlayer/vue-i18n`. `@nuxtjs/i18n` có thể vẫn được cài đặt (`devDependencies`) sau khi bạn gỡ nó khỏi cấu hình Nuxt.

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
      // khớp với cú pháp placeholder vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ánh xạ một locale đến đường dẫn file JSON của nó tính từ thư mục gốc dự án. Intlayer theo dõi các file này trong quá trình phát triển. Tùy chọn `format: 'vue-i18n'` đảm bảo các placeholder của `vue-i18n` được parse đúng.

</Step>
<Step number={4} title="Cập nhật Cấu hình Nuxt">

Thay thế module `@nuxtjs/i18n` bằng `@intlayer/nuxtjs-i18n` trong `nuxt.config.ts`. Module này cài đặt `nuxt-intlayer`, cung cấp `$t` và `<NuxtLinkLocale>`, tự động import `useI18n()`, `useLocalePath()` cùng các composable khác, và tạo alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Thay thế "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Không còn cấu hình i18n cần bảo trì.** Từ điển được biên dịch tại **build time**. Locale, locale mặc định và routing lấy từ `intlayer.config.ts` (`routing.mode` thay cho `strategy`); key `i18n` còn sót lại sẽ bị bỏ qua.

</Step>

</Steps>

Đó là tất cả những gì cần thiết cho quá trình di chuyển nhanh. Ứng dụng Nuxt của bạn hiện chạy trên Intlayer trong khi giữ lại mọi `$t` và `useI18n()`.

## Hoàn tất di chuyển

Các bước dưới đây là tùy chọn và có thể được thực hiện dần dần. Chúng mở khóa bộ tính năng Intlayer đầy đủ: trình chỉnh sửa trực quan, Intlayer Studio, các tệp nội dung được gõ, dịch tự động bằng AI, và hơn thế nữa.

<Steps>
<Step number={5} title="Đổi tên import rõ ràng (tùy chọn)" isOptional={true}>

Module tạo alias `#i18n` và tự động import `useI18n()`, nhưng **không** tạo alias cho `vue-i18n`. Nếu mã nguồn của bạn import từ `vue-i18n`, hãy đổi tên các import đó:

| Trước                                | Sau                                            |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

Đây là **những thay thế trực tiếp**, không cần thay đổi gì về chữ ký cuộc gọi, đối số hoặc kiểu trả về.

</Step>
<Step number={6} title="Bật Tự động hóa Dịch được Hỗ trợ bằng AI" isOptional={true}>

Khi Intlayer được kết nối, hãy sử dụng CLI của nó để điền vào các bản dịch bị thiếu tự động:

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Xem [tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để biết tất cả các tùy chọn có sẵn.

- [tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

</Step>

</Steps>

## Những gì bạn có thể xóa sau khi di chuyển

Khi compat adapter đã được triển khai, boilerplate sau đây có thể được xóa:

| File / pattern                            | Tại sao nó không còn cần thiết                                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | Module bỏ qua nó: locale, locale mặc định và routing lấy từ `intlayer.config.ts`.                                                       |
| `@nuxtjs/i18n` from `package.json`        | Được thay bằng `@intlayer/nuxtjs-i18n`. Chỉ là peer dependency tùy chọn, để lấy kiểu.                                                   |
| JSON language bundles (`locales/*.json`)  | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON. |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (mặc định ở bất kỳ đâu trong dự án, trừ `node_modules` và đầu ra build). Đặt `my-component.content.ts` cạnh `MyComponent.vue` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

## Cấu hình TypeScript

Intlayer sử dụng module augmentation để cung cấp đầy đủ TypeScript intellisense cho các khóa dịch của bạn. Hãy đảm bảo `tsconfig.json` của bạn bao gồm các kiểu được tự động tạo:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tự động tạo
  ],
}
```

Module Nuxt đã tự thêm chúng vào tsconfig do Nuxt tạo ra.

## Cấu hình Git

Thêm thư mục được tạo bởi Intlayer vào `.gitignore` của bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để chuyển tùy chọn strategy của @nuxtjs/i18n sang Intlayer?">

Đặt `routing.mode` trong `intlayer.config.ts`: `prefix_except_default` thành `'prefix-no-default'` (mặc định), `prefix` thành `'prefix-all'` và `no_prefix` thành `'no-prefix'`. Không có tương đương cho `prefix_and_default`, nên hãy lên kế hoạch redirect nếu bạn phụ thuộc vào nó.

</Question>

<Question title="Khách truy cập có giữ được tùy chọn ngôn ngữ sau khi bỏ @nuxtjs/i18n không?">

Mặc định thì không. `@nuxtjs/i18n` thường lưu trong cookie `i18n_redirected`, còn Intlayer đọc `INTLAYER_LOCALE`. Để tôn trọng cookie hiện có, khai báo tên cookie của bạn trong cấu hình: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Dùng tên của bạn nếu đã đổi `cookieKey`.

</Question>

<Question title="Tôi có phải đổi các import #i18n và vue-i18n trong Nuxt không?">

Import `#i18n` vẫn hoạt động: module alias chúng và auto-import `useI18n()`, `useLocalePath()`, `useSwitchLocalePath()`. Module không alias `vue-i18n`, nên hãy đổi mọi import trực tiếp từ `vue-i18n` sang `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Đi Xa Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md)
