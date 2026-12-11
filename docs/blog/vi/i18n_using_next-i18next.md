---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next với Next.js 16 App Router: hướng dẫn cài đặt"
description: "Cài đặt next-i18next v16 trong ứng dụng Next.js 16 App Router: proxy.ts, getT trong Server Component, useT trong Client Component, namespace và metadata SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - quốc tế hóa
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Cách cài đặt next-i18next với Next.js 16 App Router

## Mục lục

<TOC/>

## next-i18next là gì?

[next-i18next](https://github.com/i18next/next-i18next) là một lớp mỏng phía trên `i18next` và `react-i18next`, đảm nhận phần kết nối với Next.js: phát hiện locale trong proxy, phân chia giữa server và client, và truyền các bản dịch đã tải xuống trình duyệt.

Từ phiên bản 16, nó hỗ trợ App Router. Server Component gọi `await getT()`, Client Component gọi `useT()`, và `createProxy()` phát hiện ngôn ngữ trong `proxy.ts`. API của Pages Router (`appWithTranslation`, `serverSideTranslations`) vẫn tồn tại trong `next-i18next/pages`.

Nó hoạt động với React Server Components: mọi Server Component, layout hay `generateMetadata` đều có thể `await getT("namespace")` trực tiếp, không cần truyền `t` xuống qua props.

Vẫn đang chọn thư viện? Hãy đọc [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md), hoặc [hướng dẫn next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-intl.md).

## Cài đặt next-i18next trong Next.js App Router

Hướng dẫn này dùng next-i18next 16 với Next.js 16 và locale nằm trong URL (`/en/about`, `/fr/about`). Đây là cấu trúc bạn sẽ có ở cuối:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="Cài đặt next-i18next, i18next và react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="Tạo file dịch theo từng namespace">

Mỗi locale có một file JSON cho mỗi namespace. Một trang chỉ tải các namespace mà nó sử dụng.

<Tabs group="locale">
 <Tab value='en' label='Tiếng Anh'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Tiếng Pháp'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> Đặt file trong `public/locales/` cũng được, nhưng chỉ trên một Node server thông thường. Trên Vercel hoặc các nền tảng serverless khác, `public/` không nằm trên filesystem lúc runtime, vì vậy hãy giữ các file trong ứng dụng và tải chúng bằng `resourceLoader` (bước tiếp theo).

</Step>
<Step number={3} title="Cấu hình next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

Import kiểu từ `next-i18next/proxy` để config vẫn an toàn khi được tải trong proxy. Đặt `hideDefaultLocale: true` nếu ngôn ngữ mặc định không cần tiền tố (`/about` thay vì `/en/about`).

</Step>
<Step number={4} title="Phát hiện locale trong proxy.ts (middleware của Next.js 16)">

Next.js 16 thay `middleware.ts` bằng `proxy.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

Proxy đọc ngôn ngữ từ cookie, sau đó từ header `Accept-Language`, rồi đến `fallbackLng`, và redirect `/about` sang `/en/about`. Trên Next.js 15 trở về trước, hãy dùng `createMiddleware` từ `next-i18next/middleware` trong `middleware.ts`.

</Step>
<Step number={5} title="Tải bản dịch trong root layout">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` prerender một phiên bản của mỗi trang cho mỗi ngôn ngữ. `getResources()` serialize các bản dịch mà Client Component cần. Nếu thiếu tham số thứ hai và thứ ba, nó sẽ gửi mọi namespace của mọi ngôn ngữ được hỗ trợ vào HTML, vì vậy hãy liệt kê các namespace mà Client Component của bạn dùng, cùng với ngôn ngữ hiện tại và ngôn ngữ fallback.

</Step>
<Step number={6} title="Dùng bản dịch trong Server Component với getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

Từ Next.js 16.3 trở lên, `getT()` đọc ngôn ngữ từ segment `[lng]` mà không làm route trở thành dynamic, nên prerender tĩnh vẫn hoạt động. Route Handler và Server Action không có route segment: hãy tự truyền ngôn ngữ bằng `getT("home", { lng })`.

Để dùng `<Trans>` trong Server Component, hãy import nó từ `react-i18next/TransWithoutContext` và truyền cả `t` lẫn `i18n`.

</Step>
<Step number={7} title="Dùng bản dịch trong Client Component với useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` hoạt động vì root layout bọc ứng dụng trong `I18nProvider`. `<Trans>` dành cho Client Component được export từ `next-i18next/client`.

</Step>
<Step number={8} title="Định kiểu cho các key dịch">

Trỏ `i18next` đến các file tiếng Anh của bạn. Khi đó TypeScript sẽ kiểm tra mọi key truyền vào `t()`, cả ở server lẫn client.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

Với cấu hình này, `t("counter.increment")` compile được còn `t("counter.incremnt")` thì báo lỗi. TypeScript không kiểm tra việc file tiếng Pháp có cùng các key hay không.

</Step>
<Step number={9} title="Chuyển ngôn ngữ" isOptional={true}>

Khi locale nằm trong URL, chuyển ngôn ngữ nghĩa là điều hướng đến cùng đường dẫn với một tiền tố khác:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Bộ chọn ngôn ngữ">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy lưu ngôn ngữ mới vào cookie cho lần truy cập sau. Nếu locale không nằm trong URL (`localeInPath: false`), hãy dùng hook `useChangeLanguage()` từ `next-i18next/client`.

</Step>
<Step number={10} title="Dịch metadata và thêm hreflang" isOptional={true}>

`getT` cũng hoạt động trong `generateMetadata`. Thêm `alternates.languages` để Next.js render các link `hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="Liệt kê mọi locale trong sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

Đây là lý do matcher của proxy ở trên loại trừ `sitemap.xml` và `robots.txt`: nếu không, chúng sẽ bị redirect sang `/en/sitemap.xml`. Trong `robots.txt`, hãy disallow các route riêng tư dưới mọi tiền tố (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). [Hướng dẫn i18n và SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md) đề cập đến phần còn lại.

</Step>
</Steps>

### Pages Router

Các dự án Pages Router giữ API v15 từ `next-i18next/pages`: `appWithTranslation` trong `_app`, `serverSideTranslations` trong `getStaticProps`. Cả hai router có thể cùng tồn tại trong một ứng dụng trong quá trình migration; cách cài đặt được mô tả trong [README của next-i18next](https://github.com/i18next/next-i18next).

## Benchmark nói gì về next-i18next

[Benchmark i18n cho Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) build cùng một ứng dụng Next.js 10 trang, 10 locale với từng thư viện và đo những gì đến được trình duyệt. `next-i18next` được thử nghiệm ở phiên bản 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Cấu hình (gzip)                   | Kích thước thư viện | JS trung bình mỗi trang | Rò rỉ locale khác | Rò rỉ trang khác |
| :-------------------------------- | ------------------: | ----------------------: | ----------------: | ---------------: |
| Cơ bản (không i18n)               |                   - |                141.0 KB |              0.0% |             0.0% |
| `next-i18next`                    |             19.7 KB |                169.5 KB |             50.0% |            89.8% |
| `@intlayer/next-i18next` (compat) |              9.4 KB |                150.7 KB |              0.0% |             0.0% |
| `next-intlayer` (Intlayer gốc)    |              5.5 KB |                141.3 KB |              0.0% |             0.0% |

Những điểm cần ghi nhớ:

- Khi mọi namespace được tải ở root, 89.8% nội dung đã dịch mà một trang nhận được thuộc về các trang khác. Hãy gọi `getT("namespace")` cho từng trang và chỉ truyền vào `getResources()` các namespace mà Client Component của bạn dùng.
- Để các locale khác không lọt vào HTML, hãy truyền ngôn ngữ hiện tại và ngôn ngữ fallback vào `getResources()`, như ở bước 5.
- Provider và hook nặng khoảng 19.7 KB gzip trên mỗi trang, bất kể nội dung là gì.

## Đã dùng next-i18next?

Adapter [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md) thay thế runtime thông qua một plugin trong `next.config.ts` và giữ nguyên các import và component next-i18next của bạn. Đó là dòng "compat" trong bảng ở trên. Với code i18next thuần, có [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18next.md). [Hướng dẫn migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-i18next_to_intlayer.md) trình bày việc chuyển đổi từng bước.

## Câu hỏi thường gặp

<FAQ>

<Question title="next-i18next có hỗ trợ Next.js App Router không?">

Có, từ phiên bản 16. Nó cung cấp `getT()` cho Server Component, `useT()` cho Client Component và `createProxy()` để phát hiện locale. API của Pages Router đã chuyển sang `next-i18next/pages`.

</Question>

<Question title="Làm sao để dùng next-i18next trong Server Component?">

Gọi `const { t } = await getT("namespace")` trong bất kỳ Server Component, layout hay `generateMetadata` nào. Trước đó, hãy gọi `initServerI18next(config)` một lần trong root layout. Trong Route Handler và Server Action, hãy truyền ngôn ngữ bằng `getT("namespace", { lng })`.

</Question>

<Question title="Làm sao để chỉ tải các namespace mà một trang cần?">

Ở server, `getT("home")` tải namespace `home` cho trang đó. Ở client, hãy truyền danh sách namespace và ngôn ngữ vào `getResources(i18n, namespaces, languages)`, nếu không nó sẽ serialize tất cả.

</Question>

<Question title="Nên dùng next-i18next hay next-intl?">

Cả hai đều hỗ trợ App Router và Server Component. next-intl đọc ICU message. next-i18next giữ hệ sinh thái i18next: plugin, backend và các key số nhiều `_one` / `_other`. [Bài so sánh](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md) xem xét kích thước bundle, kiểu dữ liệu và routing.

</Question>

<Question title="Tôi có còn cần middleware.ts không?">

Trên Next.js 16, hãy dùng `proxy.ts` với `createProxy`. `createMiddleware` từ `next-i18next/middleware` được giữ lại cho Next.js 15 trở về trước.

</Question>

</FAQ>

## Tìm hiểu thêm

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Cài đặt next-intl trong Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-intl.md)
- [Cài đặt Intlayer trong Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n cho Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)
- [Quốc tế hóa và SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md)
- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Khi bạn đã có các namespace như common.json và about.json được định kiểu thông qua module augmentation của i18next, thực chất bạn đã định nghĩa một content schema. Câu hỏi tiếp theo là schema đó nằm ở đâu và ai chỉnh sửa nó. Sanity coi nó là thành phần hạng nhất: bạn mô hình hóa field, reference và validation trong code, và người biên tập làm việc trên chính mô hình đó trong Sanity Studio thay vì sửa tay JSON cho từng locale.

Nội dung nằm trong Content Lake dưới dạng JSON có cấu trúc, truy vấn được bằng GROQ và phục vụ qua API, với locale là một field thay vì một thư mục. Với cấu hình Next.js App Router, bạn có thể lấy một namespace ở server, truyền nó vào provider i18n đúng như pattern này yêu cầu, và để cùng một nguồn cung cấp dữ liệu cho ứng dụng, email và agent. Khi số locale và số kênh hiển thị tăng lên, schema vẫn là hợp đồng; lớp phân phối vẫn là i18next.

</Sponsor>
