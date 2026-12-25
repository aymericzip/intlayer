---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: bộ chuyển đổi tương thích cho @nuxtjs/i18n"
description: "Giữ nguyên mã @nuxtjs/i18n và phục vụ bằng Intlayer: cài @intlayer/nuxtjs-i18n, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: bộ chuyển đổi tương thích cho @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` là một module Nuxt thay thế `@nuxtjs/i18n` để chuyển ứng dụng của bạn sang Intlayer.

## Phải làm gì

Để khởi tạo dự án, hãy chạy:

```bash
npx intlayer init --interactive
```

Lệnh này tạo `intlayer.config.ts`. Sau đó thay `@nuxtjs/i18n` bằng `@intlayer/nuxtjs-i18n` trong mảng `modules` của `nuxt.config.ts`.

## Những gì diễn ra bên dưới

`@nuxtjs/i18n` bao bọc `vue-i18n` trong khi cung cấp các composable routing dành riêng cho Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Bản dịch:** Composer của `@intlayer/vue-i18n` xử lý chúng (định dạng `vue-i18n`, số nhiều dùng pipe, reactivity). Module auto-import `useI18n()` và tạo alias `#i18n`, nhưng không cho `vue-i18n`: đổi các import đó thành `@intlayer/vue-i18n`.
- **Routing:** Phản chiếu các composable routing bằng cách sử dụng các helper URL được bản địa hóa của Intlayer.
- **Cấu hình:** Locale, locale mặc định và routing lấy từ `intlayer.config.ts`; key `i18n` còn lại trong `nuxt.config.ts` bị bỏ qua.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
