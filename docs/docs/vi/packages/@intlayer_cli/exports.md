---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Tài liệu gói @intlayer/cli"
description: Công cụ CLI cho Intlayer, cung cấp các lệnh để xây dựng và kiểm toán từ điển.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "Đã xóa `intlayer-cli`, CLI được cung cấp trong `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# Gói @intlayer/cli

Gói `@intlayer/cli` cung cấp một tập các lệnh để quản lý từ điển và cấu hình của Intlayer.

## Cài đặt

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Nếu gói `intlayer` đã được cài đặt, CLI sẽ tự động được cài đặt. Bạn có thể bỏ qua bước này.

## Các export

### Lệnh CLI (Functions)

Gói này xuất các hàm vận hành các lệnh CLI, cho phép bạn kích hoạt các thao tác Intlayer một cách lập trình.

Import:

```tsx
import { build } from "@intlayer/cli";
```

| Hàm                       | Mô tả                                            |
| ------------------------- | ------------------------------------------------ |
| `build`                   | Xây dựng các từ điển Intlayer.                   |
| `liveSync`                | Đồng bộ hóa từ điển theo thời gian thực.         |
| `pull`                    | Kéo từ điển từ một nguồn từ xa.                  |
| `push`                    | Đẩy từ điển tới một nguồn từ xa.                 |
| `testMissingTranslations` | Chạy kiểm thử trên các từ điển.                  |
| `fill`                    | Điền các bản dịch còn thiếu vào từ điển bằng AI. |
| `reviewDoc`               | Xem xét tài liệu để phục vụ quốc tế hóa.         |
| `translateDoc`            | Dịch tài liệu bằng AI.                           |
