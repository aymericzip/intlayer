---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: lệnh của trình chỉnh sửa trực quan"
description: "Khởi động và cấu hình trình chỉnh sửa trực quan Intlayer từ CLI để sửa nội dung ngay trong ứng dụng đang chạy."
keywords:
  - Editor
  - Visual Editor
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# Lệnh Editor

Lệnh `editor` bao bọc các lệnh `intlayer-editor`.

> Lệnh này chạy gói `intlayer-editor` đã cài đặt. Nếu chưa có, CLI sẽ chạy phiên bản tương ứng của nó bằng `bun x` hoặc `npx`. (Xem [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md))

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
