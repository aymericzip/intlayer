---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Tài liệu gói remix-intlayer
description: Tài liệu về các exports của gói remix-intlayer, cung cấp quốc tế hóa (i18n) cho các ứng dụng Remix 3.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - quốc tế hóa
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Thêm `setVariant`, `serializeLocaleCookies`, các subpath `remix-intlayer/flags` và `remix-intlayer/analytics`, đồng thời mô tả giá trị trả về của `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Thêm các subpath `remix-intlayer/navigation` và `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Khởi tạo tài liệu exports cho remix-intlayer"
author: aymericzip
---

# Gói remix-intlayer

Gói `remix-intlayer` cung cấp các công cụ cần thiết để tích hợp Intlayer vào các ứng dụng Remix 3. Gói bao gồm middleware để phát hiện locale của yêu cầu, quyền truy cập vào context của yêu cầu, và các hook để lấy từ điển và quản lý locale.

## Cài đặt

```bash
npm install remix-intlayer
```

## Các Exports của gói

### Middleware

Nhập:

```tsx
import { intlayer } from "remix-intlayer";
```

| Export     | Loại           | Mô tả                                                                                                       | Tài liệu liên quan                                                                                                                 |
| ---------- | -------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Hàm Middleware | Middleware cho Remix 3 giúp phát hiện locale của yêu cầu, quản lý chuyển hướng và điền vào context yêu cầu. | [Middleware intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/remix-intlayer/intlayerMiddleware.md) |

### Lưu trữ Context

Nhập:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Export                      | Loại                          | Mô tả                                                                                                                                                  | Tài liệu liên quan                                                                                                    |
| --------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | Khóa RequestContext / Lưu trữ | Khóa context yêu cầu được sử dụng để lấy trạng thái Intlayer từ context yêu cầu Remix 3 (`context.get(Intlayer)`).                                     | [Context Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                      | Tên thuộc tính (`'intlayer'`) được cài đặt trực tiếp trên ngữ cảnh yêu cầu, cho phép truy cập qua `context.intlayer` cũng như `context.get(Intlayer)`. | -                                                                                                                     |

### Hooks

Nhập:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Export          | Loại | Mô tả                                                                                            | Tài liệu liên quan                                                                                                           |
| --------------- | ---- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Hook | Lấy và xử lý nội dung từ điển theo khóa cho locale hiện tại của yêu cầu.                         | [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Hook | Trả về nội dung của đối tượng từ điển đã import tương ứng với locale hiện tại của yêu cầu.       | [Hook useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Hook | Cung cấp quyền truy cập vào locale yêu cầu hiện tại, locale mặc định và danh sách locale có sẵn. | [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/remix-intlayer/useLocale.md)         |

### Tiện ích (Utilities)

Nhập (Import):

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Hàm                      | Mô tả                                                                                                                                                                    | Tài liệu liên quan |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| `createLocaleRouting`    | Hàm thuần túy tính toán các quyết định định tuyến ngôn ngữ (`redirect`, `rewrite` hoặc `pass`) dựa trên yêu cầu, cấu hình và các tùy chọn.                               | -                  |
| `getIntlayerState`       | Đọc `IntlayerState` hiện tại (`locale`, `defaultLocale`, `availableLocales`) từ phạm vi yêu cầu `AsyncLocalStorage` bên ngoài các component React.                       | -                  |
| `setVariant`             | Đặt biến thể ambient của request đang xử lý: mọi `useIntlayer` / `useDictionary` sau đó trong request này đều đọc nó, giống prop `variant` của React `IntlayerProvider`. | -                  |
| `serializeLocaleCookies` | Trả về các chuỗi `document.cookie` dùng để lưu locale. Truyền chúng cho client entry của bộ chuyển ngôn ngữ, nơi ghi chúng trước khi điều hướng.                         | -                  |
| `getAnalyticsProps`      | Props của client entry `IntlayerAnalytics` cho request đang xử lý: cấu hình phía client trong `intlayer.config.ts`, locale, khách truy cập và các thử nghiệm.            | -                  |

### Trình định dạng (remix-intlayer/format)

Nhập (Import):

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Mô tả                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Trả về `{ intl, subscribe }`: `intl` là Intl được cache, gắn với locale của request. Xem ghi chú bên dưới.    |
| `useDate`         | Trả về hàm định dạng ngày tháng được liên kết sẵn với ngôn ngữ hiện tại (`Intl.DateTimeFormat`).              |
| `useNumber`       | Trả về hàm định dạng số được liên kết sẵn với ngôn ngữ hiện tại (`Intl.NumberFormat`).                        |
| `useCurrency`     | Trả về hàm định dạng tiền tệ được liên kết sẵn với ngôn ngữ hiện tại.                                         |
| `usePercentage`   | Trả về hàm định dạng phần trăm được liên kết sẵn với ngôn ngữ hiện tại.                                       |
| `useRelativeTime` | Trả về hàm định dạng thời gian tương đối được liên kết sẵn với ngôn ngữ hiện tại (`Intl.RelativeTimeFormat`). |
| `useList`         | Trả về hàm định dạng danh sách được liên kết sẵn với ngôn ngữ hiện tại (`Intl.ListFormat`).                   |
| `useUnit`         | Trả về hàm định dạng đơn vị đo lường được liên kết sẵn với ngôn ngữ hiện tại.                                 |
| `useCompact`      | Trả về hàm định dạng số thu gọn được liên kết sẵn với ngôn ngữ hiện tại (ví dụ: `1.5K`).                      |

`useIntl()` trả về `{ intl, subscribe }`, trong khi `react-intlayer` trả về chính đối tượng Intl. Hãy destructure: `const { intl } = useIntl();`. `subscribe` gọi lại với `intl` mới khi locale thay đổi trên trình duyệt. Server component chỉ render một lần cho mỗi request: đọc `intl` trực tiếp.

### Tiện ích HTML (remix-intlayer/html)

Nhập (Import):

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Bản xuất          | Kiểu       | Mô tả                                               |
| ----------------- | ---------- | --------------------------------------------------- |
| `renderHTML`      | `Function` | Hàm tiện ích độc lập để render các nút HTML.        |
| `useHTML`         | `Hook`     | Hook để lấy context nhà cung cấp HTML và cấu hình.  |
| `useHTMLRenderer` | `Hook`     | Hook để lấy hàm render HTML đã được cấu hình trước. |

### Tiện ích Markdown (remix-intlayer/markdown)

Nhập (Import):

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Bản xuất              | Kiểu       | Mô tả                                                      |
| --------------------- | ---------- | ---------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Biên dịch chuỗi markdown thành cấu trúc phân tích cú pháp. |
| `renderMarkdown`      | `Function` | Render nội dung markdown thành các nút đầu ra.             |
| `parseMarkdown`       | `Function` | Phân tích cú pháp nội dung markdown thô thành AST.         |
| `useMarkdown`         | `Hook`     | Hook để lấy context nhà cung cấp markdown.                 |
| `useMarkdownRenderer` | `Hook`     | Hook để lấy hàm render Markdown đã được cấu hình trước.    |

### Điều hướng đã bản địa hóa

Bản địa hóa link và redirect theo locale của request: `/about` sẽ đi tới `/fr/about`. Xem [Liên kết quốc tế hóa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_remix_3.md).

| Export (`remix-intlayer/navigation`) | Mô tả                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `localize`                           | Bọc một hàm, như `redirect` (`remix/response/redirect`), để đích đến của nó theo locale của request. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Đặt `"jsxImportSource": "remix-intlayer"` trong `tsconfig.json` (`remix-intlayer/jsx-runtime`) để bản địa hóa `href` của các phần tử `<a>` khi render.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Mô tả                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Giá trị của một flag trong `intlayer.config.ts` cho khách truy cập của request: cookie `INTLAYER_VISITOR`, locale, đường dẫn, quốc gia, thiết bị và các giá trị ép bằng `?intlayer_force=`. |
| `useFlags` / `getFlags` | Giá trị của mọi flag, theo key, cho khách truy cập của request.                                                                                                                             |

Middleware `intlayer()` thiết lập khách truy cập cho mỗi request. Cookie `INTLAYER_VISITOR` chỉ được ghi khi một flag hoặc thử nghiệm đọc id khách truy cập.

### Analytics (remix-intlayer/analytics)

Cài đặt `@intlayer/analytics`, rồi render client entry trong document với các props đọc trên server:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Mô tả                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry khởi động analytics client trên trình duyệt: lượt xem trang, thay đổi locale và lượt hiển thị nội dung.                         |
| `useTracker`        | Trả về `{ track }` để ghi nhận mục tiêu từ client entry: `track('signup', { value: 49 })`. Không làm gì trên server và khi analytics bị tắt. |

Cấu hình được gửi từ server dưới dạng props nên trình duyệt không bao giờ đọc file cấu hình. Phục vụ `remix-intlayer` qua asset server (`allowPackages`).

### Trình chỉnh sửa trực quan (remix-intlayer/editor)

Cài đặt `@intlayer/editor`, rồi render client entry trong document với các props đọc trên server:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Mô tả                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry kết nối trang với trình chỉnh sửa trực quan và Intlayer Studio. Không tải gì khi trang không nằm trong frame. |

`getEditorProps` đến từ `remix-intlayer`. Phục vụ `remix-intlayer` qua asset server (`allowPackages`).

### Kiểu dữ liệu (Types)

Nhập (Import):

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Kiểu dữ liệu                | Mô tả                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Đối tượng trạng thái lưu trữ `locale`, `defaultLocale` và `availableLocales` trong ngữ cảnh yêu cầu Remix. |
| `IntlayerMiddlewareOptions` | Các tùy chọn cấu hình được truyền vào middleware `intlayer()`.                                             |
| `LocaleRoutingOptions`      | Tùy chọn tùy chỉnh tiền tố ngôn ngữ, phát hiện ngôn ngữ và chuyển hướng.                                   |
| `LocaleRoutingAction`       | Kiểu union biểu thị quyết định định tuyến: `redirect`, `rewrite` hoặc `pass`.                              |
| `LocaleRoutingRequest`      | Biểu diễn yêu cầu tối thiểu cần thiết cho `createLocaleRouting`.                                           |
| `UseLocaleResult`           | Kiểu trả về của `useLocale()`, bao gồm `locale`, `defaultLocale` và `availableLocales`.                    |
