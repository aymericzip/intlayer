---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl trên Next.js 16: hướng dẫn cài đặt App Router"
description: "Cài đặt next-intl trong Next.js 16 từng bước: getRequestConfig, định tuyến locale với proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - quốc tế hóa
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Cách cài đặt next-intl trong Next.js 16 (App Router)

`next-intl` là một thư viện i18n được xây dựng cho Next.js App Router. Nó xử lý định tuyến theo locale, ICU message và bản dịch trong cả Server Component lẫn Client Component.

Hướng dẫn này cài đặt nó trong một ứng dụng Next.js 16 với code của [template next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Vẫn đang chọn thư viện? Hãy đọc [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md) trước.

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md)

## Mục lục

<TOC/>

## Bắt đầu nhanh

1. Cài đặt package `next-intl` từ npm.
2. Tạo `src/i18n.ts` chứa các locale, request config (`getRequestConfig`) và các helper định tuyến.
3. Đăng ký file đó trong `next.config.ts` bằng `createNextIntlPlugin("./src/i18n.ts")`.
4. Export middleware của next-intl từ `src/proxy.ts`. Next.js 16 thay `middleware.ts` bằng `proxy.ts`.
5. Chuyển các route vào `app/[locale]`, gọi `setRequestLocale` trong layout và bọc các Client Component trong `NextIntlClientProvider`.

## Cài đặt từng bước

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Cấu trúc dự án:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, tách tài nguyên của trang chủ khỏi các trang khác)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="Cài đặt next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="Tạo request config với getRequestConfig">

`src/i18n.ts` chứa các locale, hàm tải message và các helper định tuyến. Default export của nó là request config: next-intl gọi hàm này ở mỗi request để lấy locale và các message mà Server Component có thể đọc.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// Các file JSON của mỗi locale trở thành một chunk riêng
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Tạo URL đã bản địa hóa: /about cho locale mặc định, /fr/about cho các locale khác
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request config: chạy ở mỗi request
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 năm
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about thay vì /en/about
  // Tùy chọn: pathname đã bản địa hóa
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname và useRouter có nhận biết locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Các phiên bản next-intl hiện tại đánh dấu `requestLocale` và `setRequestLocale` là deprecated, thay bằng `next/root-params` của Next.js. Cả hai vẫn hoạt động, và template vẫn dùng chúng.

</Step>
<Step number={3} title="Đăng ký plugin trong next.config.ts">

Plugin cho next-intl biết request config nằm ở đâu. Nếu không truyền đường dẫn, nó sẽ tìm `i18n/request.ts` hoặc `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Định tuyến locale với proxy.ts (createMiddleware)">

Next.js 16 đánh dấu `middleware.ts` là deprecated và thay bằng `proxy.ts`. File này phải export một hàm tên `proxy` hoặc một default function. `proxy` được export từ `src/i18n.ts` đến từ `createMiddleware`. Nó lấy locale từ tiền tố URL, sau đó từ cookie `NEXT_LOCALE`, rồi header `Accept-Language`, cuối cùng là locale mặc định, và định tuyến request đến locale đó. Trên Next.js 15, hãy đặt cùng đoạn code này trong `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Bỏ qua các route API, phần nội bộ của Next.js và các file có phần mở rộng
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Thêm layout [locale]">

Mọi route đều nằm trong `app/[locale]`, nên mỗi locale có một segment URL riêng (`/about`, `/fr/about`). Layout đặt `lang` và `dir` trên `<html>` và pre-render mọi locale.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pre-render mọi locale lúc build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Cho getTranslations() biết locale nào được dùng khi render tĩnh
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Tạo các file dịch">

Mỗi locale và mỗi namespace có một file JSON riêng, để mỗi trang chỉ tải những gì nó dùng.

<Tabs group="locale">
 <Tab value='en' label='Tiếng Anh'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Tiếng Pháp'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Tiếng Anh'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Tiếng Pháp'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="Chỉ gửi các message cần thiết với NextIntlClientProvider">

Client Component đọc message từ `NextIntlClientProvider`. Khi provider được render từ một Server Component và bạn bỏ qua `messages`, nó sẽ lấy message từ request config, nghĩa là mọi namespace đều được gửi xuống trình duyệt. Thay vào đó, hãy truyền một tập con bằng `pick`. Server Component không cần provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Chỉ các namespace mà Client Component của route này sử dụng
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

Hai API này trả về cùng một hàm `t`. Hãy dùng API phù hợp với component:

- `getTranslations` (từ `next-intl/server`) là async. Dùng nó trong các Server Component async như page và layout, trong `generateMetadata` và trong Server Action.
- `useTranslations` (từ `next-intl`) là một hook. Dùng nó trong Client Component nằm bên trong `NextIntlClientProvider`, và trong các Server Component không async.

`getFormatter` và `useFormatter` cũng chia theo cách tương tự.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // Đọc từ NextIntlClientProvider, giới hạn trong một key lồng nhau
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Nhận các strings đã dịch, nên không cần import next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

Template truyền strings dưới dạng props cho `ServerComponent`. Vì component này không async, nó cũng có thể tự gọi `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Thêm bộ chuyển ngôn ngữ và link đã bản địa hóa" isOptional={true}>

Bộ chuyển ngôn ngữ trỏ đến cùng đường dẫn ở một locale khác và lưu lựa chọn vào cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Bỏ tiền tố locale để lấy đường dẫn gốc
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Bộ chọn ngôn ngữ">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Với các link bên trong trang, hãy dùng `Link` được trả về bởi `createNavigation` trong `src/i18n.ts`. Nó tự thêm tiền tố của locale đang hoạt động:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Đọc locale trong Server Action" isOptional={true}>

`getLocale` từ `next-intl/server` hoạt động trong Server Action và Route Handler, ví dụ để chọn template email.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Bản địa hóa metadata, sitemap và robots.txt" isOptional={true}>

Công cụ tìm kiếm cần tiêu đề và mô tả đã dịch, cùng các alternate `hreflang` trỏ đến mọi phiên bản locale của trang.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout từ bước 7
```

Sitemap liệt kê mỗi trang một lần, với các phiên bản locale làm alternate:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` phải chặn các route riêng tư ở mọi locale, không chỉ ở locale mặc định:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Định kiểu cho key" isOptional={true}>

Mở rộng `AppConfig` của next-intl để có autocomplete và lỗi kiểu trên các key:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Mỗi file JSON mới đều phải được thêm vào `loadMessages` và vào kiểu này.

</Step>
</Steps>

## Benchmark nói gì về next-intl

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) build cùng một ứng dụng 10 trang, 10 locale với từng cấu hình (`next-intl` 4.14.2) và đo những gì được gửi xuống trình duyệt.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Số liệu chính (gzip):

| Cấu hình                       | Kích thước thư viện | JS trung bình mỗi trang | Rò rỉ locale khác | Rò rỉ trang khác |
| :----------------------------- | ------------------: | ----------------------: | ----------------: | ---------------: |
| Cơ bản (không i18n)            |                   - |                141.0 KB |              0.0% |             0.0% |
| `next-intl`                    |             14.7 KB |                153.6 KB |              4.2% |            89.8% |
| `@intlayer/next-intl` (compat) |              8.0 KB |                148.7 KB |              0.0% |             0.0% |
| `next-intlayer` (Intlayer gốc) |              5.5 KB |                141.3 KB |              0.0% |             0.0% |

- Khi mọi message được tải trong một layout dùng chung, khoảng 89.8% nội dung đã dịch gửi xuống trình duyệt thuộc về các trang khác. Một `pick` theo từng route (bước 7) loại bỏ phần này, nhưng bạn phải tự cập nhật danh sách namespace bằng tay.
- Runtime của `next-intl` thêm khoảng 14.7 KB vào mỗi trang.

> Nếu bạn đang dùng next-intl, compat adapter [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md) giữ nguyên `useTranslations`, `getTranslations`, `useFormatter` và `next-intl/navigation`, và thay thế runtime bên dưới. Nó cần `npx intlayer init` và một plugin trong `next.config.ts`. Trong benchmark, nó nặng 8.0 KB với 0% rò rỉ.

- [Compat adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)

## Câu hỏi thường gặp

<FAQ>

<Question title="next-intl có hoạt động với Next.js 16 và proxy.ts không?">

Có. Next.js 16 đánh dấu `middleware.ts` là deprecated và thay bằng `proxy.ts`. Hãy export middleware được tạo bởi `createMiddleware` từ `src/proxy.ts`, dưới dạng default export hoặc một hàm tên `proxy`, và giữ nguyên `matcher`.

</Question>

<Question title="Tôi có cần NextIntlClientProvider không?">

Chỉ cần cho các Client Component gọi hook của next-intl như `useTranslations` hoặc `useFormatter`. Server Component đọc trực tiếp request config. Khi được render từ một Server Component mà không có prop `messages`, provider sẽ chuyển tiếp mọi message của request, vì vậy hãy truyền một `pick` gồm các namespace bạn dùng.

</Question>

<Question title="Nên dùng useTranslations hay getTranslations?">

`getTranslations` trong Server Component async, `generateMetadata` và Server Action. `useTranslations` trong Client Component và trong các Server Component không async.

</Question>

<Question title="Làm sao để chỉ tải các message mà một trang cần?">

Tách JSON thành các namespace, rồi chỉ truyền các namespace mà route sử dụng vào `NextIntlClientProvider` bằng `pick`. Nếu không làm vậy, benchmark cho thấy khoảng 89.8% nội dung gửi xuống trình duyệt thuộc về các trang khác.

</Question>

<Question title="next-intl hay next-i18next?">

Cả hai đều hoạt động với App Router. next-intl dùng ICU message, next-i18next dùng định dạng và plugin của i18next. Bài so sánh [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md) đề cập đến kích thước bundle, kiểu dữ liệu và Server Component.

</Question>

</FAQ>

## Tìm hiểu thêm

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-intl_vs_intlayer-next-intl.md)
- [Cài đặt next-i18next trong Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_next-i18next.md)
- [Intlayer với Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Quốc tế hóa và SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md)
- [Bộ benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)
- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
