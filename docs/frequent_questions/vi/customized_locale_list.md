---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Làm thế nào để tùy chỉnh danh sách ngôn ngữ?
description: "Tùy chỉnh danh sách locale mà Intlayer hỗ trợ trong intlayer.config.ts, bao gồm biến thể theo vùng và locale mặc định."
keywords:
  - locales
  - danh sách
  - intlayer
  - cấu hình
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - locale
  - danh sách
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Có thể chặn một loại ngôn ngữ, như tiếng Anh không? Tôi đang thêm tiếng Anh vào từ điển nhưng chưa muốn tiếng Anh xuất hiện trên trang web

Có. Không đưa tiếng Anh vào `internationalization.locales`: chỉ các locale được liệt kê mới có trên trang web. Với `strictMode` mặc định (`inclusive`), bạn vẫn có thể giữ bản dịch `en` trong các file nội dung.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

hoặc

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Khi tiếng Anh đã sẵn sàng, thêm lại `Locales.ENGLISH` vào `locales`.

Hook `useLocale` trả về các locale đã cấu hình này dưới tên `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
