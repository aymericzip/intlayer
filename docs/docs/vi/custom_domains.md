---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Tên miền tùy chỉnh: mỗi locale một tên miền"
description: Tìm hiểu cách cấu hình điều hướng ngôn ngữ dựa trên tên miền trong Intlayer để phục vụ các ngôn ngữ khác nhau từ các tên miền riêng biệt.
keywords:
  - Tên miền tùy chỉnh
  - Điều hướng theo tên miền
  - Điều hướng
  - Quốc tế hóa
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Thu hẹp kiểu trả về của getLocalizedUrl và getLocalizedPath theo routing.domains, và tạo sitemap alternates theo tên miền."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Thêm điều hướng ngôn ngữ dựa trên tên miền thông qua cấu hình routing.domains."
author: aymericzip
---

# Tên miền tùy chỉnh

Intlayer hỗ trợ điều hướng ngôn ngữ dựa trên tên miền, cho phép bạn phục vụ các ngôn ngữ cụ thể từ các tên miền riêng biệt. Ví dụ: khách truy cập từ Trung Quốc có thể được điều hướng đến `intlayer.cn` thay vì `intlayer.org/zh`.

## Cách thức hoạt động

Bản đồ `domains` trong `routing` liên kết mỗi ngôn ngữ với một tên miền. Intlayer sử dụng bản đồ này ở hai nơi:

1. **Tạo URL** (`getLocalizedUrl`): khi ngôn ngữ mục tiêu nằm trên một tên miền _khác_ với trang hiện tại, một URL tuyệt đối sẽ được trả về (ví dụ: `https://intlayer.cn/about`). Khi cả hai tên miền khớp nhau, một URL tương đối sẽ được trả về (ví dụ: `/fr/about`).
2. **Proxy máy chủ** (Next.js & Vite): Các yêu cầu đến sẽ được chuyển hướng hoặc ghi lại dựa trên tên miền mà chúng đến.

### Tên miền độc quyền vs Tên miền chung

- **Tên miền độc quyền** - Chỉ một ngôn ngữ ánh xạ tới tên miền đó (ví dụ: `zh → intlayer.cn`). Bản thân tên miền đó xác định ngôn ngữ, vì vậy không có tiền tố ngôn ngữ nào được thêm vào đường dẫn. `https://intlayer.cn/about` phục vụ nội dung tiếng Trung.
- **Tên miền chung** - Nhiều ngôn ngữ ánh xạ tới cùng một tên miền (ví dụ: cả `en` và `fr` đều ánh xạ tới `intlayer.org`). Điều hướng dựa trên tiền tố thông thường sẽ được áp dụng. `intlayer.org/fr/about` phục vụ nội dung tiếng Pháp.

## Cấu hình

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Tên miền chung - en và fr sử dụng điều hướng tiền tố trên intlayer.org
      en: "intlayer.org",
      // Tên miền độc quyền - zh có tên miền riêng, không cần tiền tố /zh/
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Các ngôn ngữ không được liệt kê trong `domains` tiếp tục sử dụng điều hướng tiền tố tiêu chuẩn mà không có bất kỳ ghi đè tên miền nào.

## Tạo URL

### Ngôn ngữ cùng tên miền (URL tương đối)

```ts
// Trang hiện tại: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about" (ngôn ngữ mặc định, không tiền tố)
```

### Ngôn ngữ khác tên miền (URL tuyệt đối)

```ts
// Trang hiện tại: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about" (tên miền độc quyền, không có tiền tố /zh/)
```

### Phục vụ từ chính tên miền của ngôn ngữ

```ts
// Trang hiện tại: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about" (đã ở đúng tên miền - URL tương đối)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about" (liên kết xuyên tên miền quay lại intlayer.org)
```

### Tự động phát hiện tên miền hiện tại

`currentDomain` là tùy chọn. Khi được bỏ qua, `getLocalizedUrl` sẽ giải quyết nó theo thứ tự này:

1. Tên miền của một URL đầu vào tuyệt đối (ví dụ: `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` trong môi trường trình duyệt.
3. Nếu cả hai đều không khả dụng (SSR, tạo tĩnh), URL tuyệt đối trên tên miền của locale được trả về: đây là phương án dự phòng an toàn. Không thể tin cậy URL tương đối ở đó: tiền tố của locale có tên miền riêng đã bị bỏ, nên nó sẽ trỏ tới sai locale trên tên miền đang phục vụ trang.

```ts
// Trình duyệt - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about" (tự động phát hiện từ window)

// Từ một URL tuyệt đối - tên miền được phát hiện tự động
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` với tên miền

`getMultilingualUrls` gọi `getLocalizedUrl` cho mọi ngôn ngữ, vì vậy nó tạo ra sự kết hợp giữa URL tương đối và tuyệt đối tùy thuộc vào tên miền của người gọi:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Các URL tuyệt đối này đã sẵn sàng để sử dụng trong các thẻ `<link rel="alternate" hreflang="...">` cho SEO.

## Suy luận kiểu dữ liệu

`routing.domains` được serialize vào module augmentation được tạo, do đó
`getLocalizedUrl` và `getLocalizedPath` thu hẹp kiểu trả về của chúng thành URL chính xác
mà một locale được định tuyến theo domain sẽ phân giải thành, bao gồm cả việc loại bỏ prefix.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (không bao giờ là origin, và không có /zh/ prefix)
```

Kiểu URL là **union** của hai giá trị mà hàm có thể trả về: URL tuyệt đối trên domain của locale,
và URL tương đối mà nó trả về khi trang đang được render đã nằm trên domain đó. `getLocalizedPath` không có sự
mơ hồ như vậy - nó không bao giờ phát ra một origin - do đó nó vẫn là một literal duy nhất.

Các locale chia sẻ một domain sẽ giữ prefix bình thường của chúng trong kiểu như sau:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Tái tạo các kiểu dữ liệu (`npx intlayer build`, hoặc bất kỳ lần chạy dev server nào) sau khi
> thay đổi `routing.domains` - việc thu hẹp đến từ
> `__RoutingRegistry` được tạo, chứ không phải từ chính tệp cấu hình.

## Hành vi Proxy

### Next.js

Phần mềm trung gian `intlayerProxy` tự động xử lý điều hướng tên miền. Thêm nó vào `middleware.ts` của bạn:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Chuyển hướng** - yêu cầu đến sai tên miền cho một tiền tố ngôn ngữ nhất định:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Ghi lại (Rewrite)** - yêu cầu đến tên miền độc quyền của ngôn ngữ mà không có tiền tố:

```
GET intlayer.cn/about
→ ghi lại thành /zh/about (chỉ điều hướng nội bộ Next.js, URL vẫn sạch sẽ)
```

### Vite

Plugin Vite `intlayerProxy` áp dụng logic tương tự trong quá trình phát triển:

> Kể từ Intlayer v9, `intlayerProxy()` được đóng gói trực tiếp vào plugin `intlayer()` và được bật mặc định thông qua tùy chọn `routing.enableProxy` (`true` theo mặc định). Đăng ký nó riêng biệt như hiển thị bên dưới hiện là tùy chọn, nó được giữ lại để tương thích ngược và cho các thiết lập cần kiểm soát thứ tự plugin. Đặt `routing.enableProxy: false` để từ chối.

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Lưu ý**: trong quá trình phát triển cục bộ, bạn thường ở `localhost`, vì vậy các chuyển hướng xuyên tên miền sẽ trỏ đến các tên miền trực tiếp thay vì một cổng cục bộ khác. Sử dụng ghi đè tệp hosts (ví dụ: `127.0.0.1 intlayer.cn`) hoặc một proxy ngược nếu bạn cần kiểm tra điều hướng đa tên miền cục bộ.

## Trình chuyển đổi ngôn ngữ (Locale Switcher)

Hook `useLocale` từ `next-intlayer` tự động xử lý điều hướng nhận biết tên miền. Khi người dùng chuyển sang một ngôn ngữ trên một tên miền khác, hook thực hiện điều hướng toàn bộ trang (`window.location.href`) thay vì đẩy bộ định tuyến phía máy khách, vì bộ định tuyến Next.js không thể xuyên suốt các nguồn (origins).

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {localeEl.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Không cần cấu hình thêm - `useLocale` tự động phát hiện `window.location.hostname` bên trong và quyết định giữa `router.replace` (cùng tên miền) và `window.location.href` (khác tên miền).

## SEO: `hreflang` Liên kết thay thế

Điều hướng dựa trên tên miền thường được sử dụng cùng với `hreflang` để thông báo cho các công cụ tìm kiếm biết URL nào nên lập chỉ mục cho mỗi ngôn ngữ. Sử dụng `getMultilingualUrls` để tạo bộ URL thay thế đầy đủ:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // ví dụ: "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Điều này tạo ra:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Các tiện ích cốt lõi

| Tiện ích                                          | Mô tả                                                                                                             |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Trả về URL tương đối hoặc tuyệt đối tùy thuộc vào việc ngôn ngữ mục tiêu có nằm trên tên miền hiện tại hay không. |
| `getMultilingualUrls(url, { currentDomain })`     | Trả về một bản đồ các URL được bản địa hóa theo khóa ngôn ngữ, kết hợp tương đối và tuyệt đối khi cần thiết.      |
| `getPrefix(locale, { domains })`                  | Trả về một tiền tố trống cho các ngôn ngữ thuộc tên miền độc quyền, tiền tố bình thường nếu ngược lại.            |
| `getLocalizedPath(path, locale, { domains })`     | Trả về đường dẫn được phục vụ trên tên miền của locale, không có tiền tố, không bao giờ kèm origin.               |
| `generateSitemap(entries, { domains })`           | Tạo các alternates `hreflang` trỏ đến tên miền riêng của từng locale.                                             |

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể dùng subdomain như fr.example.com cho mỗi ngôn ngữ trong Intlayer không?">

Có. Mỗi giá trị của `routing.domains` là một hostname, nên subdomain hoạt động như một domain riêng. Với `{ en: "example.com", fr: "fr.example.com" }`, trang tiếng Pháp được phục vụ từ `fr.example.com` mà không cần tiền tố `/fr`, vì hostname đó thuộc về một locale duy nhất. Trỏ mọi subdomain về cùng một ứng dụng, và proxy Intlayer đọc locale từ hostname của request.

</Question>

<Question title="Nên dùng domain riêng, subdomain hay thư mục con cho website đa ngôn ngữ?">

Intlayer hỗ trợ cả ba. Thư mục con (`/fr/about`) là mặc định và chỉ cần một hostname. Subdomain (`fr.example.com`) và domain quốc gia (`example.fr`) đi qua `routing.domains`, và cần thiết lập DNS cùng hosting cho từng hostname. Công cụ tìm kiếm chấp nhận mọi cách bố trí khi trang khai báo các bản thay thế `hreflang`. Bạn cũng có thể kết hợp: cấp cho một locale domain riêng và giữ các locale còn lại dùng tiền tố. Xem [cấu hình routing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

</Question>

<Question title="Ngôn ngữ người dùng đã chọn có được giữ khi chuyển giữa các domain theo locale không?">

Với routing theo tiền tố, domain gắn với một locale duy nhất tự quyết định: `intlayer.cn/about` phục vụ tiếng Trung bất kể locale nào đã lưu trước đó. Trình duyệt cũng giới hạn cookie và `localStorage` theo host, nên lựa chọn lưu trên `intlayer.org` không đọc được trên `intlayer.cn`. Hãy dùng bộ chuyển locale liên kết đến domain đích, `useLocale` từ `next-intlayer` làm việc này cho bạn.

</Question>

</FAQ>
