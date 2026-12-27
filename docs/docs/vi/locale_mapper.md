---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Biến đổi dữ liệu locale bằng localeMap, localeFlatMap và localeRecord để tạo route, tham số tĩnh và đối tượng theo locale."
keywords:
  - Bộ ánh xạ Locale
  - Bắt đầu
  - Intlayer
  - Ứng dụng
  - Gói
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Thêm tài liệu bộ ánh xạ locale"
author: aymericzip
---

# Bộ ánh xạ Locale

Bộ ánh xạ Locale tạo dữ liệu cho từng locale của bạn bằng ba hàm: `localeMap`, `localeFlatMap`, và `localeRecord`.

## Cách Bộ ánh xạ Locale hoạt động

Bộ ánh xạ Locale hoạt động trên một đối tượng `LocaleData` chứa tất cả thông tin cần thiết về một locale:

```typescript
type LocaleData = {
  locale: LocalesValues; // Mã locale hiện tại (ví dụ: 'en', 'fr')
  defaultLocale: LocalesValues; // Mã locale mặc định
  isDefault: boolean; // Có phải đây là locale mặc định hay không
  locales: LocalesValues[]; // Mảng tất cả các locale có sẵn
  urlPrefix: string; // Tiền tố URL cho locale này (ví dụ: '/fr' hoặc '')
};
```

Các hàm mapper tự động tạo dữ liệu này cho mỗi locale trong cấu hình của bạn, dựa trên:

- Danh sách các locale bạn đã cấu hình
- Cài đặt locale mặc định
- Việc có nên thêm tiền tố cho locale mặc định trong URL hay không

## Các hàm chính

### `localeMap`

Chuyển đổi mỗi locale thành một đối tượng duy nhất bằng cách sử dụng một hàm mapper.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Ví dụ: Tạo các đối tượng route**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Kết quả:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Tương tự như `localeMap`, nhưng hàm mapper trả về một mảng các đối tượng và được làm phẳng thành một mảng duy nhất.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Ví dụ: Tạo nhiều route cho mỗi locale**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Kết quả:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Tạo một đối tượng record, trong đó mỗi locale là một khóa ánh xạ tới một giá trị được biến đổi bởi hàm mapper.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Ví dụ: Tải các file dịch**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Kết quả:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Cấu hình Locale Mapper

Locale Mapper tự động sử dụng cấu hình Intlayer của bạn, nhưng bạn có thể ghi đè các giá trị mặc định bằng cách truyền các tham số:

### Sử dụng cấu hình mặc định

```typescript
import { localeMap } from "intlayer";

// Sử dụng cấu hình từ intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Ghi đè cấu hình

```typescript
import { localeMap } from "intlayer";

// Ghi đè locales và locale mặc định
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Các locales tùy chỉnh
  "en", // Locale mặc định tùy chỉnh
  "prefix-all" // Chế độ định tuyến: thêm tiền tố cho mọi locale, kể cả mặc định
);
```

## Ví dụ Sử dụng Nâng cao

### Tạo Menu Điều hướng

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Tạo Dữ liệu Sitemap

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Tải Dịch Thuật Động

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr", // hướng văn bản
  },
}));
```

## Tích Hợp Cấu Hình

Locale Mapper đọc cấu hình Intlayer của bạn:

- **Locales**: Tự động sử dụng `configuration.internationalization.locales`
- **Ngôn ngữ Mặc định**: Sử dụng `configuration.internationalization.defaultLocale`
- **Tiền tố URL**: Tuân thủ `configuration.routing.mode`

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để sinh static params cho mọi locale trong Next.js App Router?">

Re-export hàm có sẵn từ `next-intlayer` trong layout hoặc page `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Nó trả về một object `{ locale }` cho mỗi locale đã cấu hình. Dùng `localeMap(({ locale }) => ({ locale }))` từ `intlayer` khi bạn cần lọc danh sách hoặc kết hợp với tham số route khác.

</Question>

<Question title="Làm thế nào để liệt kê mọi ngôn ngữ của ứng dụng bằng tên bản địa?">

Kết hợp `localeMap` với `getLocaleName`, hàm này trả về tên locale viết bằng chính ngôn ngữ đó khi bạn truyền một tham số:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Nên dùng localeFlatMap hay generateSitemap cho sitemap đa ngôn ngữ?">

Dùng `generateSitemap` từ `intlayer` cho sitemap XML. Nó nhận các đường dẫn chuẩn và `siteUrl`, rồi ghi các bản thay thế `hreflang` và mục `x-default` theo chế độ routing, rewrite và domain của bạn. `localeFlatMap` phù hợp với cấu trúc tùy chỉnh, như bảng route hoặc object sitemap theo định dạng riêng của framework. Xem [hướng dẫn Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md).

</Question>

<Question title="Tại sao urlPrefix rỗng với locale mặc định?">

Chế độ routing mặc định, `prefix-no-default`, phục vụ locale mặc định không có tiền tố, nên `urlPrefix` của nó là `''`. Đặt `routing.mode` thành `prefix-all`, hoặc truyền nó làm tham số thứ tư của hàm mapper, để có `/en`. Ở chế độ `no-prefix` và `search-params`, `urlPrefix` rỗng với mọi locale.

</Question>

</FAQ>
