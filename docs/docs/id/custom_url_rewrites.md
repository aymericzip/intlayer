---
createdAt: 2024-08-13
updatedAt: 2026-12-26
priority: 8
title: "Penulisan ulang URL: path terlokalisasi"
description: Pelajari cara mengonfigurasi dan menggunakan penulisan ulang URL kustom di Intlayer untuk menentukan jalur spesifik per locale.
keywords:
  - Penulisan Ulang URL Kustom
  - Routing
  - Internationalization
  - i18n
slugs:
  - doc
  - concept
  - custom_url_rewrites
history:
  - version: 8.0.0
    date: 2026-01-25
    changes: "Mengimplementasikan penulisan ulang URL terpusat dengan formatter spesifik-framework dan hook useRewriteURL."
author: aymericzip
---

# Implementasi Penulisan Ulang URL Kustom

Intlayer mendukung penulisan ulang URL kustom, memungkinkan Anda menentukan jalur spesifik per locale yang berbeda dari struktur standar `/locale/path`. Ini memungkinkan URL seperti `/about` untuk bahasa Inggris dan `/a-propos` untuk bahasa Prancis sambil menjaga logika aplikasi internal tetap kanonik.

## Konfigurasi

Penulisan ulang URL kustom dikonfigurasikan di bagian `routing` dari file `intlayer.config.ts` Anda menggunakan formatter khusus framework.

<Tabs group='routers'>
  <Tab label="Next.js" value="nextjs">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { nextjsRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ... // konfigurasi lainnya
      routing: {
        mode: "prefix-no-default",
        rewrite: nextjsRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="React Router" value="reactrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { reactRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: reactRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="TanStack Router" value="tanstackrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { tanstackRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: tanstackRouterRewrite({
          "/$locale/about": {
            fr: "/$locale/a-propos",
            es: "/$locale/acerca-de",
          },
          "/$locale/products/$id": {
            fr: "/$locale/produits/$id",
            es: "/$locale/productos/$id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Vue Router" value="vuerouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { vueRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ... (konfigurasi lainnya)
      routing: {
        mode: "prefix-all",
        rewrite: vueRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { svelteKitRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ... (selengkapnya)
      routing: {
        mode: "prefix-all",
        rewrite: svelteKitRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Solid Router" value="solidrouter">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { solidRouterRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ... (selengkapnya)
      routing: {
        mode: "prefix-all",
        rewrite: solidRouterRewrite({
          "/:locale/about": {
            fr: "/:locale/a-propos",
            es: "/:locale/acerca-de",
          },
          "/:locale/products/:id": {
            fr: "/:locale/produits/:id",
            es: "/:locale/productos/:id",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

    ```typescript fileName="intlayer.config.ts"
    import { Locales, type IntlayerConfig } from "intlayer";
    import { nuxtRewrite } from "intlayer/routing";

    const config: IntlayerConfig = {
      // ...
      routing: {
        mode: "prefix-all",
        rewrite: nuxtRewrite({
          "/[locale]/about": {
            fr: "/[locale]/a-propos",
            es: "/[locale]/acerca-de",
          },
          "/[locale]/products/[id]": {
            fr: "/[locale]/produits/[id]",
            es: "/[locale]/productos/[id]",
          },
        }),
      },
    };

    export default config;
    ```

  </Tab>
</Tabs>

### Formatter yang Tersedia

Intlayer menyediakan formatter untuk semua framework populer:

- `nextjsRewrite`: Untuk Next.js App Router. Mendukung `[slug]`, `[...slug]` (1+), dan `[[...slug]]` (0+).
- `svelteKitRewrite`: Untuk SvelteKit. Mendukung `[slug]`, `[...path]` (0+), dan `[[optional]]` (0-1).
- `reactRouterRewrite`: Untuk React Router. Mendukung `:slug` dan `*` (0+).
- `vueRouterRewrite`: Untuk Vue Router 4. Mendukung `:slug`, `:slug?` (0-1), `:slug*` (0+), dan `:slug+` (1+).
- `solidRouterRewrite`: Untuk Solid Router. Mendukung `:slug` dan `*slug` (0+).
- `tanstackRouterRewrite`: Untuk TanStack Router. Mendukung `$slug` dan `*` (0+).
- `nuxtRewrite`: Untuk Nuxt 3. Mendukung `[slug]` dan `[...slug]` (0+).
- `viteRewrite`: Formatter umum untuk proyek berbasis Vite. Menormalkan sintaks untuk proxy Vite.

### Pola Lanjutan

Intlayer secara internal menormalkan pola-pola ini menjadi sintaks terpadu, memungkinkan pencocokan dan pembuatan path yang lebih canggih:

- **Segmen Opsional**: `[[optional]]` (SvelteKit) atau `:slug?` (Vue/React) didukung.
- **Catch-all (Nol atau lebih)**: `[[...slug]]` (Next.js), `[...path]` (SvelteKit/Nuxt), atau `*` (React/TanStack) memungkinkan mencocokkan beberapa segmen.
- **Catch-all Wajib (Satu atau lebih)**: `[...slug]` (Next.js) atau `:slug+` (Vue) memastikan setidaknya satu segmen ada.

## Koreksi URL di Sisi Klien: `useRewriteURL`

Untuk memastikan bilah alamat browser selalu mencerminkan URL terlokalisasi yang "cantik", Intlayer menyediakan hook `useRewriteURL`. Hook ini memperbarui URL secara diam-diam menggunakan `window.history.replaceState` ketika pengguna mendarat pada path kanonik.

### Penggunaan pada Frameworks

<Tabs group='framework'>
  <Tab label="Next.js" value="nextjs">

    ```tsx
    'use client';

    import { useRewriteURL } from "next-intlayer";

    const MyLayout = ({ children }) => {
      useRewriteURL(); // Secara otomatis memperbaiki /fr/about menjadi /fr/a-propos
      return <>{children}</>;
    };
    ```

  </Tab>

  <Tab label="React Router" value="reactrouter">

    ```tsx
    'use client';

    import { useRewriteURL } from "react-intlayer";

    const MyLayout = ({ children }) => {
      useRewriteURL(); // Secara otomatis mengoreksi /fr/about menjadi /fr/a-propos

      return <>{children}</>;
    };
    ```

  </Tab>

  <Tab label="Vue" value="vue">

    ```vue
    <script setup>
    import { useRewriteURL } from "vue-intlayer";

    useRewriteURL();
    </script>

    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx
    import { useRewriteURL } from "solid-intlayer";

    const Layout = (props) => {
      useRewriteURL();
      return <>{props.children}</>;
    };
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte
    <script>
    import { useRewriteURL } from "svelte-intlayer";

    useRewriteURL();
    </script>

    ```

  </Tab>
</Tabs>

## Integrasi Router & Proxies

Proxy sisi-server Intlayer (Vite & Next.js) secara otomatis menangani rewrite kustom untuk memastikan konsistensi SEO.

1. **Penulisan Ulang Internal**: Ketika seorang pengguna mengunjungi `/fr/a-propos`, proxy secara internal memetakan ke `/fr/about` sehingga framework Anda mencocokkan route yang benar.
2. **Pengalihan Otoritatif**: Jika pengguna mengetik `/fr/about` secara manual, proxy mengeluarkan pengalihan 307/302 ke `/fr/a-propos`, memastikan mesin pencari hanya mengindeks satu versi halaman tersebut.

### Integrasi Next.js

Integrasi Next.js sepenuhnya ditangani melalui middleware `intlayerProxy`.

```typescript fileName="middleware.ts"
import { intlayerProxy } from "next-intlayer/proxy";
import { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  return intlayerProxy(request);
}
```

### Integrasi Vite

Untuk SolidJS, Vue, dan Svelte, plugin Vite `intlayerProxy` mengelola rewrite selama pengembangan.

> Sejak Intlayer v9, `intlayerProxy()` digabungkan langsung ke dalam plugin `intlayer()` dan diaktifkan secara default melalui opsi `routing.enableProxy` (`true` secara default). Mendaftarkannya secara terpisah seperti yang ditunjukkan di bawah ini sekarang bersifat opsional, ini disimpan untuk kompatibilitas backward dan untuk setup yang perlu mengontrol urutan plugin. Atur `routing.enableProxy: false` untuk opt out.

- [catatan rilis v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/releases/v9.md)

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

## Fitur Utama

### 1. Rewrite Multi-Konteks

Setiap formatter menghasilkan sebuah `RewriteObject` yang berisi aturan khusus untuk berbagai konsumen:

- `url`: Dioptimalkan untuk pembuatan URL di sisi klien (menghapus segmen locale).
- `nextjs`: Mempertahankan `[locale]` untuk middleware Next.js.
- `vite`: Mempertahankan `:locale` untuk proxy Vite.

### 2. Normalisasi Pola Otomatis

Intlayer secara internal menormalkan semua sintaks pola (misalnya mengonversi `[param]` menjadi `:param`) sehingga pemacokan tetap konsisten terlepas dari framework sumber.

### 3. URL Otoritatif untuk SEO

Dengan menegakkan pengalihan dari jalur kanonik ke alias yang lebih rapi (pretty aliases), Intlayer mencegah masalah konten duplikat dan meningkatkan keterlihatan situs.

## Utilitas Inti

- `getLocalizedUrl(url, locale)`: Menghasilkan URL terlokalisasi yang mematuhi aturan penulisan ulang.
- `getCanonicalPath(path, locale)`: Menyelesaikan URL terlokalisasi kembali ke jalur kanonik internalnya.
- `getRewritePath(pathname, locale)`: Mendeteksi apakah sebuah pathname perlu dikoreksi ke alias terlokalisasi yang lebih rapi.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menerjemahkan URL slug di Next.js, misalnya /about menjadi /a-propos?">

Deklarasikan pasangannya di `routing.rewrite` dengan `nextjsRewrite` dari `intlayer/routing`, lalu tambahkan `intlayerProxy` dari `next-intlayer/proxy` ke middleware Anda. Folder route tetap memakai nama kanonik (`app/[locale]/about`). Proxy menyajikannya di `/fr/a-propos`, dan `getLocalizedUrl("/about", "fr")` menghasilkan link terjemahan tersebut.

</Question>

<Question title="Apakah URL rewrite Intlayer menerjemahkan slug dinamis dari CMS atau database?">

Tidak. Rule seperti `/[locale]/products/[id]` menerjemahkan segmen tetap (`products` menjadi `produits`) dan menyalin nilai `[id]` tanpa perubahan. Jika setiap produk atau artikel punya slug berbeda per bahasa, simpan slug tersebut bersama data Anda dan cari di route Anda. Untuk segelintir halaman tetap, Anda juga bisa mendeklarasikan satu rule literal per halaman.

</Question>

<Question title="Apakah tag hreflang dan sitemap memakai URL yang diterjemahkan?">

Ya. `getMultilingualUrls("/about")` menerapkan rewrite rule Anda ke setiap locale, sehingga entri bahasa Prancisnya adalah `/fr/a-propos`. `generateSitemap` membangun alternate `hreflang` dari fungsi yang sama. Berikan path kanonik (`/about`) ke kedua helper dan biarkan Intlayer menurunkan yang dilokalkan, sehingga path dideklarasikan di satu tempat.

</Question>

<Question title="Apakah URL terjemahan berfungsi di production dengan Vite?">

Ya, jika ada server yang menjalankan proxy. Plugin Vite `intlayer()` menangani rewrite di dev server dan preview server, dan build yang memakai `nitro/vite` menyertakan proxy sebagai server middleware. Di server Node.js Anda sendiri, pasang [`createIntlayerProxyHandler`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/packages/vite-intlayer/intlayerProxy.md) dari `vite-intlayer`. Host yang sepenuhnya statis tidak menjalankan middleware, jadi konfigurasikan rewrite di sana atau prerender path yang dilokalkan.

</Question>

</FAQ>
