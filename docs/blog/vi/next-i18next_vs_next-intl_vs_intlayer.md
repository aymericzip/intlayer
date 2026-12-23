---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (So sánh 2027)"
description: "next-intl, next-i18next 16 và Intlayer trên Next.js 16 App Router: Server Components, proxy.ts, kích thước bundle, rò rỉ nội dung và key có kiểu."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - quốc tế hóa
  - Blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: chọn thư viện i18n nào cho Next.js năm 2027?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Cả ba thư viện đều dịch được một ứng dụng Next.js 16 App Router, bao gồm cả Server Components và `proxy.ts`. Chúng khác nhau ở chỗ nội dung nằm ở đâu, bao nhiêu phần trong đó đến được trình duyệt, và bạn phải tự cấu hình bao nhiêu phần về kiểu dữ liệu và việc tách nội dung.

Để cài đặt đầy đủ, hãy làm theo [hướng dẫn next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-intl.md) hoặc [hướng dẫn next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-i18next.md).

- [Hướng dẫn next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-intl.md)
- [Hướng dẫn next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-i18next.md)

<TOC/>

## Tóm tắt

- **Đã dùng next-i18next hoặc i18next**: giữ next-i18next. Phiên bản 16 hỗ trợ App Router (`getT()` trong Server Components, `useT()` trong Client Components, `createProxy()` cho `proxy.ts`) cùng toàn bộ hệ sinh thái plugin của i18next.
- **Ứng dụng App Router mới, lựa chọn có nhiều tài liệu nhất**: next-intl. `useTranslations` của nó hoạt động trong Client Components và trong Server Components không async, và nó đọc ICU message một cách native.
- **Nhiều trang và locale, và bạn quan tâm đến những gì mỗi trang tải về**: Intlayer. Trong benchmark Next.js, chỉ `next-intlayer` và hai compat adapter của nó giữ được mọi trang ở mức 0% nội dung từ các trang khác và 0% từ các locale khác mà không cần tách message bằng tay. Khi message được tải trong layout, next-intl và next-i18next gửi đi khoảng 90% nội dung thuộc về các trang khác.
- **Key có kiểu mà bạn không phải bảo trì**: Intlayer sinh kiểu từ các file nội dung. next-intl (qua `AppConfig`) và i18next (qua `CustomTypeOptions`) định kiểu key từ một khai báo mà bạn phải tự giữ đồng bộ.
- **Bản dịch được TMS hoặc agency giao dưới dạng ICU JSON**: next-intl. next-i18next cần plugin `i18next-icu`. Intlayer đọc ICU với `format: "icu"`, nhưng các file theo từng component của nó cần thêm tooling trước khi người dịch có thể nhận được một catalog duy nhất.

Giới hạn của Intlayer: nó cần một build plugin, hệ sinh thái nhỏ hơn, và nội dung phân tán khắp các component thì khó giao cho một TMS hơn. Các compat adapter của nó giữ nguyên API của next-intl hoặc next-i18next, nên việc migration không bắt đầu bằng một lần viết lại (xem phần FAQ).

## So sánh tính năng

| Tính năng                          | `next-intl`                                         | `next-i18next` 16              | Intlayer (`next-intlayer`)                               |
| :--------------------------------- | :-------------------------------------------------- | :----------------------------- | :------------------------------------------------------- |
| Nơi chứa nội dung                  | Một JSON cho mỗi locale                             | JSON theo locale và namespace  | `.content.ts` (hoặc JSON, Markdown) cạnh các component   |
| Server Components                  | `useTranslations` (sync), `getTranslations` (async) | `getT()` (await)               | `useIntlayer` (sync)                                     |
| Client Components                  | `useTranslations`                                   | `useT()`                       | `useIntlayer`, cùng import như ở server                  |
| Định tuyến locale trong `proxy.ts` | `createMiddleware(routing)`                         | `createProxy(config)`          | `intlayerProxy`                                          |
| Tải nội dung theo trang            | Thủ công: truyền một tập con message cho mỗi route  | Thủ công: namespace theo trang | Tự động, do build plugin đảm nhận                        |
| Key có kiểu                        | Tùy chọn (`AppConfig`)                              | Tùy chọn (`CustomTypeOptions`) | Được sinh mặc định                                       |
| Bản dịch bị thiếu                  | Fallback lúc runtime                                | Fallback lúc runtime           | Cảnh báo lúc build, `npx intlayer content test` trong CI |
| ICU message                        | Native                                              | Plugin `i18next-icu`           | `format: "icu"`                                          |
| Rich text                          | `t.rich`                                            | `<Trans>`                      | JSX, Markdown và HTML trong nội dung                     |
| hreflang / sitemap                 | Header `Link` alternate, sitemap làm thủ công       | Làm thủ công                   | Helper `getMultilingualUrls`                             |
| Dịch bằng AI                       | Không tích hợp sẵn                                  | Không tích hợp sẵn             | `intlayer fill` với API key của riêng bạn                |
| Chỉnh sửa trực quan                | Qua một TMS bên ngoài                               | Qua một TMS bên ngoài          | Visual editor cục bộ, CMS tùy chọn                       |
| Hệ sinh thái                       | Lớn                                                 | Lớn nhất (i18next)             | Nhỏ hơn                                                  |

## Kích thước bundle và rò rỉ nội dung

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) build cùng một ứng dụng App Router 10 trang, 10 locale với từng thư viện và đo những gì một trang tải về. Các phiên bản trong lần chạy này: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Số liệu chính (gzip):

| Cấu hình                          | Kích thước thư viện | JS trung bình mỗi trang | Rò rỉ locale khác | Rò rỉ trang khác | Trung bình mỗi component |
| :-------------------------------- | ------------------: | ----------------------: | ----------------: | ---------------: | -----------------------: |
| Cơ bản (không i18n)               |                   - |                141.0 KB |              0.0% |             0.0% |                   0.9 KB |
| `next-intl` (static)              |             14.7 KB |                153.6 KB |              4.2% |            89.8% |                  21.8 KB |
| `next-intl` (dynamic)             |             14.7 KB |                153.6 KB |              9.7% |            89.9% |                  21.8 KB |
| `@intlayer/next-intl` (compat)    |              8.0 KB |                148.7 KB |              0.0% |             0.0% |                   8.1 KB |
| `next-i18next` (static)           |             19.7 KB |                218.5 KB |              0.0% |            89.8% |                  78.5 KB |
| `next-i18next` (dynamic)          |             19.7 KB |                169.5 KB |             50.0% |            89.8% |                  26.1 KB |
| `@intlayer/next-i18next` (compat) |              9.4 KB |                150.7 KB |              0.0% |             0.0% |                   9.7 KB |
| `next-intlayer` (Intlayer gốc)    |              5.5 KB |                141.3 KB |              0.0% |             0.0% |                   6.9 KB |

"Rò rỉ trang khác" là tỷ lệ nội dung đã dịch trên một trang nhưng thuộc về các route khác. "Rò rỉ locale khác" là tỷ lệ nội dung được viết bằng các ngôn ngữ khác. Với một ứng dụng 10 trang, 10 locale, gửi đi mọi thứ nghĩa là một lượt truy cập tải về tới 100 lần lượng nội dung mà nó hiển thị.

![Rò rỉ nội dung lý thuyết theo kiến trúc](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl và next-i18next**: khi message được tải trong layout, khoảng 90% nội dung mà một trang nhận được thuộc về các trang khác. Giới hạn phạm vi theo route sẽ loại bỏ phần này (`pick` trước `NextIntlClientProvider`, namespace trong next-i18next), nhưng không có gì bắt buộc điều đó. Một component dùng chung đọc một key `common` sẽ biến `common` thành dependency của mọi route.
- **next-i18next với dynamic loading** vẫn gửi đi 50% nội dung từ các locale khác trong lần chạy này. Trong layout, hãy gọi `getResources(i18n, namespaces, languages)` với các tham số tường minh: nếu thiếu, mọi ngôn ngữ đều bị serialize vào HTML.
- **Intlayer** phân giải nội dung theo từng component lúc build, nên một trang chỉ mang nội dung của chính nó trong locale của nó, không gì khác. Cái giá phải trả là build plugin (`@intlayer/swc` hoặc `@intlayer/babel`) và `importMode: "dynamic"` trong config.

Kết quả thô có trong [repository benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components và proxy.ts

Cả ba thư viện đều hỗ trợ native Server Components của App Router. Chúng khác nhau ở hình dạng của API:

- **next-intl**: `useTranslations` hoạt động trong Server Components không async. `getTranslations` dành cho các component async và `generateMetadata`.
- **next-i18next 16**: `getT()` từ `next-i18next/server` được await trong Server Components, và `useT()` từ `next-i18next/client` phục vụ Client Components. Một component dùng chung cho cả hai cây phải chọn một trong hai.
- **Intlayer**: `useIntlayer` là đồng bộ ở server. Từ 9.4, cùng một import từ `next-intlayer` hoạt động trong cả server component lẫn client component.

Cùng một server component trong từng thư viện:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ vi: "Bộ đếm", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 đổi tên `middleware.ts` thành `proxy.ts`. Phát hiện locale và redirect trong từng thư viện:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Các locale và chế độ định tuyến được thiết lập trong `intlayer.config.ts`.

  </Tab>
</Tabs>

## Tổ chức nội dung và quy trình TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Catalog tập trung (next-intl, next-i18next) dễ export sang một TMS như Crowdin, Phrase hay Lokalise, và các tích hợp đã có sẵn. Cái giá lộ ra khi ứng dụng lớn dần: một file dùng chung cho mỗi locale, những key không ai dám xóa, và việc giới hạn phạm vi theo route phải bảo trì bằng tay.

Intlayer đặt mỗi dictionary cạnh component của nó, nên nội dung được di chuyển và xóa cùng với code. Đánh đổi nằm ở TMS: một công cụ mong đợi một JSON phẳng cho mỗi locale sẽ cần một bước export. Intlayer tự đảm nhận quy trình đó với `intlayer fill` (dịch bằng AI với key của riêng bạn), một visual editor và một CLI báo cáo các bản dịch bị thiếu trong CI.

## Mức độ phổ biến và hoạt động

[![Biểu đồ lịch sử star](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer là một monorepo, nên số commit của nó bao gồm mọi package framework, CLI và tài liệu. Hãy xem đó là dấu hiệu của mức độ hoạt động, không phải của chất lượng.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Lượt tải nghiêng về các thư viện ra đời trước: mọi dự án đã chọn chúng từ nhiều năm trước vẫn cài đặt chúng ở mỗi lần chạy CI. Các trợ lý AI cũng góp phần, vì chúng gợi ý những thư viện xuất hiện nhiều nhất trong dữ liệu huấn luyện.

## Kết luận

Cả ba thư viện đều đáp ứng App Router. next-i18next giữ hệ sinh thái i18next và các thói quen làm việc đi kèm của team. next-intl vẫn là lựa chọn đơn giản, có tài liệu tốt khi ứng dụng nhỏ hoặc vừa và catalog được tập trung. Intlayer tự đảm nhận việc tách nội dung theo trang, kiểu của key và kiểm tra bản dịch bị thiếu, đổi lại là một build plugin và một hệ sinh thái còn non trẻ hơn.

## Câu hỏi thường gặp

<FAQ>

<Question title="next-intl hay i18next cho Next.js App Router?">

Cả hai đều dùng được. next-intl được thiết kế cho App Router: một request config, `useTranslations` ở cả hai phía và ICU message. i18next, thông qua next-i18next 16, mang đến hệ sinh thái plugin lớn hơn và cùng API với `react-i18next`. Hãy chọn nó nếu team hoặc các ứng dụng khác của bạn đã dùng i18next.

</Question>

<Question title="next-i18next có hỗ trợ Server Components không?">

Có, hỗ trợ native từ phiên bản 16. Dùng `getT()` từ `next-i18next/server` trong Server Components, `useT()` và `I18nProvider` từ `next-i18next/client` trong Client Components, và `createProxy()` từ `next-i18next/proxy` cho routing. API của Pages Router đã chuyển sang `next-i18next/pages`. Các hướng dẫn viết trước phiên bản 16 cấu hình `i18next` và `react-i18next` bằng tay, điều này giờ không còn cần thiết.

</Question>

<Question title="Thư viện nào có bundle nhỏ nhất?">

Trong benchmark ở trên, runtime i18n nặng 5.5 KB với `next-intlayer`, 14.7 KB với next-intl và 19.7 KB với next-i18next (gzip). Các trang có kích thước trung bình tốt nhất lần lượt là 141.3 KB, 153.6 KB và 169.5 KB, so với 141.0 KB khi không có i18n. Việc giới hạn phạm vi nội dung quan trọng hơn kích thước runtime: hãy xem các cột rò rỉ.

</Question>

<Question title="Có thể migrate từ next-intl hoặc next-i18next mà không viết lại component không?">

Phần lớn là được. `@intlayer/next-intl` giữ nguyên `useTranslations` và `getTranslations`, còn `@intlayer/next-i18next` giữ nguyên `getT`, `useT` và `createProxy`. Cả hai đều đọc các message hiện có của bạn, và trong benchmark cả hai đều đạt 0% rò rỉ với runtime nhỏ hơn thư viện gốc.

- [Compat adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)
- [Compat adapter `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md)

</Question>

<Question title="Những thư viện nào hỗ trợ proxy.ts của Next.js 16?">

Cả ba. `createMiddleware` của next-intl được export nguyên trạng từ `proxy.ts`. next-i18next 16 cung cấp `createProxy`, và giữ `createMiddleware` cho Next.js 15 trở về trước. Intlayer export `intlayerProxy`.

</Question>

</FAQ>

## Tìm hiểu thêm

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Tổng quan benchmark i18n, mọi framework](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)
- [Cài đặt Intlayer trong Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18next_vs_intlayer.md)
- [Cách chọn thư viện i18n cho React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
