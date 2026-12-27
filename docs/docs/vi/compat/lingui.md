---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Di Chuyển Từ Lingui Sang Intlayer"
description: "Tìm hiểu cách di chuyển ứng dụng của bạn từ Lingui sang Intlayer bằng bộ điều hợp tương thích."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Thêm phần cấu hình cho Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Di Chuyển Từ Lingui Sang Intlayer

Chuyển từ Lingui sang Intlayer vẫn giữ quy trình làm việc với macro của bạn: macro được giữ nguyên, còn quá trình biên dịch JSON của Intlayer cung cấp các thông điệp.

## Phải làm gì

Để bắt đầu, hãy khởi tạo Intlayer trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Lệnh này tạo `intlayer.config.ts` của bạn. Giữ `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` trong bước build, chạy _trước_ trình biên dịch Intlayer. Sau đó thêm `lingui()` từ `@intlayer/lingui/plugin` vào cấu hình Vite: nó đặt bí danh `@lingui/core` và `@lingui/react` sang `@intlayer/lingui`.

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

### Astro

Với Astro, hãy dùng integration từ `astro-intlayer/compat`. Nó thay thế `intlayer()` và plugin Vite, còn các import `@lingui/*` của bạn giữ nguyên:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Những gì diễn ra bên dưới

Lingui sử dụng các macro (như `` t`Hello ${name}` `` và `<Trans>`) được biên dịch thành các lời gọi runtime như `i18n._(id, values)`.

Bên dưới:

- **Macro:** Chúng được biên dịch như trước, nên mã nguồn của bạn không đổi.
- **Dịch thuật tại runtime:** `i18n._()` đã đặt bí danh đọc các từ điển Intlayer, được một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tạo từ catalog của bạn. Hãy dùng id thông điệp tường minh: id sinh từ văn bản nguồn không được phân giải trong catalog.
- **Khả năng ICU:** Bộ phân tích ICU của Intlayer xử lý plural, select và các biến thể ICU khác, với cùng kết quả hiển thị.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_lingui_to_intlayer.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ các catalog `.po` của Lingui khi dùng Intlayer không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "lingui"`. Tệp như `locales/en/messages.po` trở thành từ điển `messages`, và các catalog JSON từ `@lingui/format-json` dùng được với cùng rule.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`i18n.load()` có còn hoạt động sau khi chuyển sang `@intlayer/lingui` không?">

Có, ở vai trò dự phòng. Message truyền vào `i18n.load()` hoặc `loadAndActivate()` được dùng khi một id không có trong từ điển đã biên dịch, vốn được ưu tiên. Các catalog đó vẫn nằm trong bundle và adapter ghi cảnh báo khi phát triển, nên hãy bỏ các import khi content rule đã bao phủ chúng.

</Question>

<Question title="Tại sao ứng dụng hiển thị message gốc thay vì bản dịch?">

Không tìm thấy id, nên adapter dùng `message` viết trong code, rồi đến id. Nguyên nhân thường gặp là id được sinh từ văn bản gốc. Hãy đặt cho mỗi message một id tường minh khớp với catalog, như `t({ id: "hero.title", message: "Welcome" })` hoặc `<Trans id="hero.title">`.

</Question>

</FAQ>
