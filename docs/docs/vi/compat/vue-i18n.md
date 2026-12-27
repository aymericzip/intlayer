---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `vueI18n()`"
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

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Với Astro, hãy dùng integration từ `astro-intlayer/compat`. Nó thay thế `intlayer()` và plugin Vite, còn các import `vue-i18n` của bạn giữ nguyên:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Những gì diễn ra bên dưới

`vueI18n()` chèn một bí danh module vào bundler của bạn. Bất kỳ import nào của `vue-i18n` trong codebase của bạn sẽ được chuyển hướng trong suốt sang `@intlayer/vue-i18n`.

**Bên dưới, bộ điều hợp xử lý cú pháp `vue-i18n` phức tạp một cách gốc:**

- **Nội suy & Số nhiều:** Giải quyết các nội suy `{name}` và danh sách `{0}`. Số nhiều kiểu pipe (`"car | cars"`) được chuyển đổi thành các node enumeration/plural của Intlayer dựa trên ngữ nghĩa vị trí.
- **Định dạng:** Các hàm như `d()` và `n()` bao bọc `Intl` bên dưới, tuân thủ `datetimeFormats` và `numberFormats` được xác định trong các tùy chọn của bạn.
- **Trạng thái toàn cục & cục bộ:** `global.locale` được ánh xạ tới một `WritableComputedRef` được hỗ trợ bởi client Intlayer, vì vậy reactivity hoạt động chính xác như mong đợi (ví dụ: `locale.value = 'fr'`).
- **Directive:** Directive `v-t` được đăng ký và hoạt động bình thường.

Ứng dụng render như trước, với nội dung từ từ điển Intlayer, bundle được tối ưu tốt hơn và tích hợp Studio. Key được kiểm tra kiểu khi bạn import `useI18n` từ `@intlayer/vue-i18n` và truyền `namespace`.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ các tệp JSON locale của vue-i18n khi dùng Intlayer không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "vue-i18n"`, định dạng này parse placeholder `{name}` và số nhiều dạng pipe. Intlayer đọc các tệp lúc build và theo dõi chúng khi phát triển.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Tùy chọn `messages` của `createI18n()` sẽ ra sao?">

Adapter vẫn đọc nó làm dự phòng khi tra cứu, nên ứng dụng mới migrate một phần vẫn render được. Các import JSON đó vẫn nằm trong bundle, nên hãy bỏ chúng khi từ điển đã bao phủ cùng các khóa. Các setter lúc runtime như `setLocaleMessage()` và `mergeLocaleMessage()` chỉ ghi cảnh báo, vì từ điển được biên dịch lúc build.

</Question>

<Question title="Legacy API (`$t`, `this.$i18n`) có hoạt động với `@intlayer/vue-i18n` không?">

Có. `app.use(i18n)` đăng ký `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` và `$i18n` trên app, cùng các component `<i18n-t>`, `<i18n-n>`, `<i18n-d>` và directive `v-t`. Gán `this.$i18n.locale` sẽ đổi locale qua client Intlayer, nên cả hai API dùng chung một ngôn ngữ đang hoạt động.

</Question>

</FAQ>
