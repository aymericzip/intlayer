---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Tài liệu hàm getLocalizedUrl | intlayer
description: "Dùng getLocalizedUrl để thêm tiền tố locale vào URL tương đối hoặc tuyệt đối, theo chế độ định tuyến và locale mặc định."
keywords:
  - getLocalizedUrl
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
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tài liệu: Hàm `getLocalizedUrl` trong `intlayer`

## Mô tả

Hàm `getLocalizedUrl` tạo ra một URL có địa phương hóa bằng cách thêm tiền tố locale được chỉ định vào URL đã cho. Hàm xử lý cả URL tuyệt đối và tương đối, đảm bảo rằng tiền tố locale đúng được áp dụng dựa trên cấu hình.

**Tính năng chính:**

- Chỉ `url` là bắt buộc; `currentLocale` mặc định là locale mặc định đã cấu hình
- Object `options` tùy chọn với `locales`, `defaultLocale`, và `mode`
- Sử dụng cấu hình quốc tế hóa của dự án bạn làm mặc định
- Có thể dùng với tham số tối thiểu cho các trường hợp đơn giản hoặc tùy chỉnh đầy đủ cho các trường hợp phức tạp
- Hỗ trợ nhiều chế độ định tuyến: `prefix-no-default`, `prefix-all`, `no-prefix`, và `search-params`

## Chữ ký hàm

```typescript
getLocalizedUrl(
  url: string,                   // Bắt buộc
  currentLocale?: Locales,        // Tùy chọn, mặc định là defaultLocale
  options?: {                    // Tùy chọn
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## Tham số

### Tham số bắt buộc

- `url: string`
  - **Mô tả**: Chuỗi URL gốc sẽ được thêm tiền tố locale.
  - **Kiểu**: `string`
  - **Bắt buộc**: Có

- `currentLocale: Locales`
  - **Mô tả**: Locale hiện tại mà URL đang được địa phương hóa.
  - **Kiểu**: `Locales`
  - **Bắt buộc**: Không

### Tham số tùy chọn

- `options?: object`
  - **Description**: Đối tượng cấu hình cho hành vi địa phương hóa URL.
  - **Type**: `object`
  - **Required**: No (Tùy chọn)

  - `options.locales?: Locales[]`
    - **Description**: Mảng các locale được hỗ trợ. Nếu không được cung cấp, sẽ sử dụng các locale được cấu hình từ cấu hình dự án của bạn.
    - **Type**: `Locales[]`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: Locale mặc định cho ứng dụng. Nếu không được cung cấp, sẽ sử dụng locale mặc định được cấu hình từ cấu hình dự án của bạn.
    - **Type**: `Locales`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Chế độ định tuyến URL cho xử lý locale. Nếu không được cung cấp, sẽ sử dụng chế độ được cấu hình từ cấu hình dự án của bạn.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Không có tiền tố cho locale mặc định, có tiền tố cho tất cả các locale khác
      - `prefix-all`: Tiền tố cho tất cả các locale bao gồm cả locale mặc định
      - `no-prefix`: Không có tiền tố locale trong URL
      - `search-params`: Sử dụng query parameters cho locale (ví dụ: `?locale=fr`)

### Trả về

- **Kiểu**: `string`
- **Mô tả**: URL đã được địa phương hóa cho locale được chỉ định.

## Ví dụ sử dụng

### Sử dụng cơ bản (Chỉ các tham số bắt buộc)

Khi bạn đã cấu hình dự án với các thiết lập quốc tế hóa, bạn có thể sử dụng hàm chỉ với các tham số bắt buộc:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Dùng cấu hình dự án cho locales, defaultLocale và mode
getLocalizedUrl("/about", Locales.FRENCH);
// Kết quả: "/fr/about" (giả sử tiếng Pháp được hỗ trợ và mode là 'prefix-no-default')

getLocalizedUrl("/about", Locales.ENGLISH);
// Kết quả: "/about" hoặc "/en/about" (tùy theo cài đặt mode)
```

### Advanced Usage (With Optional Parameters)

You can override the default configuration by providing the optional `options` parameter:

### Relative URLs (All Options Specified)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Cung cấp tất cả các tham số tùy chọn một cách rõ ràng
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "/fr/about" cho locale tiếng Pháp

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: "/about" cho locale mặc định (English)
```

### Ghi đè cấu hình một phần

Bạn cũng có thể chỉ cung cấp một số tham số tùy chọn. Hàm sẽ sử dụng cấu hình dự án của bạn cho bất kỳ tham số nào bạn không chỉ định:

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// Chỉ ghi đè locales, dùng cấu hình dự án cho defaultLocale và mode
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// Chỉ ghi đè mode, dùng cấu hình dự án cho locales và defaultLocale
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // Bắt buộc tiền tố cho mọi locale, kể cả mặc định
});

// Ghi đè nhiều tùy chọn
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // Dùng tham số truy vấn: /about?locale=fr
});
```

### URL tuyệt đối

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Kết quả: "https://example.com/fr/about" cho tiếng Pháp

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Kết quả: "https://example.com/about" cho tiếng Anh (không tiền tố cho locale mặc định)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Kết quả: "https://example.com/en/about" cho tiếng Anh (tiền tố cho tất cả)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Kết quả: "https://example.com/about?locale=fr" (dùng tham số truy vấn)
```

### Locale Không Hỗ Trợ

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Kết quả: "/about" (không áp dụng tiền tố cho locale không được hỗ trợ)
```

## Các Trường Hợp Biên

- **Không Có Phân Đoạn Locale:**
  - Nếu URL không chứa phân đoạn locale nào, hàm sẽ an toàn thêm tiền tố locale phù hợp.

- **Locale Mặc Định:**
  - Khi `mode` là `'prefix-no-default'`, hàm không thêm tiền tố vào URL của locale mặc định.
  - Khi `mode` là `'prefix-all'`, hàm thêm tiền tố cho mọi locale, kể cả mặc định.

- **Locale Không Hỗ Trợ:**
  - Đối với các locale không nằm trong danh sách `locales`, hàm sẽ không áp dụng tiền tố nào.

- **Các chế độ định tuyến:**
  - `'prefix-no-default'`: Locale mặc định không có tiền tố, những locale khác có (ví dụ: `/about`, `/fr/about`)
  - `'prefix-all'`: Tất cả các locale đều có tiền tố (ví dụ: `/en/about`, `/fr/about`)
  - `'no-prefix'`: Không có tiền tố locale trong URL (locale được xử lý ở nơi khác)
  - `'search-params'`: Locale được chỉ định qua tham số truy vấn (ví dụ: `/about?locale=fr`)

## Sử Dụng Trong Ứng Dụng

Trong một ứng dụng đa ngôn ngữ, việc cấu hình các thiết lập quốc tế hóa với `locales` và `defaultLocale` là rất quan trọng để đảm bảo ngôn ngữ hiển thị chính xác. Dưới đây là một ví dụ về cách `getLocalizedUrl` có thể được sử dụng trong cấu hình ứng dụng:

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Cấu hình cho các locale được hỗ trợ và locale mặc định
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

Cấu hình trên đảm bảo rằng ứng dụng nhận diện `ENGLISH`, `FRENCH`, và `SPANISH` là các ngôn ngữ được hỗ trợ và sử dụng `ENGLISH` làm ngôn ngữ dự phòng.

Sử dụng cấu hình này, hàm `getLocalizedUrl` có thể tạo động các URL được địa phương hóa dựa trên sở thích ngôn ngữ của người dùng:

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // Kết quả: "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // Kết quả: "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // Kết quả: "/about"
```

Bằng cách tích hợp `getLocalizedUrl`, các nhà phát triển có thể duy trì cấu trúc URL nhất quán trên nhiều ngôn ngữ, nâng cao trải nghiệm người dùng cũng như tối ưu hóa SEO.
