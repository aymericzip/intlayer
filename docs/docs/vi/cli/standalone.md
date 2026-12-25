---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: Intlayer cho mọi trang"
description: "Tạo một bundle JavaScript duy nhất gồm Intlayer và các gói cần thiết, dùng cho trang không có trình quản lý gói hay bundler."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Thêm cờ `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Khởi tạo tài liệu lệnh standalone"
author: aymericzip
---

# Bản Đóng Gói Độc Lập (Standalone Bundle)

Lệnh `standalone` đóng gói Intlayer và các gói bạn chọn thành một tệp JavaScript, dành cho trang không có trình quản lý gói hay bundler (HTML/JS thuần).

Lệnh dùng [esbuild](https://esbuild.github.io/) để kết hợp các gói này cùng phụ thuộc của chúng.

## Cách sử dụng

```bash packageManager="npm"
npx intlayer standalone --packages [các gói...] [tùy chọn]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [các gói...] [tùy chọn]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [các gói...] [tùy chọn]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [các gói...] [tùy chọn]
```

## Tùy chọn

- `-o, --outfile [outfile]` - Tùy chọn. Tên của tệp đầu ra. Mặc định: `intlayer-bundle.js`.
- `--packages [các gói...]` - Tùy chọn. Các gói cần đưa vào (`intlayer`, `vanilla-intlayer`). Mặc định là tất cả gói Intlayer.
- `--version [version]` - Tùy chọn. Phiên bản của các gói cần đóng gói. Nếu không được chỉ định, phiên bản Intlayer CLI sẽ được sử dụng theo mặc định.
- `--minify` - Tùy chọn. Có nén (minify) đầu ra hay không. Mặc định: `true`.
- `--platform [platform]` - Tùy chọn. Nền tảng mục tiêu cho bản đóng gói (ví dụ: `browser`, `node`). Mặc định: `browser`.
- `--format [format]` - Tùy chọn. Định dạng đầu ra cho bản đóng gói (ví dụ: `esm`, `cjs`, `iife`). Mặc định: `esm`.

## Tùy chọn chung

- `--env-file [envFile]` - Tệp môi trường.
- `-e, --env [env]` - Môi trường.
- `--base-dir [baseDir]` - Thư mục gốc.
- `--no-cache` - Tắt bộ nhớ đệm.
- `--ci` - Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.
- `--verbose` - Đầu ra chi tiết.

## Ví dụ:

### Tạo bản đóng gói cho Vanilla JS:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

Lệnh này tạo `intlayer.js` chứa `intlayer` và `vanilla-intlayer`, đã rút gọn, định dạng ESM, sẵn sàng cho thẻ `<script>`.

### Đóng gói phiên bản cụ thể:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Đóng gói ở định dạng khác:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## Cách thức hoạt động:

1. **Tạo môi trường tạm thời** - Thiết lập một thư mục tạm thời để quản lý các phần phụ thuộc.
2. **Cài đặt các gói** - Sử dụng `npm` hoặc `bun` (nếu có) để cài đặt các gói được yêu cầu và các phần phụ thuộc của chúng.
3. **Tạo điểm bắt đầu (entry point)** - Tạo một tệp điểm bắt đầu tạm thời xuất tất cả các gói được yêu cầu và cung cấp chúng dưới dạng các biến toàn cục khi chạy trong trình duyệt.
4. **Đóng gói bằng esbuild** - Sử dụng esbuild để kết hợp mọi thứ vào một tệp, áp dụng tính năng nén và định dạng theo yêu cầu.
5. **Tạo tệp** - Ghi bản đóng gói kết quả vào đường dẫn đầu ra được chỉ định.

## Các Biến Toàn Cục

Trong trình duyệt, mỗi gói được đưa lên `window` với tên suy ra từ tên gói (`intlayer` thành `Intlayer`, `vanilla-intlayer` thành `VanillaIntlayer`).

```javascript
// Truy cập Intlayer từ bản đóng gói
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
