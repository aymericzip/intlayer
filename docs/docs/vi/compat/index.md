---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adapter tương thích Intlayer cho các thư viện i18n"
description: "Di chuyển giải pháp i18n hiện có của bạn sang Intlayer một cách dễ dàng bằng các bộ điều hợp tương thích."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Bộ Điều Hợp Tương Thích Intlayer

Intlayer cung cấp **adapter tương thích** cho các thư viện i18n phổ biến nhất, để bạn di chuyển một ứng dụng lớn mà không phải viết lại.

Các gói điều hợp này cung cấp **chính xác cùng một API công khai** như các thư viện i18n hiện có của bạn, nhưng ủy thác toàn bộ công việc dịch thuật cho Intlayer tại thời điểm chạy.

## Cách hoạt động

Khi bạn sử dụng một bộ điều hợp tương thích, bạn không cần phải viết lại các lệnh import trong ứng dụng hoặc thay đổi cách bạn sử dụng các hook và component dịch thuật. Thay vào đó, các plugin bundler của Intlayer tự động tạo bí danh cho các import hiện có của bạn sang các gói tương thích Intlayer.

Ví dụ, một nhà phát triển thay thế `import { useTranslation } from 'react-i18next'` bằng `import { useTranslation } from '@intlayer/react-i18next'` (được thực hiện tự động thông qua plugin bundler), và ứng dụng tiếp tục hoạt động với các bản dịch nay được cung cấp từ từ điển Intlayer. Các key cũng được đánh kiểu theo từ điển Intlayer của bạn khi bạn import từ package `@intlayer/*`: TypeScript không đi theo alias của bundler.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Các Bộ Điều Hợp Tương Thích Có Sẵn

Chọn thư viện hiện có của bạn bên dưới để xem cách di chuyển một cách liền mạch:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/lingui.md)

Các hướng dẫn từng bước được liệt kê trong [tổng quan về di chuyển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Các compat adapter của Intlayer có chỉ hoạt động với Vite không?">

Không. `next-intl` và `next-i18next` đi kèm plugin Next.js, `@nuxtjs/i18n` được thay bằng module Nuxt, và `ngx-translate` có plugin esbuild cho Angular CLI bên cạnh plugin Vite. Ở các môi trường khác, bạn có thể đổi import sang package `@intlayer/*` và thêm plugin Intlayer cho bundler của mình, như mô tả trong [hướng dẫn migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md). Với Astro, `astro-intlayer/compat` export một integration cho mỗi adapter.

</Question>

<Question title="Compat adapter khác gì so với migrate hoàn toàn sang Intlayer?">

Compat adapter giữ nguyên các lệnh gọi hiện tại, như `t()` hay `<FormattedMessage>`, và phục vụ chúng từ từ điển Intlayer. Migrate hoàn toàn thì thay các lệnh gọi đó bằng `useIntlayer` và chuyển nội dung vào các tệp `.content.ts` cạnh component. Bạn có thể bắt đầu với adapter và chuyển dần từng component.

</Question>

<Question title="Tôi có cần chuyển đổi các tệp JSON bản dịch để dùng compat adapter không?">

Không. Một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ Intlayer đến các tệp message hiện có và khai báo `format` của chúng: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` hoặc `po`. Intlayer biên dịch chúng thành từ điển lúc build, nên người dịch vẫn làm việc trên cùng các tệp đó.

</Question>

</FAQ>
