---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Di Chuyển Từ Svelte I18n Sang Intlayer"
description: "Tìm hiểu cách di chuyển ứng dụng Svelte của bạn từ svelte-i18n sang Intlayer bằng bộ điều hợp tương thích."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Đổi tên plugin thành `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Di Chuyển Từ Svelte I18n Sang Intlayer

Việc di chuyển ứng dụng Svelte của bạn từ `svelte-i18n` sang Intlayer chỉ mất một khoảnh khắc bằng cách sử dụng bộ điều hợp tương thích.

## Phải làm gì

Chạy lệnh init trong dự án của bạn:

```bash
npx intlayer init --interactive
```

Lệnh này sinh ra `intlayer.config.ts`. Sau đó thêm `svelteI18n()` từ `@intlayer/svelte-i18n/plugin` vào các plugin SvelteKit / Vite: nó đặt bí danh `svelte-i18n` sang `@intlayer/svelte-i18n`. Trong quy tắc nội dung, đặt `format: "icu"`: hiện `init` ghi `i18next`, khiến `{name}` được in ra dưới dạng văn bản thuần.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Với Astro, hãy dùng integration từ `astro-intlayer/compat`. Nó thay thế `intlayer()` và plugin Vite, còn các import `svelte-i18n` của bạn giữ nguyên:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Những gì diễn ra bên dưới

svelte-i18n được xây dựng trên các store (`$_`, `$t`, `$format`, v.v.) và ICU MessageFormat.

Bên dưới:

- **Store:** `@intlayer/svelte-i18n` cài đặt lại chúng. `$_` là store dẫn xuất từ locale hiện tại, trả về một resolver của Intlayer.
- **Key:** Trong một key phẳng như `$_('home.title')`, đoạn đầu tiên là tên từ điển Intlayer.
- **Cú pháp ICU:** Resolver ICU dùng chung phân tích cú pháp này, giống `intl-messageformat`.
- **Formatter:** `$date`, `$time` và `$number` dùng các instance `Intl.DateTimeFormat` / `Intl.NumberFormat` được cache và tuân theo các định dạng có tên của bạn.
- **Phân tích Babel/SWC:** Trình phân tích của Intlayer đọc các lời gọi store (`$_`) trong tệp `.svelte` tại thời điểm build để biết bạn dùng từ điển và trường nào.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

Để thiết lập từng bước, hãy đọc [hướng dẫn di chuyển từ svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_svelte-i18n_to_intlayer.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể giữ các tệp JSON của svelte-i18n khi dùng Intlayer không?">

Có. Khai báo một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "icu"`, vì svelte-i18n dùng ICU MessageFormat. Intlayer đọc các tệp lúc build. Khi mỗi namespace là một tệp, `$_('home.title')` đọc `title` từ `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`, `register` và `waitLocale` có còn hoạt động với Intlayer không?">

Có, cho các message bạn giữ ngoài Intlayer, như catalog được fetch lúc runtime. `addMessages()` biên dịch cú pháp ICU của chúng, `register()` tải bất đồng bộ và `waitLocale()` resolve khi các loader hoàn tất. Từ điển Intlayer không cần lệnh nào trong số này, và `$isLoading` luôn là `false`.

</Question>

<Question title="`$_` hiển thị gì khi thiếu bản dịch?">

Nó theo thứ tự của svelte-i18n: locale được yêu cầu, rồi `fallbackLocale` truyền vào `init()`, rồi callback `handleMissingMessage` của bạn, rồi giá trị `default` của lệnh gọi, và cuối cùng là chính id. Thấy `home.title` trên màn hình thường nghĩa là không có từ điển `home` nào có trường `title`.

</Question>

</FAQ>
