---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: bộ chuyển đổi tương thích cho next-intl"
description: "Giữ nguyên mã next-intl và phục vụ bằng Intlayer: cài @intlayer/next-intl, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/next-intl: bộ chuyển đổi tương thích cho next-intl

Để có hướng dẫn từng bước đầy đủ và chi tiết, vui lòng xem [Hướng Dẫn Di Chuyển next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md) đầy đủ của chúng tôi.

- [Hướng Dẫn Di Chuyển next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)

Chuyển từ `next-intl` sang Intlayer giữ nguyên routing và cú pháp của ứng dụng.

## Phải làm gì

Thực thi lệnh sau trong repository của bạn:

```bash
npx intlayer init --interactive
```

Lệnh này sẽ tạo một `intlayer.config.ts`. Trong `next.config.ts` của bạn, hãy sử dụng wrapper plugin để liền mạch chèn các bí danh `next-intl` hướng đến `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Những gì diễn ra bên dưới

Wrapper bundler chuyển hướng `next-intl`, `/server`, `/routing`, `/navigation` và `/middleware` sang `@intlayer/next-intl`, nên `Link`, `redirect` và `usePathname` cũng đến từ adapter. Các import vẫn để là `next-intl` giữ nguyên kiểu của nó: đổi chúng thành `@intlayer/next-intl` để key được đánh kiểu theo từ điển của bạn.

- **Runtime ICU:** Số nhiều (`=0`, `one`, `other`), select/selectordinal, `#` và các đối số được định dạng (`{ts, date, long}`) đều hoạt động: quy tắc nội dung chuyển đổi chúng khi build và adapter tính toán chúng.
- **`useTranslations()` & `getTranslations()`:** Khi không có namespace, đoạn đầu tiên của key chỉ tên từ điển. Namespace lồng nhau (`about.counter`) được tách thành từ điển và tiền tố key.
- **Định dạng phong phú:** `t.rich()` trả về node React còn `t.markup()` trả về chuỗi, đều từ markup `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` và các formatter khác dùng `Intl` gốc. Định dạng có tên được đọc từ `formats` truyền vào `createFormatter`, không phải từ cấu hình next-intl của bạn.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Middleware của next-intl có còn hoạt động với Intlayer không?">

Có. `createMiddleware` từ adapter chạy proxy của Intlayer và cũng ghi cookie `NEXT_LOCALE`. Tham số `routing` được chấp nhận nhưng bị bỏ qua: locale, locale mặc định và chế độ URL lấy từ `intlayer.config.ts`, nên hãy khai báo ở đó. Nếu bạn tự đặt `routing.storage`, nó sẽ thay thế giá trị mặc định `NEXT_LOCALE` của plugin.

</Question>

<Question title="Tôi có thể giữ các tệp `messages/en.json` của next-intl không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "next-intl"`, định dạng này parse các placeholder ICU như `{count, plural, one {# item} other {# items}}`. Khi mỗi locale là một tệp, mỗi khóa cấp cao nhất là một namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Tại sao khóa `useTranslations` không được kiểm tra kiểu sau khi migrate từ next-intl?">

Plugin chỉ alias `next-intl` sang `@intlayer/next-intl` lúc build, và TypeScript không đi theo alias của bundler. Tệp vẫn import từ `next-intl` sẽ giữ kiểu gốc. Đổi import sang `@intlayer/next-intl` (hoặc `@intlayer/next-intl/server`) để kiểm tra namespace và khóa theo từ điển Intlayer.

</Question>

</FAQ>
