---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Những gì diễn ra bên dưới

`@nuxtjs/i18n` bao bọc `vue-i18n` trong khi cung cấp các composable routing dành riêng cho Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Bản dịch:** Composer của `@intlayer/vue-i18n` xử lý chúng (định dạng `vue-i18n`, số nhiều dùng pipe, reactivity). Module auto-import `useI18n()` và tạo alias `#i18n`, nhưng không cho `vue-i18n`: đổi các import đó thành `@intlayer/vue-i18n`.
- **Routing:** Phản chiếu các composable routing bằng cách sử dụng các helper URL được bản địa hóa của Intlayer.
- **Cấu hình:** Locale, locale mặc định và routing lấy từ `intlayer.config.ts`; key `i18n` còn lại trong `nuxt.config.ts` bị bỏ qua.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Các strategy của `@nuxtjs/i18n` tương ứng với chế độ routing nào của Intlayer?">

Đặt `routing.mode` trong `intlayer.config.ts` thay cho `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer còn có chế độ `search-params`, adapter báo chế độ này là `no_prefix`.

</Question>

<Question title="`defineI18nRoute` có còn hoạt động cho đường dẫn trang được bản địa hóa không?">

Lệnh gọi vẫn biên dịch nhưng không làm gì, nên các trang hiện có không bị hỏng. Khai báo đường dẫn bản địa hóa trong thiết lập `routing.rewrite` của `intlayer.config.ts`, mô tả ở [viết lại URL tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md). `useSetI18nParams()` cũng không làm gì, và catalog message định nghĩa qua `i18n.config.ts` không bao giờ được tải.

</Question>

<Question title="Tôi có thể giữ các tệp `locales/*.json` trong Nuxt khi dùng Intlayer không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "vue-i18n"` và đường dẫn như `./locales/${locale}.json`. Intlayer biên dịch các tệp thành từ điển lúc build và theo dõi chúng khi phát triển. Các mục lazy loading trong khóa `i18n` của `nuxt.config.ts` không còn được đọc, nên rule này thay thế chúng.

</Question>

</FAQ>
