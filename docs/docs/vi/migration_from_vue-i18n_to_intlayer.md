---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Chuyển từ vue-i18n sang Intlayer"
description: "Chuyển ứng dụng Vue hoặc Nuxt từ vue-i18n sang Intlayer từng bước, bắt đầu với adapter @intlayer/vue-i18n để không làm hỏng gì."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Migrating from vue-i18n to Intlayer

## Tại sao nên chuyển từ vue-i18n sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Chỉ tải nội dung mà mỗi trang cần, không tải cả file JSON. Thư viện gốc `vue-intlayer` nặng **5,3 KiB** sau gzip, so với 27,3 KiB của `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)).

![Kích thước thư viện (gzip): 5,3 KiB cho vue-intlayer, 27,3 KiB cho vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Sử dụng tự động hóa để dịch trong pipeline CI/CD của bạn bằng cách sử dụng LLM lựa chọn của bạn với chi phí của nhà cung cấp AI của bạn. Intlayer cũng cung cấp **compiler** để tự động hóa trích xuất nội dung, cũng như một [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch trong nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Kết nối các tệp JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm xây dựng.

</Accordion>
<Accordion header="Scaling với non-dev">

**[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** giúp dịch giả, copywriter và đồng đội quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Chiến lược di chuyển

Có hai chiến lược bổ sung nhau để di chuyển từ `vue-i18n` sang Intlayer:

1. **Compat adapter (được khuyến nghị cho các ứng dụng hiện có)**: Cài đặt `@intlayer/vue-i18n` (cho các Vue component). Package này cung cấp **cùng API** như `vue-i18n` nhưng ủy thác tất cả công việc dịch cho Intlayer phía sau. Bạn giữ lại các lệnh gọi `$t`, `useI18n()`, và `<i18n-t>` hiện có, thay đổi duy nhất là đường dẫn import và khởi tạo.

2. **Di chuyển toàn bộ**: Dần dần thay thế các API của `vue-i18n` bằng các Intlayer hook gốc (`useIntlayer`) và đặt cùng vị trí nội dung trong các tệp `.content.ts` bên cạnh các component của bạn.

Hướng dẫn này bao gồm **Chiến lược 1** trước tiên (compat adapter drop-in), sau đó hướng dẫn qua các di chuyển toàn bộ tùy chọn.

## Mục lục

<TOC/>

## Hướng dẫn di chuyển nhanh chóng

Các bước sau đây là mức tối thiểu cần thiết để chạy ứng dụng `vue-i18n` hiện tại của bạn trên Intlayer mà không cần thay đổi mã trong các component.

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

Lệnh này phát hiện `vue-i18n` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/vue-i18n`
- chuyển `vue-i18n` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm `vueI18nVitePlugin` vào `vite.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói core của Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Giữ `vue-i18n` đã cài: adapter khai báo nó là peer dependency và dùng các kiểu của nó (`devDependencies` là đủ).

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
      // khớp với cú pháp placeholder vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ánh xạ một locale đến đường dẫn file JSON của nó tính từ thư mục gốc dự án. Intlayer theo dõi các file này trong quá trình phát triển. Tùy chọn `format: 'vue-i18n'` đảm bảo các placeholder của `vue-i18n` được parse đúng.

</Step>
<Step number={4} title="Thêm plugin Intlayer vào Bundler của bạn">

Bọc cấu hình bundler của bạn bằng plugin tương thích. Nó kết hợp plugin Intlayer cốt lõi, theo dõi nội dung và **chèn một alias module** để khi build chuyển các `import … from 'vue-i18n'` của bạn sang `@intlayer/vue-i18n`. Không cần sửa mã nguồn.

**Cho Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` bọc plugin `intlayer()` của `vite-intlayer` và thêm alias `vue-i18n`. Plugin `intlayer()` thông thường biên dịch từ điển nhưng **không** thêm alias: khi đó hãy tự đổi tên import (Bước 5).

**Cho Nuxt:**

Nếu bạn dùng `@nuxtjs/i18n`, hãy thay nó bằng [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md), đã bao gồm `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Thay thế "@nuxtjs/i18n"
});
```

> **Không còn thông điệp locale nào phải tải.** Intlayer biên dịch mọi từ điển khi **build**. Trong app Vue, hãy giữ `createI18n()` và `app.use(i18n)`: chúng đăng ký `$t`, `<i18n-t>` và `v-t`.

</Step>

</Steps>

Đó là tất cả những gì cần thiết cho hướng dẫn di chuyển nhanh chóng. Ứng dụng của bạn giờ đây chạy trên Intlayer trong khi giữ nguyên mọi lệnh gọi và API `vue-i18n`.

> **Khóa dịch có kiểu.** Khi từ điển đã biên dịch, hãy import `useI18n` từ `@intlayer/vue-i18n` (xem Bước 5) và truyền tùy chọn `namespace` để được định kiểu theo nội dung của bạn: IDE tự hoàn thành khóa và đường dẫn sai là lỗi TypeScript khi build. Các import `vue-i18n` giữ nguyên vẫn dùng kiểu của thư viện gốc. Không cần thiết lập gì thêm.
>
> ```ts
> // 'about' là một khóa dictionary được đăng ký
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ tự động hoàn thành
> t("does.not.exist"); // ✗ Lỗi TypeScript
> ```

## Hoàn tất quá trình di chuyển

Các bước dưới đây là tùy chọn và có thể thực hiện từng bước. Chúng mở khóa bộ tính năng đầy đủ của Intlayer: trình chỉnh sửa trực quan, Intlayer Studio, các tệp nội dung được gõ, dịch tự động bằng AI, v.v.

<Steps>
<Step number={5} title="Đổi tên import rõ ràng (tùy chọn)" isOptional={true}>

`vueI18nVitePlugin()` đã tạo alias `vue-i18n` → `@intlayer/vue-i18n` trong bundler. Để phụ thuộc hiển thị rõ trong mã nguồn, hãy đổi tên import:

| Trước                                   | Sau                                               |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

Đây là các **thay thế drop-in**, không cần thay đổi nào đối với chữ ký cuộc gọi, đối số hoặc các loại trả về.

</Step>
<Step number={6} title="Bật Tự động hóa Dịch được Hỗ trợ bởi AI" isOptional={true}>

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
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Khi adapter tương thích đã sẵn sàng, đây là boilerplate `vue-i18n` nên xóa và nên giữ:

| File / pattern                           | Cần làm gì                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tùy chọn `messages` của `createI18n()`   | Xóa đi: từ điển được biên dịch khi build, `messages` chỉ là fallback. Giữ lời gọi `createI18n()`.                                                             |
| Đăng ký plugin Vue (`app.use(i18n)`)     | Giữ lại khi dùng adapter: nó đăng ký `$t`, `<i18n-t>` và `v-t`. Sau khi chuyển hoàn toàn sang `useIntlayer`, thay bằng `app.use(intlayer)` từ `vue-intlayer`. |
| JSON language bundles (`locales/*.json`) | Bạn chỉ cần các bundle JSON chừng nào content rule còn đọc chúng. Sau khi migrate sang file `.content.ts`, bạn có thể xóa thư mục JSON.                       |

Xa hơn, Intlayer **tự tìm mọi file `.content.ts` và `.content.json`** trong codebase (ở bất kỳ đâu trong dự án, trừ `node_modules` và thư mục build). Đặt `my-component.content.ts` cạnh `MyComponent.vue` và nó được nhận diện khi build: không cần cấu hình, import, đăng ký hay file index trung tâm.

## Cấu hình TypeScript

Intlayer sử dụng module augmentation để cung cấp đầy đủ TypeScript intellisense cho các khóa dịch của bạn. Đảm bảo rằng `tsconfig.json` của bạn bao gồm các loại được tự động tạo:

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

<Question title="Tôi có phải chuyển sang Composition API để migrate từ vue-i18n không?">

Không. `createI18n()` của adapter nhận `legacy: true` và đăng ký `$t`, `$tc`, `$te`, `$d`, `$n` và `$i18n` cho các component dùng Options API. Bạn có thể giữ phong cách đó trong quá trình migrate và chuyển component sang `useI18n()` hoặc `useIntlayer` khi làm lại chúng.

</Question>

<Question title="Tôi có thể migrate ứng dụng Vue từ vue-i18n sang useIntlayer từng component một không?">

Có. Với adapter, `app.use(i18n)` cũng cài Intlayer, nên component dùng `$t` và component gọi `useIntlayer` từ `vue-intlayer` chạy song song. Chuyển từng khóa cấp đầu của JSON vào tệp `.content.ts`, rồi xóa khỏi JSON để chỉ một nguồn khai báo nó.

</Question>

<Question title="Tại sao thay đổi tùy chọn messages của createI18n bị bỏ qua sau khi migrate?">

`messages` chỉ còn là dự phòng khi adapter đã thiết lập: nội dung đến từ các từ điển biên dịch từ tệp của bạn. Hãy sửa tệp message mà content rule trỏ đến, rồi xóa tùy chọn `messages` và các import JSON của nó, nếu không chúng vẫn nằm trong bundle.

</Question>

</FAQ>

## Đi Sâu Hơn

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)
