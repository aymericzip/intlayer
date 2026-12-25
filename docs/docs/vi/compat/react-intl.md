---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Với Vite, thêm `reactIntlVitePlugin()`: nó chuyển hướng `react-intl` sang `@intlayer/react-intl` khi build. Với bundler khác, ví dụ với Next.js, hãy tự đổi các import và thêm plugin Intlayer cho bundler của bạn (`withIntlayer` từ `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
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
