---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Lấy Sai Locale Từ URL
description: 'Sửa lỗi Next.js đọc sai locale từ URL, như "about" thay vì "en", bằng cấu trúc thư mục [locale] mà Intlayer yêu cầu.'
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Lấy Sai Locale Từ URL

## Mô Tả Vấn Đề

Khi cố gắng truy cập tham số locale từ URL, bạn có thể gặp phải vấn đề giá trị locale bị sai:

```js
const { locale } = await params;
console.log(locale); // trả về "about" thay vì locale mong đợi
```

## Giải Pháp

### 1. Kiểm Tra Cấu Trúc Thư Mục

Đảm bảo đường dẫn app router của Next.js của bạn theo cấu trúc sau:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Kiểm Tra Cấu Hình Middleware

Vấn đề thường xảy ra khi middleware không tồn tại hoặc không được kích hoạt. File middleware nên được đặt tại:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

Ở chế độ mặc định `prefix-no-default`, middleware này viết lại các route không có tiền tố. Ví dụ, nó viết lại nội bộ `/about` thành `/en/about`.

### 3. Mẫu URL Dựa Trên Cấu Hình

#### Cấu Hình Mặc Định (`routing.mode: 'prefix-no-default'`)

- Tiếng Anh: `/about`
- Tiếng Pháp: `/fr/about`
- Tiếng Tây Ban Nha: `/es/about`

#### Với `routing.mode: 'prefix-all'`

- Tiếng Anh: `/en/about`
- Tiếng Pháp: `/fr/about`
- Tiếng Tây Ban Nha: `/es/about`

#### Với `routing.mode: 'no-prefix'`

- Tiếng Anh: `/about`
- Tiếng Pháp: `/about`
- Tiếng Tây Ban Nha: `/about`

Để biết thêm chi tiết về các tùy chọn cấu hình này, hãy xem [Tài liệu Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).
