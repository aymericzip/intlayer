---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Tài liệu hàm validatePrefix | intlayer
description: "Dùng validatePrefix để kiểm tra một segment URL có phải là tiền tố locale hợp lệ theo cấu hình Intlayer của bạn hay không."
keywords:
  - validatePrefix
  - dịch
  - Intlayer
  - intlayer
  - Quốc tế hóa
  - Tài liệu
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Khởi tạo tài liệu"
author: aymericzip
---

# Tài liệu hàm validatePrefix

Hàm `validatePrefix` kiểm tra một segment URL có phải là tiền tố locale hợp lệ theo cấu hình hay không.

## Cách sử dụng

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Tham số

| Tham số  | Kiểu     | Mô tả                                                                                                                       |
| -------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `locale` | `string` | Segment cần kiểm tra, không có dấu gạch chéo (`'fr'`). Đối số thứ hai tùy chọn ghi đè `locales`, `defaultLocale` và `mode`. |

## Trả về

Một object `{ isValid, localePrefix }`. `isValid` luôn là `true` ở chế độ `no-prefix` và `search-params`, và với các segment không giống mã locale.
