---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: đồng bộ nội dung Studio khi chạy"
description: "Dùng Live Content của Intlayer để áp dụng thay đổi từ Studio vào ứng dụng đang chạy mà không cần build lại hay deploy lại."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Lệnh Live Content

Live Content áp dụng các thay đổi nội dung từ Studio vào ứng dụng khi đang chạy, không cần build lại hay triển khai lại. Bản cập nhật được truyền đến máy chủ Live Content, máy chủ này làm mới các từ điển mà ứng dụng đọc. Xem [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` chạy phía trước ứng dụng (`npx intlayer live 3000:4143 --with 'next start'`) hoặc trên cổng riêng (`npx intlayer live --with 'next start'`). Xem [sơ đồ của cả hai cách thiết lập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) và [cách kiểm tra hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

## Tham số:

- **`[ports]`**: Cổng công khai và cổng của ứng dụng, ví dụ `3000:4143`. `intlayer live` phục vụ ứng dụng và các route live trên cổng đầu tiên. Xem [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

- **`--with`**: Lệnh khởi động ứng dụng. `intlayer live` dừng khi ứng dụng dừng, với cùng mã thoát.

  > Ví dụ: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Tệp lưu nội dung Studio giữa hai lần chạy. Tệp được phục vụ lúc khởi động khi không kết nối được Studio, và bị bỏ qua nếu cũ hơn bản build.

  > Ví dụ: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Tùy chọn cấu hình:**

- **`--base-dir`**: Chỉ định thư mục gốc cho dự án. Để lấy cấu hình intlayer, lệnh sẽ tìm file `intlayer.config.{ts,js,json,cjs,mjs}` trong thư mục gốc.

- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.

  > Ví dụ: `npx intlayer live --no-cache`

- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

  > Ví dụ: `npx intlayer live --ci`

**Tùy chọn ghi log:**

- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)
