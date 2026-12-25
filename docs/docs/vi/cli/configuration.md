---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: lấy và đẩy cấu hình"
description: "Dùng CLI Intlayer để in cấu hình đã giải quyết và đẩy lên Intlayer Studio, giúp bảng điều khiển và dự án luôn đồng bộ."
keywords:
  - Cấu hình
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Tài liệu hóa `system.dir`, thay thế các thư mục của `system`. Chuyển `codeDir` và `excludedPath` thành `code` và `exclude` của content rules trong `configuration migrate`. Chuyển `content`, `compiler`, `dictionary.fill` và các plugin sync thành content rules trong `configuration migrate`, và thêm `configuration explain`. Thêm lệnh `configuration migrate`"
author: aymericzip
---

# Quản lý Cấu hình

## Lấy Cấu hình

Lệnh `configuration get` in ra cấu hình Intlayer đã giải quyết của bạn, bao gồm các thiết lập locale. Dùng lệnh này để kiểm tra cấu hình.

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

Lệnh `configuration push` tải cấu hình của bạn lên Intlayer Studio và trình chỉnh sửa, cùng với feature flags và các bảng cơ sở dữ liệu, nếu có. Lệnh này cần thiết để sử dụng từ điển từ xa trong Intlayer Visual Editor.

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

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`). Với `--env staging`, cấu hình chỉ được lưu trên [môi trường](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. Mặc định, chính dự án được cập nhật.
- **`--env-file`**: Cung cấp file môi trường tùy chỉnh để tải biến từ đó.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)
- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.
- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Báo cáo các thay đổi của bảng cơ sở dữ liệu mà không áp dụng. Cấu hình và feature flags không được đẩy lên.
- **`--force`**: Áp dụng các thay đổi bảng không tương thích. Các bản ghi không đạt schema mới bị đánh dấu là không hợp lệ.

Sau khi đẩy, dự án của bạn được kết nối với Intlayer Studio và các nhóm có thể quản lý từ điển của dự án.

## Migrate Cấu hình

Lệnh `configuration migrate` chuyển các key v9 trong file cấu hình sang vị trí của chúng ở v10. Lệnh chỉnh sửa file tại chỗ và giữ nguyên mỗi giá trị như đã viết, bao gồm các tham chiếu `process.env` và comment. Lệnh đọc các file TypeScript, JavaScript và JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), và cũng migrate các file của các workspace bên trong dự án.

Khi nâng cấp từ v9, hãy chạy `npx intlayer@latest upgrade` thay thế: lệnh này nâng cấp các package rồi chạy migration này.

- Lệnh migrate đổi tên `cms` thành `studio` và `liveSync` thành `liveContent`. Nếu cả hai section cùng tồn tại, lệnh giữ nguyên chúng để bạn tự gộp.
- `build.outputFormat` chuyển sang `system`. `codeDir` và `excludedPath`, trong `content`, `build` hoặc `system`, trở thành `code` và `exclude` của content rules: chỉ các thư mục code nằm ngoài dự án trở thành rule, các thư mục khác bị bỏ vì dự án luôn được đọc.
- Các thư mục của `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) trở thành `system.dir` khi chúng có chung thư mục cha, và bị xóa khi giữ giá trị mặc định.
- Các key `editor` chuyển sang `auth`, `studio` và `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` và `dictionary.fill` trở thành [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md). `watch` và `formatCommand` chuyển sang `build`.
- Các plugin `syncJSON`, `syncPO`, `loadJSON` và `loadPO` trở thành content rules, import của chúng bị xóa, và các package cần gỡ cài đặt được liệt kê. `format: 'icu'` trở thành `next-intl`, `react-intl` hoặc `lingui` khi chỉ một trong số đó được cài.
- Những gì không thể chuyển đổi, như một `contentDir` được tính toán lúc runtime, được giữ nguyên và báo cáo kèm lý do.

Cấu hình không có `content` sẽ không được thêm: tất cả file `.content.*` được đọc theo mặc định. Chạy lại lệnh không thay đổi gì.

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

- **`--file`**: File cấu hình cần migrate, tương đối với thư mục gốc, ví dụ một preset (mặc định: file cấu hình của dự án và các workspace của nó).
- **`--dry-run`**: Liệt kê các thay đổi mà không ghi file.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.

## Giải thích một file

Lệnh `configuration explain` hiển thị [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) nào áp dụng cho một component hoặc file nội dung, các rule nào bị loại và vì sao, và nội dung của nó đi đâu. Các rule được chọn theo độ chính xác, không theo thứ tự: dùng lệnh này khi hai rule chồng lấn.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Với file thông điệp, lệnh in ra rule của nó, cú pháp thông điệp, và mỗi key cấp cao nhất có phải là một dictionary hay không.

## Tham số:

- **`<file>`**: Một component hoặc file nội dung, tương đối với thư mục gốc.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
