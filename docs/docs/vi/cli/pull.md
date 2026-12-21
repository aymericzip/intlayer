---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: "intlayer pull: kéo từ điển từ Studio"
description: "Tải về dự án các từ điển đã sửa trong trình chỉnh sửa trực quan hoặc Intlayer Studio, đưa thay đổi từ xa vào mã nguồn."
keywords:
  - Kéo
  - Từ điển
  - CLI
  - Intlayer
  - Trình chỉnh sửa
  - Studio
slugs:
  - doc
  - concept
  - cli
  - pull
author: aymericzip
---

# Kéo Từ Điển Từ Xa

```bash packageManager="npm"
npx intlayer pull
```

```bash packageManager="yarn"
yarn intlayer pull
```

```bash packageManager="pnpm"
pnpm intlayer pull
```

```bash packageManager="bun"
bun x intlayer pull
```

Nếu đã cài đặt [trình chỉnh sửa intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), bạn cũng có thể kéo từ điển từ trình chỉnh sửa. Bằng cách này, bạn có thể ghi đè nội dung của các từ điển để phục vụ nhu cầu ứng dụng của bạn.

- [trình chỉnh sửa intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

## Bí danh:

- `npx intlayer dictionaries pull`
- `npx intlayer dictionary pull`
- `npx intlayer dic pull`

## Tham số:

**Tùy chọn từ điển:**

- **`-d, --dictionaries`**: Id của các từ điển cần kéo. Nếu không chỉ định, tất cả các từ điển sẽ được kéo.

  > Ví dụ: `npx intlayer dictionary pull -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: Id của các từ điển cần kéo (bí danh của --dictionaries).

  > Ví dụ: `npx intlayer dictionary pull --dictionary my-dictionary-id my-other-dictionary-id`

**Tùy chọn cấu hình:**

- **`--base-dir`**: Chỉ định thư mục gốc cho dự án. Để lấy cấu hình intlayer, lệnh sẽ tìm file `intlayer.config.{ts,js,json,cjs,mjs}` trong thư mục gốc.

  > Ví dụ: `npx intlayer dictionary push --env-file .env.production.local`

- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.

  > Ví dụ: `npx intlayer build --no-cache`

- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

  > Ví dụ: `npx intlayer pull --ci`

**Tùy chọn biến môi trường:**

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file`**: Cung cấp file môi trường tùy chỉnh để tải các biến.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án. Để lấy cấu hình intlayer, lệnh sẽ tìm file `intlayer.config.{ts,js,json,cjs,mjs}` trong thư mục gốc.

  > Ví dụ: `npx intlayer dictionary push --env-file .env.production.local`

  > Ví dụ: `npx intlayer dictionary push --env production`

**Tùy chọn đầu ra:**

- **`--new-dictionaries-path`** : Đường dẫn đến thư mục nơi các từ điển mới sẽ được lưu. Nếu không được chỉ định, các từ điển mới sẽ được lưu trong thư mục `./intlayer-dictionaries` của dự án. Nếu trường `filePath` được chỉ định trong nội dung từ điển của bạn, các từ điển sẽ không xem xét tham số này và sẽ được lưu trong thư mục `filePath` đã chỉ định.

**Tùy chọn ghi log:**

- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)

## Ví dụ:

```bash packageManager="npm"
npx intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="yarn"
yarn intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="pnpm"
pnpm intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="bun"
bun x intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```
