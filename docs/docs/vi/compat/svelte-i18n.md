---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Di Chuyển Từ Svelte I18n Sang Intlayer"
description: "Tìm hiểu cách di chuyển ứng dụng Svelte của bạn từ svelte-i18n sang Intlayer bằng bộ điều hợp tương thích."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Di Chuyển Từ Svelte I18n Sang Intlayer

Việc di chuyển ứng dụng Svelte của bạn từ `svelte-i18n` sang Intlayer chỉ mất một khoảnh khắc bằng cách sử dụng bộ điều hợp tương thích.

## Phải làm gì

Chạy lệnh init trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Lệnh này sinh ra `intlayer.config.ts`. Sau đó thêm `svelteI18nVitePlugin()` từ `@intlayer/svelte-i18n/plugin` vào các plugin SvelteKit / Vite: nó đặt bí danh `svelte-i18n` sang `@intlayer/svelte-i18n`. Trong quy tắc nội dung, đặt `format: "icu"`: hiện `init` ghi `i18next`, khiến `{name}` được in ra dưới dạng văn bản thuần.

## Những gì diễn ra bên dưới

svelte-i18n được xây dựng trên các store (`$_`, `$t`, `$format`, v.v.) và ICU MessageFormat.

Bên dưới:

- **Store:** `@intlayer/svelte-i18n` cài đặt lại chúng. `$_` là store dẫn xuất từ locale hiện tại, trả về một resolver của Intlayer.
- **Key:** Trong một key phẳng như `$_('home.title')`, đoạn đầu tiên là tên từ điển Intlayer.
- **Cú pháp ICU:** Resolver ICU dùng chung phân tích cú pháp này, giống `intl-messageformat`.
- **Formatter:** `$date`, `$time` và `$number` dùng các instance `Intl.DateTimeFormat` / `Intl.NumberFormat` được cache và tuân theo các định dạng có tên của bạn.
- **Phân tích Babel/SWC:** Trình phân tích của Intlayer đọc các lời gọi store (`$_`) trong tệp `.svelte` tại thời điểm build để biết bạn dùng từ điển và trường nào.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_svelte-i18n_to_intlayer.md).
