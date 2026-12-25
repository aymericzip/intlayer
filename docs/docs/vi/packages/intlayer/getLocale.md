---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Tài liệu hàm getLocale | intlayer
description: "Dùng getLocale để phát hiện locale của một request từ cookie hoặc header, và quay về locale mặc định nếu không tìm thấy."
keywords:
  - getLocale
  - dịch
  - Intlayer
  - intlayer
  - Quốc tế hóa
  - Tài liệu
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Khởi tạo tài liệu"
author: aymericzip
---

# Tài liệu hàm getLocale

Hàm `getLocale` phát hiện locale của một request. Hàm đọc locale đã lưu (cookie hoặc header), sau đó `Accept-Language`, cuối cùng dùng locale mặc định. Để đọc locale từ URL hoặc đường dẫn, hãy dùng [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/exports.md).

## Cách sử dụng

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Output: 'fr'
```

## Tham số

| Tham số     | Kiểu                                            | Mô tả                                          |
| ----------- | ----------------------------------------------- | ---------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Đọc một header của request theo tên. Tùy chọn. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Đọc một cookie của request theo tên. Tùy chọn. |

## Trả về

Một `Promise` trả về locale phát hiện được, hoặc locale mặc định.
