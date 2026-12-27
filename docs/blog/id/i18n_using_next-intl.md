---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl di Next.js 16: Panduan Setup App Router"
description: "Setup next-intl di Next.js 16 dengan next/root-params dan proxy.ts, lihat perbedaannya di Next.js 14 dan 15, lalu otomatiskan terjemahan dengan Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - internasionalisasi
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

# Cara setup next-intl di Next.js 16 (App Router)

Sejak Next.js 16.3, next-intl membaca locale dari `next/root-params`. Halaman Anda tetap statis tanpa `setRequestLocale`. Bagian pertama menyiapkannya, bagian kedua membiarkan Intlayer mengekstrak dan menerjemahkan konten dari aplikasi yang sama.

## Daftar Isi

<TOC/>

## Perbedaan menurut versi Next.js Anda

| Next.js          | File routing    | Cara next-intl membaca locale            | Agar halaman tetap statis                                                   |
| :--------------- | :-------------- | :--------------------------------------- | :-------------------------------------------------------------------------- |
| 16.3+            | `proxy.ts`      | `next/root-params`                       | `generateStaticParams` di root layout                                       |
| 16.0 sampai 16.2 | `proxy.ts`      | `next/root-params`, di balik flag        | `generateStaticParams` di root layout                                       |
| 15.5             | `middleware.ts` | `next/root-params`, di balik flag        | `generateStaticParams` di root layout                                       |
| Sampai 15.4      | `middleware.ts` | `requestLocale`, dikirim oleh middleware | `generateStaticParams`, dan `setRequestLocale` di setiap layout dan halaman |

Flag-nya adalah `experimental: { rootParams: true }` di `next.config.ts`. `requestLocale` dan `setRequestLocale` masih berfungsi di versi terbaru, tetapi next-intl kini menyebutnya legacy.

## Bagian 1: Setup next-intl

Jika coding agent yang menulis setup-nya, berikan prompt ini dan gunakan langkah-langkah di bawah untuk memeriksa hasilnya:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Instal next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Lalu daftarkan plugin-nya. Plugin ini menemukan `src/i18n/request.ts` sendiri.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Deklarasikan locale dan proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy mengambil locale dari URL, lalu dari cookie `NEXT_LOCALE`, lalu dari bahasa browser.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Muat pesan dengan getRequestConfig">

Buat satu file JSON per locale. Level pertama dari key adalah namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Request config memuatnya. File inilah yang bergantung pada versi Next.js Anda.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 dan yang lebih baru'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` mengambil namanya dari folder `[locale]`. Sebelum 16.3, aktifkan flag `rootParams`, atau build gagal pada import ini.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 dan yang lebih lama'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Panggil `setRequestLocale(locale)` di setiap layout dan halaman, sebelum fungsi next-intl lainnya. Halaman yang melewatkannya akan dirender pada setiap request.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Pindahkan route ke app/[locale]">

`[locale]/layout.tsx` harus menjadi root layout, yaitu yang merender `<html>`. Jika tidak, `locale` bukan root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` mengirim semua pesan ke browser, termasuk pesan dari halaman lain. Di aplikasi besar, beri prop `messages` yang hanya berisi namespace yang dibutuhkan halaman.

</Step>
<Step number={5} title="Baca pesan Anda: useTranslations vs getTranslations">

| Di mana                                             | API                                                     |
| :-------------------------------------------------- | :------------------------------------------------------ |
| Server Component async, `generateMetadata`          | `await getTranslations("about")`                        |
| Client Component, Server Component yang tidak async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                      | `await getTranslations({ locale, namespace: "about" })` |

Root params tidak ada di Server Actions dan Route Handlers, jadi berikan locale sendiri di sana.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Jalankan `next build` untuk memeriksa hasilnya. Setiap halaman harus muncul sekali per locale dengan `●`. `ƒ` berarti halaman dirender pada setiap request.

Untuk `hreflang`, sitemap, dan `robots.txt`, lihat [Internasionalisasi dan SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md).

- [Internasionalisasi dan SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/internationalization_and_SEO.md)

## Bagian 2: Otomatiskan konten dengan Intlayer

next-intl menampilkan pesan Anda. Anda tetap harus menulis key, memindahkan string ke JSON, dan menerjemahkan setiap file. Intlayer bisa mengambil alih pekerjaan itu tanpa mengganti panggilan `useTranslations` Anda.

<Steps>
<Step number={1} title="Jalankan intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Perintah ini mendeteksi next-intl dan mengubah empat hal:

| Apa                  | Perubahan                                                                                                              |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| Package              | Menambahkan `intlayer`, `next-intlayer`, dan `@intlayer/next-intl`, serta memindahkan `next-intl` ke `devDependencies` |
| `next.config.ts`     | Mengimpor plugin dari `@intlayer/next-intl/plugin`                                                                     |
| `intlayer.config.ts` | File baru, berisi locale Anda dan path pesan JSON Anda                                                                 |
| Tipe, `.gitignore`   | Menambahkan folder `.intlayer` yang digenerate                                                                         |

Komponen, route, dan file JSON Anda tetap seperti semula.

</Step>
<Step number={2} title="Periksa routing">

[Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md) menjawab import `next-intl` di kode Anda. Dua hal yang perlu diperiksa setelah `init`:

- Di `intlayer.config.ts`, atur `routing.enableProxy` ke `true`. `proxy.ts` Anda kini melewati Intlayer, dan tidak melakukan apa pun selama nilainya `false`.
- Adapter belum membaca `next/root-params`. Panggil `setRequestLocale` di layout dan halaman Anda agar tetap statis, seperti di Next.js 15.4.

- [Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)

</Step>
<Step number={3} title="Ekstrak teks hard-coded">

Tulis komponen Anda dengan teks biasa, lalu jalankan:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Teksnya masuk ke file konten, dan komponen membacanya dari sana:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Secara default, teks masuk ke file `.content.ts` di sebelah komponen. Untuk menyimpan semuanya di file JSON next-intl Anda, tambahkan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)

</Step>
<Step number={4} title="Atau biarkan compiler melakukannya">

[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) mengekstrak teks saat Next.js melakukan build, dan tidak menyentuh komponen Anda. Instal `@intlayer/babel`, lalu aktifkan:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Anda ingin                                                        | Gunakan            |
| :---------------------------------------------------------------- | :----------------- |
| Meninjau setiap perubahan, atau merapikan aplikasi yang sudah ada | `intlayer extract` |
| Menulis teks biasa dan tidak pernah mengelola key                 | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Step>
<Step number={5} title="Terjemahkan yang belum ada">

```bash
npx intlayer fill
```

`fill` menerjemahkan locale yang belum ada dengan provider AI dan key yang diatur di `intlayer.config.ts`, dan mempertahankan terjemahan yang sudah ada. Jalankan sebelum build produksi: file konten baru hanya berisi locale default Anda, dan TypeScript menolaknya sampai locale lain tersedia. `npx intlayer test` menampilkan apa yang belum ada, misalnya di CI Anda.

- [Perintah `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)
- [Perintah `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/test.md)

</Step>
<Step number={6} title="Siapkan editor dan agent Anda">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md) memahami `useTranslations` dan `getTranslations`. Arahkan kursor ke sebuah key untuk membaca terjemahannya, klik untuk membuka pesannya, dan ekstrak teks dari petunjuk di akhir barisnya.

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md) dan [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md) memberi coding agent Anda dokumentasi dan perintah Intlayer, jadi Anda bisa memintanya "ekstrak dan terjemahkan halaman harga".

- [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)

</Step>
</Steps>

[Template next-intl](https://github.com/aymericzip/next-intl-template) adalah aplikasi lengkap yang berjalan dengan adapter ini.

## Ukuran bundle: next-intl dan adapter

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md) membangun aplikasi yang sama, 10 halaman dan 10 locale, dengan setiap setup (`next-intl` 4.14.2) lalu mengukur apa yang dikirim ke browser.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Angka kunci (gzip):

| Setup                             | Ukuran library | Rata-rata JS halaman | Kebocoran locale lain | Kebocoran halaman lain |
| :-------------------------------- | -------------: | -------------------: | --------------------: | ---------------------: |
| Dasar (tanpa i18n)                |              - |             141.0 KB |                  0.0% |                   0.0% |
| `next-intl`                       |        14.7 KB |             153.6 KB |                  4.2% |                  89.8% |
| `@intlayer/next-intl` (compat)    |         8.0 KB |             148.7 KB |                  0.0% |                   0.0% |
| `next-intlayer` (Intlayer native) |         5.5 KB |             141.3 KB |                  0.0% |                   0.0% |

Dalam setup `next-intl`, semua pesan dimuat di satu layout bersama. Itu sebabnya 89.8% teks yang dikirim ke sebuah halaman milik halaman lain.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya masih membutuhkan setRequestLocale dengan next-intl?">

Sejak Next.js 16.3 tidak, jika `src/i18n/request.ts` membaca locale dari `next/root-params`. Dari 15.5 sampai 16.2, aktifkan `experimental.rootParams` dulu. Di versi yang lebih lama, panggil di setiap layout dan halaman yang ingin Anda buat statis.

</Question>

<Question title="Apakah next-intl berfungsi dengan Next.js 16 dan proxy.ts?">

Ya. Next.js 16 mengganti nama `middleware.ts` menjadi `proxy.ts`. Isi filenya tidak berubah.

</Question>

<Question title="Apakah saya membutuhkan NextIntlClientProvider?">

Hanya untuk Client Component yang memanggil hook next-intl. Server Component membaca request config secara langsung.

</Question>

<Question title="Apakah saya harus menulis ulang kode next-intl untuk memakai Intlayer?">

Tidak. `@intlayer/next-intl` punya API yang sama, jadi panggilan `useTranslations` dan `getTranslations` Anda tetap ada. Anda bisa pindah ke `useIntlayer` satu komponen demi satu, atau tidak sama sekali.

</Question>

<Question title="next-intl atau next-i18next?">

Keduanya berfungsi dengan App Router. next-intl memakai pesan ICU, next-i18next memakai format dan plugin i18next. Lihat [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Lebih lanjut

- [Migrasi dari next-intl ke Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer dengan Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)
- [Referensi `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)
- [Rangkaian benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)
