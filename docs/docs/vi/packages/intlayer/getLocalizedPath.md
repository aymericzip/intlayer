---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: Tài liệu hàm getLocalizedPath | intlayer
description: "Dùng getLocalizedPath để chuyển đường dẫn nội bộ thành dạng bản địa hóa, áp dụng quy tắc viết lại và tiền tố locale."
keywords:
  - getLocalizedPath
  - dịch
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
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "Implement custom URL rewrites"
author: aymericzip
---

# Tài liệu: hàm `getLocalizedPath` trong `intlayer`

## Mô tả

Hàm `getLocalizedPath` chuyển đổi một canonical path (đường dẫn nội bộ của ứng dụng) thành phiên bản đã được địa phương hóa dựa trên locale và các quy tắc rewrite được cung cấp. Hàm này đặc biệt hữu ích để tạo các URL thân thiện với SEO thay đổi theo ngôn ngữ.

Đây là phiên bản tương đối của [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md): với đầu vào tương đối trên một tên miền, cả hai trả về cùng giá trị. Khác với `getLocalizedUrl`, hàm không bao giờ trả về URL tuyệt đối: locale được phục vụ từ tên miền riêng cho ra đường dẫn không có tiền tố. Đầu vào tuyệt đối được chấp nhận nhưng origin bị loại bỏ, chỉ giữ lại đường dẫn, query string và hash.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md)

**Tính năng chính:**

- Hỗ trợ tham số route động bằng cú pháp `[param]`.
- Phân giải đường dẫn theo các quy tắc rewrite tùy chỉnh được định nghĩa trong cấu hình của bạn.
- Áp dụng tiền tố locale theo chế độ định tuyến đã cấu hình (`prefix-no-default`, `prefix-all`, …).
- Tự động dự phòng về đường dẫn canonical nếu không tìm thấy quy tắc rewrite cho locale được chỉ định.
- Thu hẹp kiểu trả về: đường dẫn dạng literal được phân giải thành chuỗi literal đã bản địa hóa khi biên dịch.

## Chữ ký hàm

```typescript
getLocalizedPath(
  canonicalPath: string,     // Bắt buộc
  locale?: Locales,          // Tùy chọn
  options?: {                // Tùy chọn
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## Tham số

### Tham số bắt buộc

- `canonicalPath: string`
  - **Mô tả**: Đường dẫn nội bộ của ứng dụng (ví dụ: `/about`, `/product/[id]`).
  - **Kiểu**: `string`
  - **Bắt buộc**: Có

### Tham số tùy chọn

- `locale?: Locales`
  - **Description**: Ngôn ngữ đích mà đường dẫn sẽ được địa phương hóa.
  - **Type**: `Locales`
  - **Default**: Ngôn ngữ mặc định của cấu hình dự án của bạn.

- `options?: object`
  - **Description**: Ghi đè định tuyến. Mỗi mục mặc định lấy từ cấu hình dự án của bạn.
  - **Type**: `object`

  - `options.locales?: Locales[]`: các locale được hỗ trợ. **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: locale mặc định. **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: cách locale xuất hiện trong đường dẫn. **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: quy tắc viết lại tùy chỉnh. **Default**: `configuration.routing.rewrite`

## Trả về

- **Kiểu**: `string`
- **Mô tả**: Đường dẫn đã được nội địa hóa cho locale được chỉ định.

Kiểu được thu hẹp từ các quy tắc rewrite được khai báo trong cấu hình của bạn, vì vậy trình chỉnh sửa hiển thị đường dẫn đã được giải quyết thay vì một `string` đơn thuần:

```typescript codeFormat="typescript"
// Cấu hình: mode 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (không có quy tắc rewrite nào khớp, chỉ áp dụng prefix)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

Cùng một narrowing này chảy vào [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md), áp dụng các quy tắc rewrite trước khi thêm tiền tố locale.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md)

Hai trường hợp vẫn được mở rộng thành `string`, vì chúng không thể được giải quyết tại thời điểm biên dịch:

- a path that is not a string literal (e.g. one built from a variable);
- a path matched by a rule using a multi-segment or optional parameter (`[...slug]`, `[[...slug]]`, `:param?`).

## Ví dụ sử dụng

### Sử dụng cơ bản (Có cấu hình)

Nếu bạn đã cấu hình các rewrite tùy chỉnh trong `intlayer.config.ts` của mình:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Cấu hình: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// Kết quả: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// Kết quả: "/about"
```

### Sử dụng với đường dẫn động

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Cấu hình: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// Kết quả: "/produit/123"
```

### Quy tắc rewrite thủ công

Bạn cũng có thể truyền các quy tắc rewrite thủ công vào hàm:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// Kết quả: "/fr/contactez-nous"
```

### Bỏ qua Locale

Khi không có locale nào được cung cấp, đường dẫn được bản địa hóa cho locale mặc định được cấu hình:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Configuration: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// Output: "/about"
```

## Các hàm liên quan

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md)
