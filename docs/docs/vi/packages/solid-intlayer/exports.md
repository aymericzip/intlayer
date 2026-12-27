---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Tài liệu gói solid-intlayer
description: Tích hợp chuyên biệt cho Solid cho Intlayer, cung cấp các providers và hooks cho ứng dụng Solid.
keywords:
  - solid-intlayer
  - solidjs
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - solid-intlayer
  - exports
history:
  - version: 9.8.2
    date: 2026-11-18
    changes: "Bổ sung tài liệu hỗ trợ Solid 1 và Solid 2"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Thêm tiện ích usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Hợp nhất tài liệu cho tất cả các exports"
author: aymericzip
---

# Gói solid-intlayer

Gói `solid-intlayer` cung cấp các công cụ cần thiết để tích hợp Intlayer vào các ứng dụng Solid. Nó bao gồm các providers và hooks để xử lý nội dung đa ngôn ngữ.

Package hỗ trợ Solid 1.9 và Solid 2 từ cùng một package: phiên bản `solid-js` đã cài đặt được phát hiện khi runtime, nên không cần cấu hình.

## Cài đặt

```bash
npm install solid-intlayer
```

## Các exports

### Provider

Import:

```tsx
import "solid-intlayer";
```

| Component          | Mô tả                                                                     | Tài liệu liên quan                                                                                                            |
| ------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Provider chính bao bọc ứng dụng của bạn và cung cấp context của Intlayer. | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/IntlayerProvider.md) |

### Hooks

Nhập:

```tsx
import "solid-intlayer";
```

| Hook                   | Mô tả                                                                                                                    | Tài liệu liên quan                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Dựa trên `useDictionary`, nhưng injects một phiên bản tối ưu hóa của dictionary từ khai báo được sinh.                   | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md)     |
| `useDictionary`        | Xử lý các đối tượng có cấu trúc giống từ điển (key, content). Nó xử lý các bản dịch `t()`, enumerations, v.v.            | -                                                                                                                       |
| `useDictionaryAsync`   | Tương tự `useDictionary`, nhưng xử lý các từ điển bất đồng bộ.                                                           | -                                                                                                                       |
| `useDictionaryDynamic` | Tương tự `useDictionary`, nhưng xử lý các từ điển động.                                                                  | -                                                                                                                       |
| `useLocale`            | Trả về locale hiện tại và một hàm để thiết lập nó.                                                                       | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md)         |
| `usePathname`          | Trả về pathname hiện tại dưới dạng `Accessor<string>` với phần locale đã bị loại bỏ. Reactive (phản ứng) với `popstate`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/usePathname.md)     |
| `useRewriteURL`        | Hook phía client để quản lý việc viết lại URL. Tự động cập nhật URL nếu tồn tại quy tắc viết lại được bản địa hóa.       | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useRewriteURL.md) |
| `useIntl`              | Trả về đối tượng Intl cho locale hiện tại (`solid-intlayer/format`).                                                     | -                                                                                                                       |
| `useLoadDynamic`       | Hook để tải từ điển động.                                                                                                | -                                                                                                                       |
| `t`                    | Chọn nội dung dựa trên locale hiện tại.                                                                                  | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)                  |

### Thành phần

Nhập:

```tsx
import "solid-intlayer/markdown";
```

| Thành phần         | Mô tả                                  |
| ------------------ | -------------------------------------- |
| `MarkdownProvider` | Provider cho ngữ cảnh render Markdown. |
