---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/vue-i18n: bộ chuyển đổi tương thích cho vue-i18n"
description: "Giữ nguyên mã vue-i18n và phục vụ bằng Intlayer: cài @intlayer/vue-i18n, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/vue-i18n: bộ chuyển đổi tương thích cho vue-i18n

Nếu ứng dụng của bạn dùng `vue-i18n`, adapter tương thích mô phỏng API của nó, nên bạn có thể chuyển sang Intlayer mà không viết lại component hay hook dịch.

## Phải làm gì

Để bắt đầu, chỉ cần chạy lệnh khởi tạo trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Lệnh này tạo `intlayer.config.ts`. Sau đó thêm plugin Intlayer vào cấu hình Vite để chuyển hướng các import `vue-i18n`, và giữ `createI18n()` cùng `app.use(i18n)`: chúng đăng ký `$t`, `<i18n-t>` và `v-t`.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Những gì diễn ra bên dưới

`vueI18nVitePlugin` chèn một bí danh module vào bundler của bạn. Bất kỳ import nào của `vue-i18n` trong codebase của bạn sẽ được chuyển hướng trong suốt sang `@intlayer/vue-i18n`.

**Bên dưới, bộ điều hợp xử lý cú pháp `vue-i18n` phức tạp một cách gốc:**

- **Nội suy & Số nhiều:** Giải quyết các nội suy `{name}` và danh sách `{0}`. Số nhiều kiểu pipe (`"car | cars"`) được chuyển đổi thành các node enumeration/plural của Intlayer dựa trên ngữ nghĩa vị trí.
- **Định dạng:** Các hàm như `d()` và `n()` bao bọc `Intl` bên dưới, tuân thủ `datetimeFormats` và `numberFormats` được xác định trong các tùy chọn của bạn.
- **Trạng thái toàn cục & cục bộ:** `global.locale` được ánh xạ tới một `WritableComputedRef` được hỗ trợ bởi client Intlayer, vì vậy reactivity hoạt động chính xác như mong đợi (ví dụ: `locale.value = 'fr'`).
- **Directive:** Directive `v-t` được đăng ký và hoạt động bình thường.

Ứng dụng render như trước, với nội dung từ từ điển Intlayer, bundle được tối ưu tốt hơn và tích hợp Studio. Key được kiểm tra kiểu khi bạn import `useI18n` từ `@intlayer/vue-i18n` và truyền `namespace`.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
