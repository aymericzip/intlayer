---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: lấy và đẩy cấu hình"
description: "Dùng CLI Intlayer để in cấu hình đã giải quyết và đẩy lên Intlayer CMS, giúp bảng điều khiển và dự án luôn đồng bộ."
keywords:
  - Cấu hình
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Thêm lệnh `configuration migrate`"
author: aymericzip
---

# Quản lý Cấu hình

## Lấy Cấu hình

Lệnh `configuration get` lấy cấu hình hiện tại cho Intlayer, đặc biệt là các thiết lập locale. Điều này hữu ích để kiểm tra cấu hình của bạn.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Bí danh:

- `npx intlayer config get`
- `npx intlayer conf get`

## Tham số:

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file`**: Cung cấp file môi trường tùy chỉnh để tải biến từ đó.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)
- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.
- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

## Đẩy Cấu hình

Lệnh `configuration push` tải cấu hình của bạn lên Intlayer CMS và trình chỉnh sửa. Bước này cần thiết để cho phép sử dụng từ điển từ xa trong Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Bí danh:

- `npx intlayer config push`
- `npx intlayer conf push`

## Tham số:

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file`**: Cung cấp file môi trường tùy chỉnh để tải biến từ đó.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)
- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.
- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

Bằng cách đẩy cấu hình, dự án của bạn được tích hợp hoàn toàn với Intlayer CMS, cho phép quản lý từ điển liền mạch giữa các nhóm.

## Migrate Cấu hình

Lệnh `configuration migrate` di chuyển các key v9 trong file cấu hình của bạn đến vị trí của chúng trong v10: `editor` sang `auth`, `cms` và `liveSync`. Lệnh sửa file tại chỗ và giữ nguyên từng giá trị như đã viết, kể cả các tham chiếu `process.env`. `npx intlayer upgrade` sẽ chạy lệnh này cho bạn.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Bí danh:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Tham số:

- **`--file`**: File cấu hình cần migrate, tương đối với thư mục gốc, ví dụ một preset (mặc định: `intlayer.config.*`).
- **`--dry-run`**: Liệt kê các key sẽ được di chuyển mà không ghi file.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
