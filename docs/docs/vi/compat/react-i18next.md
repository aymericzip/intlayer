---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: bộ chuyển đổi tương thích cho react-i18next"
description: "Giữ nguyên mã react-i18next và phục vụ bằng Intlayer: cài @intlayer/react-i18next, đặt alias cho các import và xem bộ chuyển đổi thay đổi gì bên dưới."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# @intlayer/react-i18next: bộ chuyển đổi tương thích cho react-i18next

Để có hướng dẫn từng bước đầy đủ và chi tiết, vui lòng xem [Hướng Dẫn Di Chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md) đầy đủ của chúng tôi.

- [Hướng Dẫn Di Chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md)

Việc sử dụng bộ điều hợp tương thích của Intlayer cho phép bạn di chuyển từ `react-i18next` mà không cần bất kỳ thay đổi nào đối với các import trong source code của bạn.

## Phải làm gì

Để khởi tạo dự án, hãy chạy:

```bash
npx intlayer init --interactive
```

Trong quá trình khởi tạo, Intlayer sẽ cài đặt `@intlayer/react-i18next` và tạo `intlayer.config.ts`. Trong bundler của bạn (như Vite), hãy áp dụng plugin Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Với Astro, hãy dùng integration từ `astro-intlayer/compat`. Nó thay thế `intlayer()` và plugin Vite, còn các import `react-i18next` của bạn giữ nguyên:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Những gì diễn ra bên dưới

`reactI18next()` bao bọc plugin `vite-intlayer` cốt lõi và chèn các bí danh resolve cho `react-i18next` và `i18next`, chuyển hướng chúng sang `@intlayer/react-i18next` và `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Được viết lại trên các hook gốc của Intlayer, có tự động hoàn thành TypeScript cho các key từ điển. Hỗ trợ namespace (ví dụ: `t('namespace:key')`) và `fallbackNS` đặt trên instance i18next đã đăng ký với `initReactI18next`. Các key thuộc namespace khai báo trong `CustomTypeOptions['fallbackNS']` của i18next cũng vượt qua kiểm tra kiểu. Giá trị nội suy không bị escape HTML, vì React đã escape văn bản được render.
- **Số nhiều & Ngữ cảnh:** Xử lý số nhiều dựa trên hậu tố của i18next (`key_one`, `key_other`) bằng cách sử dụng `Intl.PluralRules` gốc và các hậu tố ngữ cảnh (`key_male`).
- **Component `<Trans>`:** Được triển khai lại để hỗ trợ prop `components`, dạng đối tượng và mảng, và các thẻ đánh số `<1>...</1>` ánh xạ trực tiếp đến các React node của bạn, kể cả thẻ lồng nhau (`<1>a <1>b</1></1>`). Khi không có `defaults`, children đóng vai trò thông điệp mặc định, và là key khi không có `i18nKey`. Giá trị truyền trong `values` được render dưới dạng văn bản: markup trong giá trị không bao giờ trở thành element, giống react-i18next.
- **Instance `i18n`:** Giải quyết các key trực tiếp từ Intlayer mà không cần tải các file JSON lớn, nên bundle nhỏ hơn đáng kể. Ngôn ngữ của instance đăng ký với `initReactI18next` hoặc truyền vào `I18nextProvider` điều khiển các component: `init({ lng })` và `i18n.changeLanguage()` chuyển locale, và locale của provider Intlayer (routing, storage) được giữ đồng bộ với nó.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ `initReactI18next` và `I18nextProvider` khi dùng Intlayer không?">

Có. Ngôn ngữ của instance đăng ký với `initReactI18next`, hoặc truyền vào `I18nextProvider`, điều khiển các component, và `i18n.changeLanguage()` chuyển locale. Provider của Intlayer được giữ đồng bộ với nó. Hãy bỏ tùy chọn `resources` và các import JSON đi kèm: adapter bỏ qua chúng và đọc từ điển đã biên dịch.

</Question>

<Question title="Tại sao giá trị dịch không được escape HTML với `useTranslation`?">

`useTranslation` và `<Trans>` không escape các giá trị nội suy vì React đã escape văn bản nó render, nên escape hai lần sẽ hiện các entity như `&amp;` trên màn hình. Giá trị truyền vào `<Trans>` qua `values` cũng được render dưới dạng văn bản, nên markup trong giá trị do người dùng cung cấp không bao giờ trở thành element.

</Question>

<Question title="Tôi có cần tự cấu hình alias Vite cho `react-i18next` và `i18next` không?">

Không. `reactI18next()` từ `@intlayer/react-i18next/plugin` thêm cả hai alias và chạy build của Intlayer, nên các import giữ nguyên. TypeScript không đi theo alias của bundler: hãy import từ `@intlayer/react-i18next` ở những nơi bạn muốn khóa được kiểm tra theo từ điển.

</Question>

</FAQ>
