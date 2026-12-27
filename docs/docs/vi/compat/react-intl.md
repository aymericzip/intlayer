---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Di Chuyển Từ React Intl Sang Intlayer"
description: "Tìm hiểu cách di chuyển ứng dụng React của bạn từ react-intl sang Intlayer bằng bộ điều hợp tương thích."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Di Chuyển Từ React Intl Sang Intlayer

Adapter tương thích xử lý ICU MessageFormat và mọi component `Formatted*` của `react-intl` (FormatJS), nên bạn có thể chuyển ứng dụng React sang Intlayer.

## Phải làm gì

Bắt đầu bằng cách chạy lệnh khởi tạo trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Với Vite, thêm `reactIntl()`: nó chuyển hướng `react-intl` sang `@intlayer/react-intl` khi build. Với bundler khác, ví dụ với Next.js, hãy tự đổi các import và thêm plugin Intlayer cho bundler của bạn (`withIntlayer` từ `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Với Astro, hãy dùng integration từ `astro-intlayer/compat`. Nó thay thế `intlayer()` và plugin Vite, còn các import `react-intl` của bạn giữ nguyên:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Những gì diễn ra bên dưới

Bạn giữ lại `IntlProvider`, bỏ prop `messages`: bản build trích xuất các key, còn message đến từ từ điển Intlayer lúc runtime. Các import vẫn để là `react-intl` giữ nguyên kiểu của nó: import từ `@intlayer/react-intl` để đánh kiểu cho id message.

- **ICU MessageFormat:** Intlayer sử dụng resolver `resolveMessage(..., 'icu')` hỗ trợ đầy đủ số nhiều ICU, lựa chọn, định dạng ngày/số và các thẻ rich text một cách gốc.
- **Người gọi Method & JSX:** `intl.formatMessage({ id: 'a.b' })` và `<FormattedMessage id="a.b">` được xác định bởi các plugin biên dịch Intlayer (`@intlayer/babel` / `@intlayer/swc`), chuyển đổi các key dấu chấm phẳng để đoạn đầu tiên giải quyết chính xác đến key từ điển Intlayer.
- **Formatter:** `<FormattedNumber>`, `<FormattedDate>`, v.v., kết nối với các `core/formatters` gốc bằng cách sử dụng `Intl`.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-intl_to_intlayer.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ các tệp `lang/en.json` của react-intl không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "react-intl"`, trỏ đến các tệp như `./src/lang/${locale}.json`. Đoạn đầu tiên của mỗi id trở thành một từ điển Intlayer, nên `home.title` nằm trong từ điển `home`. Khi Intlayer ghi bản dịch trở lại, tệp vẫn giữ cấu trúc phẳng.

</Question>

<Question title="`createIntl` có hoạt động ngoài component React khi dùng Intlayer không?">

Có. `createIntl` từ `@intlayer/react-intl` trả về một `IntlShape` dựa trên các từ điển đã biên dịch, dùng được trong route phía server hoặc hàm tiện ích. Các tham số `messages` và `cache` được chấp nhận nhưng không dùng.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`, `defaultRichTextElements` và `onError` có còn áp dụng không?">

Có. Cứ tiếp tục truyền chúng vào `IntlProvider` hoặc `createIntl`, cùng với `timeZone`: chúng áp dụng cho mọi message và formatter. `messages` và `onWarn` được chấp nhận để tương thích API và không làm gì, vì Intlayer tải message từ từ điển của nó. Hãy bỏ các import JSON từng dùng để cấp `messages` để chúng không lọt vào bundle.

</Question>

</FAQ>
