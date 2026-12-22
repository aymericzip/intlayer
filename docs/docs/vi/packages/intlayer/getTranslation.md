---
createdAt: 2025-08-23
updatedAt: 2026-12-21
priority: 5
title: Tài liệu hàm getTranslation | intlayer
description: "Dùng getTranslation (bí danh t) để chọn nội dung của một locale từ bảng dịch, có dự phòng về locale mặc định."
keywords:
  - getTranslation
  - dịch thuật
  - Intlayer
  - intlayer
  - Quốc tế hóa
  - Tài liệu
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Xóa các export đã lỗi thời"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tài liệu: Hàm `getTranslation` trong `intlayer`

## Mô tả

Hàm `getTranslation` lấy nội dung tương ứng với một locale cụ thể từ một tập hợp nội dung ngôn ngữ có thể tùy chỉnh. Nếu locale được chỉ định không được tìm thấy, hàm sẽ mặc định trả về nội dung của locale mặc định được cấu hình trong dự án.

Để biết thêm chi tiết về cách khai báo translations, hãy xem [tài liệu Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md).

- [tài liệu Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)

## Tham số

- `languageContent: CustomizableLanguageContent<Content>`
  - **Mô tả**: Một đối tượng chứa các bản dịch cho nhiều locale khác nhau. Mỗi khóa đại diện cho một locale, và giá trị của nó là nội dung tương ứng.
  - **Kiểu**: `CustomizableLanguageContent<Content>`
    - `Content` có thể là bất kỳ kiểu nào, mặc định là `string`.

- `locale: Locales`
  - **Mô tả**: Locale mà nội dung cần được lấy.
  - **Kiểu**: `Locales`

## Giá trị trả về

- **Kiểu**: `Content`
- **Mô tả**: Nội dung tương ứng với locale được chỉ định. Nếu locale không được tìm thấy, nội dung của locale mặc định sẽ được trả về.

## Ví dụ sử dụng

### Sử dụng cơ bản

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.ENGLISH
);

console.log(content); // Kết quả: "Bonjour"
```

### Thiếu Locale:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH
);

console.log(content); // Kết quả: "Hello" (nội dung locale mặc định)
```

### Sử dụng các loại nội dung tùy chỉnh:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Kết quả: "Bonjour"
```

## Các trường hợp đặc biệt

- **Không tìm thấy Locale:**
  - Khi `locale` không được tìm thấy trong `languageContent`, hàm sẽ trả về nội dung của locale mặc định.
- **Nội dung ngôn ngữ không đầy đủ:**
  - Nếu một locale được định nghĩa một phần, hàm sẽ không gộp nội dung. Nó chỉ lấy giá trị của locale được chỉ định hoặc quay về mặc định.
- **Kiểm tra TypeScript:**
  - Nếu các locale trong `languageContent` không khớp với cấu hình dự án, TypeScript sẽ bắt buộc tất cả các locale cần thiết phải được định nghĩa, đảm bảo nội dung đầy đủ và an toàn kiểu dữ liệu.
