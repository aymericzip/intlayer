---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## Những gì diễn ra bên dưới

Lingui sử dụng các macro (như `` t`Hello ${name}` `` và `<Trans>`) được biên dịch thành các lời gọi runtime như `i18n._(id, values)`.

Bên dưới:

- **Macro:** Chúng được biên dịch như trước, nên mã nguồn của bạn không đổi.
- **Dịch thuật tại runtime:** `i18n._()` đã đặt bí danh đọc các từ điển Intlayer, được một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tạo từ catalog của bạn. Hãy dùng id thông điệp tường minh: id sinh từ văn bản nguồn không được phân giải trong catalog.
- **Khả năng ICU:** Bộ phân tích ICU của Intlayer xử lý plural, select và các biến thể ICU khác, với cùng kết quả hiển thị.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_lingui_to_intlayer.md).
