---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Tài liệu gói angular-intlayer
description: Tích hợp dành cho Angular của Intlayer, cung cấp providers và services cho các ứng dụng Angular.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Đã thêm tiện ích usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Tài liệu hợp nhất cho tất cả các bản xuất"
author: aymericzip
---

# Gói angular-intlayer

Gói `angular-intlayer` cung cấp các công cụ cần thiết để tích hợp Intlayer vào các ứng dụng Angular. Nó bao gồm các providers và services để xử lý nội dung đa ngôn ngữ.

## Cài đặt

```bash
npm install angular-intlayer
```

## Các export

Nhập:

```tsx
import "angular-intlayer";
```

### Thiết lập

| Chức năng         | Mô tả                                                    |
| ----------------- | -------------------------------------------------------- |
| `provideIntlayer` | Hàm để cung cấp Intlayer trong ứng dụng Angular của bạn. |

### Các Hook

| Hook                   | Mô tả                                                                                                                                 | Tài liệu liên quan                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Dựa trên `useDictionary`, nhưng inject một phiên bản được tối ưu hóa của dictionary từ khai báo được sinh ra.                         | -                                                                                                                     |
| `useDictionary`        | Xử lý các đối tượng trông giống như từ điển (key, content). Nó xử lý các bản dịch `t()`, các enum, v.v.                               | -                                                                                                                     |
| `useDictionaryAsync`   | Giống `useDictionary`, nhưng xử lý các từ điển bất đồng bộ.                                                                           | -                                                                                                                     |
| `useDictionaryDynamic` | Giống `useDictionary`, nhưng xử lý các từ điển động.                                                                                  | -                                                                                                                     |
| `useLocale`            | Trả về locale hiện tại và một hàm để đặt (set) nó.                                                                                    | -                                                                                                                     |
| `usePathname`          | Trả về đường dẫn hiện tại dưới dạng `Signal<string>` với phần ngôn ngữ đã bị loại bỏ. Phản hồi với `popstate` thông qua `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Trả về đối tượng Intl cho locale hiện tại (`angular-intlayer/format`).                                                                | -                                                                                                                     |
| `useLoadDynamic`       | Hook để tải các từ điển động.                                                                                                         | -                                                                                                                     |

### HTML và Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Chức năng                           | Mô tả                                                                                                   | Tài liệu liên quan                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Trả về một hàm render node `html()` hoặc `md()` cho `[innerHTML]`. Mọi giá trị khác trả về dạng string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Đăng ký component cho các thẻ tùy chỉnh của node `html()`.                                              | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Đăng ký component cho các thẻ tùy chỉnh của node `md()`.                                                | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/angular-intlayer/useTrustedHTML.md) |

### Thành phần

| Thành phần                                  | Mô tả                                                                             |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Render một node nội dung; các node `html()` và `md()` được render dưới dạng HTML. |
