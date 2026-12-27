---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: bộ chuyển đổi tương thích cho next-i18next"
description: "Giữ nguyên mã next-i18next và phục vụ bằng Intlayer: cài @intlayer/next-i18next, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Ghi lại cách `getT` nhận diện ngôn ngữ trên Next.js 14 và 15, cùng các build caller của `getT`, `useT` và `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/next-i18next: bộ chuyển đổi tương thích cho next-i18next

Để có hướng dẫn từng bước đầy đủ và chi tiết, vui lòng xem [Hướng Dẫn Di Chuyển next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-i18next_to_intlayer.md) đầy đủ của chúng tôi.

- [Hướng Dẫn Di Chuyển next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-i18next_to_intlayer.md)

Bộ điều hợp hỗ trợ cả Pages Router và App Router, và code `next-i18next` của bạn giữ nguyên.

## Phải làm gì

Để bắt đầu, hãy chạy:

```bash
npx intlayer init --interactive
```

Lệnh này tạo file thiết lập Intlayer cần thiết. Để chuyển sang Intlayer ở hậu trường, hãy cập nhật `next.config.ts` của bạn:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Những gì diễn ra bên dưới

`createNextI18n` kết hợp hành vi gốc của Next.js cùng với plugin `next-intlayer` cốt lõi, chèn tất cả các bí danh Webpack/Turbopack cần thiết cho `next-i18next`, `react-i18next` và `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` bọc `App` của bạn trong `IntlayerProvider`. `serverSideTranslations` không tải JSON nào vào props của trang, vì từ điển được biên dịch lúc build: nó chỉ trả về cấu trúc `_nextI18Next` mà các trang của bạn mong đợi.
- **Hook phía client:** Ủy thác ngay lập tức cho `@intlayer/react-i18next`, giữ lại tất cả các tính năng định dạng, số nhiều và namespace lồng nhau.
- **`getT` (App Router):** ngôn ngữ lấy từ tùy chọn `lng`, sau đó từ root param `localeParamName`, header `headerName`, cookie `cookieName`, locale mà `next-intlayer` xác định (header `x-intlayer-locale`, cookie locale, `Accept-Language`) và cuối cùng là `fallbackLng`. Plugin chỉ bật root params ở nơi Next.js cung cấp `next/root-params`: Next.js 16, hoặc Next.js 15 với `experimental.rootParams` / `cacheComponents`. Trên Next.js 14, và trên 15 khi không có flag này, `getT` không bao giờ import module đó, nên build không cần cách lách nào: hãy truyền `lng`, hoặc để proxy đặt header locale.
- **Tối ưu build:** build nhận biết `getT`, `useT` và `<Trans>` của `next-i18next/server` và `next-i18next/client`, rồi giữ lại và cắt gọn dictionary của chúng như với `useIntlayer`.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có còn cần `public/locales` và `next-i18next.config.js` khi dùng Intlayer không?">

Bạn có thể giữ cả hai. Một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "i18next"` đọc các tệp JSON trong `public/locales` lúc build. Plugin đọc `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` và `interpolation.escapeValue` từ `next-i18next.config.js` rồi inline chúng, nên các trang vẫn giữ những thiết lập đó.

</Question>

<Question title="Làm thế nào để đổi ngôn ngữ trong App Router với `@intlayer/next-i18next`?">

Dùng `useChangeLanguage` từ `next-i18next/client` như trước. Nó ghi cookie ngôn ngữ (mặc định là `i18next`), đổi ngôn ngữ phía client và gọi `router.refresh()` để Server Components render lại. URL không thay đổi.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Adapter `next-i18next` có hoạt động với Turbopack và webpack không?">

Có. `createNextI18n()` ghi alias cho `next-i18next`, `react-i18next` và `i18next` vào cả `turbopack.resolveAlias` lẫn `resolve.alias` của webpack, và thêm các package này vào `transpilePackages`. Pages Router cần bước cuối đó, nếu không Node sẽ tải thư viện gốc trên server. Hàm `webpack` hiện có của bạn vẫn chạy.

</Question>

</FAQ>
