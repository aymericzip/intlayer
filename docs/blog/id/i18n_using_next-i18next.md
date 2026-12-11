---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next dengan Next.js 16 App Router: Panduan Setup"
description: "Setup next-i18next v16 di aplikasi Next.js 16 App Router: proxy.ts, getT di Server Components, useT di Client Components, namespace, dan metadata SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - i18n nextjs
  - internasionalisasi
  - blog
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

# Cara setup next-i18next dengan Next.js 16 App Router

## Daftar Isi

<TOC/>

## Apa itu next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) adalah lapisan tipis di atas `i18next` dan `react-i18next` yang menangani integrasi dengan Next.js: deteksi locale di proxy, pemisahan antara server dan client, serta pengiriman terjemahan yang sudah dimuat ke browser.

Sejak versi 16, library ini mendukung App Router. Server Components memanggil `await getT()`, Client Components memanggil `useT()`, dan `createProxy()` mendeteksi bahasa di `proxy.ts`. API Pages Router (`appWithTranslation`, `serverSideTranslations`) masih tersedia di `next-i18next/pages`.

Library ini berfungsi dengan React Server Components: Server Component, layout, atau `generateMetadata` mana pun bisa langsung `await getT("namespace")`, tanpa perlu meneruskan `t` sebagai props.

Masih memilih library? Baca [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md), atau [panduan next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-intl.md).

## Setup next-i18next di Next.js App Router

Panduan ini memakai next-i18next 16 dengan Next.js 16 dan locale di URL (`/en/about`, `/fr/about`). Berikut struktur akhirnya:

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
<Step number={1} title="Install next-i18next, i18next dan react-i18next">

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
<Step number={2} title="Buat file terjemahan per namespace">

Setiap locale mendapat satu file JSON per namespace. Sebuah halaman hanya memuat namespace yang dipakainya.

<Tabs group="locale">
 <Tab value='en' label='Inggris'>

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
 <Tab value='fr' label='Prancis'>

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

> File di `public/locales/` juga bisa dipakai, tetapi hanya di server Node biasa. Di Vercel atau platform serverless lain, `public/` tidak ada di filesystem saat runtime, jadi simpan file di dalam aplikasi dan muat dengan `resourceLoader` (langkah berikutnya).

</Step>
<Step number={3} title="Konfigurasi next-i18next">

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

Import tipe dari `next-i18next/proxy` agar config tetap aman dimuat di proxy. Atur `hideDefaultLocale: true` jika bahasa default tidak boleh memakai prefix (`/about` alih-alih `/en/about`).

</Step>
<Step number={4} title="Deteksi locale di proxy.ts (middleware Next.js 16)">

Next.js 16 mengganti `middleware.ts` dengan `proxy.ts`:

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

Proxy membaca bahasa dari cookie, lalu dari header `Accept-Language`, lalu dari `fallbackLng`, dan me-redirect `/about` ke `/en/about`. Di Next.js 15 atau versi sebelumnya, gunakan `createMiddleware` dari `next-i18next/middleware` di `middleware.ts`.

</Step>
<Step number={5} title="Muat terjemahan di root layout">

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

`generateI18nStaticParams()` melakukan prerender satu versi setiap halaman per bahasa. `getResources()` menserialisasi terjemahan yang dibutuhkan Client Components. Tanpa argumen kedua dan ketiga, fungsi ini mengirim semua namespace dari semua bahasa yang didukung ke dalam HTML, jadi cantumkan namespace yang dipakai Client Components Anda, serta bahasa saat ini ditambah fallback.

</Step>
<Step number={6} title="Gunakan terjemahan di Server Components dengan getT">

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

Di Next.js 16.3 ke atas, `getT()` membaca bahasa dari segmen `[lng]` tanpa membuat route menjadi dinamis, sehingga prerendering statis tetap berfungsi. Route Handlers dan Server Actions tidak memiliki segmen route: kirim bahasanya sendiri dengan `getT("home", { lng })`.

Untuk `<Trans>` di Server Component, import dari `react-i18next/TransWithoutContext` dan kirim `t` serta `i18n`.

</Step>
<Step number={7} title="Gunakan terjemahan di Client Components dengan useT">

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

`useT` berfungsi karena root layout membungkus aplikasi dengan `I18nProvider`. `<Trans>` untuk Client Components diekspor dari `next-i18next/client`.

</Step>
<Step number={8} title="Beri tipe pada key terjemahan Anda">

Arahkan `i18next` ke file bahasa Inggris Anda. TypeScript kemudian memeriksa setiap key yang dikirim ke `t()`, di server maupun di client.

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

Dengan ini, `t("counter.increment")` berhasil dikompilasi dan `t("counter.incremnt")` gagal. TypeScript tidak memeriksa apakah file bahasa Prancis memiliki key yang sama.

</Step>
<Step number={9} title="Ganti bahasa" isOptional={true}>

Dengan locale di URL, mengganti bahasa berarti bernavigasi ke path yang sama dengan prefix lain:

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
    <nav aria-label="Pemilih bahasa">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Proxy menyimpan bahasa baru di cookie untuk kunjungan berikutnya. Tanpa locale di URL (`localeInPath: false`), gunakan hook `useChangeLanguage()` dari `next-i18next/client`.

</Step>
<Step number={10} title="Terjemahkan metadata dan tambahkan hreflang" isOptional={true}>

`getT` juga berfungsi di `generateMetadata`. Tambahkan `alternates.languages` agar Next.js me-render link `hreflang`:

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
<Step number={11} title="Cantumkan setiap locale di sitemap" isOptional={true}>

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

Inilah alasan matcher proxy di atas mengecualikan `sitemap.xml` dan `robots.txt`: jika tidak, keduanya akan di-redirect ke `/en/sitemap.xml`. Di `robots.txt`, larang route privat di bawah setiap prefix (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). [Panduan i18n dan SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md) membahas sisanya.

</Step>
</Steps>

### Pages Router

Proyek Pages Router tetap memakai API v15 dari `next-i18next/pages`: `appWithTranslation` di `_app`, `serverSideTranslations` di `getStaticProps`. Kedua router bisa berjalan di aplikasi yang sama selama migrasi; setup-nya dijelaskan di [README next-i18next](https://github.com/i18next/next-i18next).

## Apa kata benchmark tentang next-i18next

[Benchmark i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) membangun aplikasi Next.js yang sama, 10 halaman dan 10 locale, dengan setiap library lalu mengukur apa yang sampai ke browser. `next-i18next` diuji pada versi 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Setup (gzip)                      | Ukuran library | Rata-rata JS halaman | Kebocoran locale lain | Kebocoran halaman lain |
| :-------------------------------- | -------------: | -------------------: | --------------------: | ---------------------: |
| Dasar (tanpa i18n)                |              - |             141.0 KB |                  0.0% |                   0.0% |
| `next-i18next`                    |        19.7 KB |             169.5 KB |                 50.0% |                  89.8% |
| `@intlayer/next-i18next` (compat) |         9.4 KB |             150.7 KB |                  0.0% |                   0.0% |
| `next-intlayer` (Intlayer native) |         5.5 KB |             141.3 KB |                  0.0% |                   0.0% |

Yang perlu diingat:

- Ketika semua namespace dimuat di root, 89.8% konten terjemahan yang diterima sebuah halaman milik halaman lain. Panggil `getT("namespace")` per halaman dan kirim ke `getResources()` hanya namespace yang dipakai Client Components Anda.
- Agar locale lain tidak masuk ke HTML, kirim bahasa saat ini dan fallback ke `getResources()`, seperti di langkah 5.
- Provider dan hook-nya berbobot sekitar 19.7 KB gzip di setiap halaman, apa pun kontennya.

## Sudah memakai next-i18next?

Adapter [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md) mengganti runtime melalui plugin di `next.config.ts` dan mempertahankan import serta komponen next-i18next Anda apa adanya. Adapter inilah baris "compat" di tabel di atas. Untuk kode i18next biasa, ada [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/i18next.md). [Panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-i18next_to_intlayer.md) membahas peralihannya langkah demi langkah.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah next-i18next mendukung Next.js App Router?">

Ya, sejak versi 16. Library ini menyediakan `getT()` untuk Server Components, `useT()` untuk Client Components, dan `createProxy()` untuk deteksi locale. API Pages Router dipindahkan ke `next-i18next/pages`.

</Question>

<Question title="Bagaimana cara memakai next-i18next di Server Components?">

Panggil `const { t } = await getT("namespace")` di Server Component, layout, atau `generateMetadata` mana pun. Panggil `initServerI18next(config)` sekali di root layout terlebih dahulu. Di Route Handlers dan Server Actions, kirim bahasanya dengan `getT("namespace", { lng })`.

</Question>

<Question title="Bagaimana cara memuat hanya namespace yang dibutuhkan sebuah halaman?">

Di server, `getT("home")` memuat namespace `home` untuk halaman tersebut. Untuk client, kirim daftar namespace dan bahasa ke `getResources(i18n, namespaces, languages)`, jika tidak fungsi ini akan menserialisasi semuanya.

</Question>

<Question title="Sebaiknya pakai next-i18next atau next-intl?">

Keduanya mendukung App Router dan Server Components. next-intl membaca pesan ICU. next-i18next mempertahankan ekosistem i18next: plugin, backend, dan key plural `_one` / `_other`. [Perbandingannya](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md) membahas ukuran bundle, tipe, dan routing.

</Question>

<Question title="Apakah saya masih membutuhkan middleware.ts?">

Di Next.js 16, gunakan `proxy.ts` dengan `createProxy`. `createMiddleware` dari `next-i18next/middleware` dipertahankan untuk Next.js 15 dan versi sebelumnya.

</Question>

</FAQ>

## Lebih lanjut

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [Setup next-intl di Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_next-intl.md)
- [Setup Intlayer di Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)
- [Internasionalisasi dan SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md)
- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Begitu Anda punya namespace seperti common.json dan about.json yang bertipe lewat module augmentation i18next, secara efektif Anda sudah mendefinisikan schema konten. Pertanyaan berikutnya adalah di mana schema itu disimpan dan siapa yang mengeditnya. Sanity memperlakukannya sebagai elemen utama: Anda memodelkan field, referensi, dan validasi di kode, dan editor bekerja dengan model yang sama di Sanity Studio alih-alih mengedit JSON per locale secara manual.

Konten disimpan di Content Lake sebagai JSON terstruktur, bisa di-query lewat GROQ dan disajikan melalui API, dengan locale sebagai field, bukan folder. Untuk setup Next.js App Router, Anda bisa mengambil namespace di server, meneruskannya ke provider i18n persis seperti yang diharapkan pola ini, dan membiarkan sumber yang sama memasok aplikasi, email, dan agent. Seiring bertambahnya locale dan surface, schema tetap menjadi kontraknya; lapisan delivery tetap i18next.

</Sponsor>
