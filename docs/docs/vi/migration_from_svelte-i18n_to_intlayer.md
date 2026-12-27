---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Di chuyển từ svelte-i18n sang Intlayer"
description: "Di chuyển ứng dụng Svelte hoặc SvelteKit từ svelte-i18n sang Intlayer từng bước. Giữ cho các store $_, $date và $number tiếp tục hoạt động với compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Di chuyển từ svelte-i18n sang Intlayer

## Tại sao nên chuyển từ svelte-i18n sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Intlayer chỉ gửi những từ điển mà mỗi trang sử dụng, không gửi toàn bộ file locale. Thư viện native `svelte-intlayer` nặng **3,8 KiB** sau gzip, so với 16,6 KiB của `svelte-i18n`. Trên cùng một ứng dụng 10 trang, 10 ngôn ngữ, mỗi trang tải **42,7 KB** JavaScript thay vì 55,9 KB khi tải động theo phạm vi, và 62,2 KB thay vì 106,3 KB khi tải tĩnh ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md)). Các số liệu này đo `svelte-intlayer` native, không phải compat adapter.

![Kích thước thư viện đo trên Svelte, gzip: 3,8 KiB cho svelte-intlayer, 16,6 KiB cho svelte-i18n, 1,8 KiB cho paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

Từ điển được **định kiểu**: với `useIntlayer`, key hoặc field sai là lỗi TypeScript. Các id của `$_` vẫn là chuỗi thông thường. Nội dung có thể đặt cạnh các component sử dụng nó.

</Accordion>
<Accordion header="AI Agent">

Nội dung đặt cạnh component **giảm ngữ cảnh cần thiết** cho LLM. Intlayer cung cấp **CLI** để kiểm tra bản dịch còn thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**.

</Accordion>
<Accordion header="Tự động hóa">

Dịch các thông điệp còn thiếu trong pipeline CI/CD bằng LLM bạn chọn, hoặc chạy nền với [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

</Accordion>
<Accordion header="Mở rộng cùng người không phải lập trình viên">

Intlayer cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** tự host và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để người dịch và copywriter chỉnh sửa nội dung theo thời gian thực.

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc [lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md).

## Chiến lược di chuyển

1. **Compat adapter (khuyến nghị cho ứng dụng hiện có)**: cài `@intlayer/svelte-i18n`. Package này cung cấp cùng API với `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) và phục vụ thông điệp từ các từ điển Intlayer. ICU MessageFormat hoạt động như trước.
2. **Di chuyển hoàn toàn**: thay dần các store svelte-i18n bằng `useIntlayer` từ `svelte-intlayer` và các file `.content.ts` đặt cạnh component.

## Mục lục

<TOC/>

## Di chuyển nhanh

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

Lệnh này phát hiện `svelte-i18n` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/svelte-i18n`
- chuyển `svelte-i18n` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm `svelteI18n()` vào `vite.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo, sau đó tiếp tục với bước 5. Trong content rule, hãy đặt `format: "icu"`: hiện `init` ghi `i18next`, khiến `{name}` được in ra dưới dạng văn bản thuần.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Giữ `svelte-i18n` đã cài (chỉ cần trong `devDependencies`): các import `svelte-i18n` không đổi lấy kiểu TypeScript từ đó.

</Step>
<Step number={3} title="Cấu hình Intlayer">

Trỏ một content rule đến các file dịch hiện có. Với một file cho mỗi namespace (`src/locales/en/home.json`), mỗi file trở thành một dictionary:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` được phân giải thành trường `title` của từ điển `home`. Nếu bạn dùng một file cho mỗi locale (`src/locales/en.json`) với các namespace lồng nhau, hãy dùng `content: ({ locale }) => \`./src/locales/${locale}.json\`` thay thế: mỗi key cấp cao nhất trở thành một từ điển.

</Step>
<Step number={4} title="Thêm plugin Vite">

`svelteI18n()` chạy build Intlayer và tạo alias `svelte-i18n` sang `@intlayer/svelte-i18n`, không cần thay đổi file nguồn.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Với SvelteKit, hãy thêm `svelteI18n()` sau `sveltekit()` trong cùng mảng `plugins`.

</Step>
<Step number={5} title="Đơn giản hóa thiết lập i18n">

Giữ `init()`, nhưng xóa `register()` và `addMessages()`: thông điệp đến từ các từ điển Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Các component của bạn tiếp tục hoạt động mà không cần thay đổi:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Gán `$locale = 'fr'` sẽ đổi ngôn ngữ cho cả các store svelte-i18n lẫn `useIntlayer`.

## Di chuyển hoàn toàn

<Steps>
<Step number={6} title="Đổi tên import tường minh (tùy chọn)" isOptional={true}>

Plugin Vite đã xử lý alias. Để thể hiện dependency một cách tường minh:

| Trước                                        | Sau                                                    |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Chuyển nội dung sang file .content.ts" isOptional={true}>

Các component mới có thể dùng nội dung Intlayer gốc, song song với các lời gọi svelte-i18n hiện có:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Bật dịch bằng AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Các bản dịch được điền sẽ ghi ngược lại vào các file JSON của bạn. Xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để cấu hình AI.

</Step>
</Steps>

## Những gì có thể xóa sau khi di chuyển

| File / mẫu                                 | Lý do không còn cần                               |
| ------------------------------------------ | ------------------------------------------------- |
| Các lời gọi `register()` / `addMessages()` | Từ điển được Intlayer biên dịch và tải.           |
| `waitLocale()` trước khi render            | Thông điệp có sẵn ngay khi locale được thiết lập. |

## Cấu hình TypeScript

Thêm các kiểu được sinh ra vào `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Cấu hình Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi vẫn có thể tải một số message lúc runtime bằng register() của svelte-i18n không?">

Có. Adapter giữ `register()`, `addMessages()` và `waitLocale()` cho các catalog nằm ngoài Intlayer, như message fetch từ API của bạn. Message đến từ tệp của content rule không cần lệnh nào trong số này, nên hãy xóa các loader từng import những tệp đó.

</Question>

<Question title="Làm thế nào để chuyển từ một tệp en.json duy nhất sang nội dung theo component trong Svelte?">

Bắt đầu với ``content: ({ locale }) => `./src/locales/${locale}.json` ``, để mỗi khóa cấp đầu trở thành một từ điển và các lệnh `$_` giữ nguyên. Sau đó chuyển từng khóa một vào tệp `.content.ts` cạnh component của nó, đọc bằng `useIntlayer` từ `svelte-intlayer`, và xóa khóa đó khỏi mọi tệp JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [Intlayer với Vite và Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+svelte.md)
- [Intlayer với SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
