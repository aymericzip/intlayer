---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Tài liệu hàm getOgLocale | intlayer
description: "Dùng getOgLocale để chuyển một locale như en-GB hoặc fr sang định dạng og:locale mà Open Graph yêu cầu: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Quốc tế hóa
  - Tài liệu
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tài liệu: Hàm `getOgLocale` trong `intlayer`

## Mô tả

Hàm `getOgLocale` chuyển một locale thành giá trị của thẻ meta `og:locale`. Open Graph yêu cầu định dạng `language_TERRITORY`: `en_GB` hợp lệ, còn `en-GB` và `en` thì không.

Khi locale không có quốc gia, hàm sẽ thêm quốc gia có khả năng cao nhất của ngôn ngữ đó.

## Tham số

- `locale?: LocalesValues`
  - **Mô tả**: Locale cần chuyển đổi (ví dụ: `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Kiểu**: `LocalesValues` (tùy chọn)

## Giá trị trả về

- **Kiểu**: `string`
- **Mô tả**: Locale Open Graph. Nếu locale bị thiếu hoặc không hợp lệ, hàm trả về `en_US`, giá trị mặc định của Open Graph.

## Ví dụ sử dụng

### Chuyển đổi locale

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Thêm các locale thay thế

`og:locale:alternate` liệt kê các ngôn ngữ khác của trang, theo cùng định dạng:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Metadata trong Next.js

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Các trường hợp đặc biệt

- **Ngôn ngữ được dùng ở nhiều quốc gia:**
  - Một ngôn ngữ không kèm quốc gia chỉ nhận một quốc gia: `pt` trả về `pt_BR` và `zh` trả về `zh_CN`. Để nhắm đến quốc gia khác, hãy truyền locale đầy đủ, chẳng hạn `pt-PT`.

- **Mã riêng của Open Graph:**
  - `ar` trả về `ar_AR` và `es-419` trả về `es_LA`.

- **Locale có hệ chữ viết:**
  - Hệ chữ viết được loại khỏi kết quả: `zh-Hant` trả về `zh_TW`.
