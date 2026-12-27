---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: bộ chuyển đổi tương thích cho i18next"
description: "Giữ nguyên mã i18next và phục vụ bằng Intlayer: cài @intlayer/i18next, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Thêm phần cấu hình cho Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/i18next: bộ chuyển đổi tương thích cho i18next

Để có hướng dẫn từng bước chi tiết, vui lòng xem [Hướng Dẫn Di Chuyển i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) đầy đủ của chúng tôi.

- [Hướng Dẫn Di Chuyển i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` tái hiện hành vi runtime cốt lõi của `i18next`: các ứng dụng Vanilla và module nội bộ của bạn giữ nguyên cú pháp.

## Phải làm gì

Để bắt đầu, hãy khởi tạo Intlayer trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Nếu bạn đang sử dụng Vite, hãy bao gồm plugin Intlayer để định tuyến các import sang `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` đã thêm plugin Vite của Intlayer và phát hiện `@intlayer/i18next` khi đã cài đặt: đừng thêm `i18nextVitePlugin()`. Alias giữ nguyên các import `i18next` trong mã của bạn:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Những gì diễn ra bên dưới

`i18nextVitePlugin` tạo bí danh cho các import `i18next` sang `@intlayer/i18next`, tránh việc bundle bị phình to do bao gồm các file JSON.

- **Cấu hình instance:** `createInstance` phân tích chính xác và áp dụng các namespace fallback trong khi tận dụng pipeline biên dịch của Intlayer để truy xuất từ điển.
- **Nội suy:** Hỗ trợ gốc cho các thay thế `{{name}}` và lồng `$t(key)` theo đệ quy.
- **Ngữ cảnh & Số nhiều:** Xác định và giải quyết các định dạng hậu tố như `key_male` và `key_one`/`key_other` đánh giá dựa trên `Intl.PluralRules` tiêu chuẩn.
- **Trả về đối tượng:** Chế độ `returnObjects: true` an toàn trích xuất cây từ các từ điển Intlayer.
- **Kiểu dữ liệu:** các key và kiểu trả về của `getFixedT` đến từ từ điển Intlayer của bạn. Các key thuộc namespace khai báo trong `CustomTypeOptions['fallbackNS']` của i18next cũng vượt qua kiểm tra kiểu.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tại sao `t()` trả về khóa sau khi chuyển sang `@intlayer/i18next`?">

Adapter không tìm thấy mục khớp trong các từ điển đã biên dịch. Mỗi namespace i18next là một khóa từ điển, nên hãy kiểm tra rằng có từ điển tên đó và chứa khóa cần tìm. Với namespace mặc định `translation`, adapter dùng từ điển `index` làm dự phòng, được tạo từ một tệp duy nhất cho mỗi locale. Tùy chọn `resources` bị bỏ qua, nên message truyền vào `init()` không bao giờ được đọc.

</Question>

<Question title="Plugin backend và language detector của i18next có hoạt động với Intlayer không?">

Adapter không dùng chúng để tải hay phát hiện bất cứ thứ gì. Message đến từ các từ điển được biên dịch lúc build, nên `i18next-http-backend` không có gì để fetch và bạn có thể gỡ nó. `detect()` của language detector không bao giờ được gọi: hãy đặt ngôn ngữ bằng tùy chọn `lng` hoặc `i18next.changeLanguage()`. Các plugin logger đăng ký bằng `use()` vẫn áp dụng.

</Question>

<Question title="Tôi có thể giữ các tệp JSON bản dịch i18next khi dùng Intlayer không?">

Có. Trỏ một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) vào chúng với `format: "i18next"` để placeholder `{{name}}` được parse. Intlayer đọc các tệp lúc build và theo dõi chúng khi phát triển.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
