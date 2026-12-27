---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Di chuyển từ Lingui sang Intlayer"
description: "Di chuyển ứng dụng React từ Lingui sang Intlayer từng bước. Giữ cho macro Lingui, useLingui và <Trans> tiếp tục hoạt động với compat adapter @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Thiết lập macro bằng `@rolldown/plugin-babel` cho `@vitejs/plugin-react` 6. Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Di chuyển từ Lingui sang Intlayer

## Tại sao nên chuyển từ Lingui sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Lingui tải một catalog đã biên dịch cho mỗi locale, chứa mọi thông điệp của ứng dụng. Intlayer chia nội dung theo từ điển và chỉ gửi những gì mỗi trang sử dụng.

Trên bản build TanStack Start (React) tĩnh, một trang tải **135,0 KB** JavaScript gzip với `react-intlayer`, so với 181,6 KB với Lingui. Khi nội dung được chia theo trang và locale, trang dùng Lingui nhẹ hơn: 121,8 KB so với 127,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Khả năng bảo trì">

Từ điển Intlayer **được định kiểu hoàn toàn** và có thể đặt cạnh các component sử dụng chúng. Không còn bước `compile` phải nhớ: plugin của bundler build các từ điển, và các file `.content.ts` cũng không cần `extract`.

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

1. **Compat adapter (khuyến nghị cho ứng dụng hiện có)**: cài `@intlayer/lingui`. Package này cung cấp cùng API với `@lingui/core` và `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) và phục vụ thông điệp từ các từ điển Intlayer. Các macro của bạn (`` t`…` ``, `<Trans>`, `msg`, `plural`) vẫn biên dịch y như trước.
2. **Di chuyển hoàn toàn**: thay dần các lời gọi Lingui bằng `useIntlayer` và các file `.content.ts` đặt cạnh component.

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

Lệnh này phát hiện Lingui và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/lingui`
- chuyển Lingui vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- trỏ import của plugin Vite của Lingui sang `@intlayer/lingui/plugin`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo để hoàn thành việc di chuyển nhanh.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Giữ nguyên `@lingui/core`, `@lingui/react` (≥ 6.3) và plugin macro (`@lingui/babel-plugin-lingui-macro` hoặc `@lingui/swc-plugin`). Macro vẫn chạy, và các package Lingui cung cấp kiểu TypeScript.

</Step>
<Step number={3} title="Cấu hình Intlayer">

Intlayer đọc các catalog Lingui của bạn làm nguồn sự thật. Với layout mặc định của Lingui (`src/locales/{locale}/messages.po`), trỏ một content rule đến chúng:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Dùng catalog JSON">

Với `@lingui/format-json`, trỏ rule đến các file JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Hãy dùng id thông điệp tường minh (`t({ id: "hero.title", message: "Welcome" })` hoặc `<Trans id="hero.title">`). Các id được sinh từ văn bản nguồn sẽ không được tra trong catalog.

</Step>
<Step number={4} title="Thay plugin Vite của Lingui">

Thay `@lingui/vite-plugin` bằng `@intlayer/lingui/plugin`. Binding vẫn là `lingui()`: plugin chạy build Intlayer và tạo alias `@lingui/core` và `@lingui/react` sang `@intlayer/lingui`, không cần thay đổi file nguồn.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Giữ plugin macro trong plugin React (Babel hoặc `@lingui/swc-plugin`), để macro được biên dịch thành lời gọi `i18n._()` trước khi Intlayer xử lý.

`@vitejs/plugin-react` 6 (Vite 8) không có tùy chọn `babel`. Thay vào đó hãy chạy plugin macro qua `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Plugin macro đọc `lingui.config.js` và thất bại nếu thiếu file này: hãy giữ file đó, dù `lingui compile` không còn cần thiết.

</Step>
</Steps>

Các component của bạn tiếp tục hoạt động mà không cần thay đổi:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Việc đổi locale vẫn thông qua `i18n.activate(locale)`, cập nhật mọi nơi dùng `useLingui()`.

## Di chuyển hoàn toàn

<Steps>
<Step number={5} title="Bỏ việc tải catalog lúc runtime" isOptional={true}>

Thông điệp giờ đến từ các từ điển Intlayer được biên dịch lúc build. Các lời gọi `i18n.load()` / `i18n.loadAndActivate()` chỉ đóng vai trò fallback, và `i18n.load()` hiển thị cảnh báo khi phát triển. Hãy thay chúng bằng `i18n.activate(locale)` và bỏ bước `lingui compile`. Giữ `lingui extract` để thu thập id thông điệp mới.

</Step>
<Step number={6} title="Đổi tên import tường minh (tùy chọn)" isOptional={true}>

Plugin Vite đã xử lý alias. Để thể hiện dependency một cách tường minh:

| Trước                                              | Sau                                                   |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Chuyển nội dung sang file .content.ts" isOptional={true}>

Các component mới có thể dùng nội dung Intlayer gốc, song song với các lời gọi Lingui hiện có:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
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

Các bản dịch được điền sẽ ghi ngược lại vào catalog Lingui của bạn. Xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để cấu hình AI.

</Step>
</Steps>

## Những gì có thể xóa sau khi di chuyển

| File / mẫu                                     | Lý do không còn cần                                     |
| ---------------------------------------------- | ------------------------------------------------------- |
| `i18n.load()` / import catalog động            | Từ điển được Intlayer biên dịch và tải.                 |
| `lingui compile` và catalog `.js` đã biên dịch | Intlayer build từ điển trực tiếp từ catalog của bạn.    |
| `@lingui/vite-plugin`                          | Được thay bằng `lingui()` từ `@intlayer/lingui/plugin`. |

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

<Question title="Tại sao message Lingui hiển thị văn bản gốc sau khi migrate sang Intlayer?">

Thường là message không có id tường minh. Các id Lingui sinh từ văn bản gốc không được phân giải theo catalog, nên adapter dùng message gốc. Viết `t({ id: "hero.title", message: "Welcome" })` hoặc `<Trans id="hero.title">`, rồi chạy `lingui extract` để cập nhật catalog.

</Question>

<Question title="Tôi có còn cần lingui extract và lingui compile sau khi migrate không?">

Giữ `lingui extract`: nó vẫn thu thập id message mới vào catalog. Bỏ `lingui compile`, vì Intlayer build từ điển trực tiếp từ catalog PO hoặc JSON. Giữ cả `lingui.config.js` và plugin macro, vì macro vẫn phải biên dịch thành lệnh gọi `i18n._()`.

</Question>

<Question title="Làm thế nào để dùng @intlayer/lingui với Vite 8 và @vitejs/plugin-react 6?">

Phiên bản 6 của `@vitejs/plugin-react` đã bỏ tùy chọn `babel`, nên hãy chạy plugin macro của Lingui qua `@rolldown/plugin-babel` và thêm `lingui()` từ `@intlayer/lingui/plugin` sau nó:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/lingui.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [Intlayer với Vite và React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
