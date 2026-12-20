---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide diakuisisi GT: perlukah migrasi pada 2027?"
description: "Paraglide JS kini menjadi bagian dari General Translation. Pelajari cara pindah ke Intlayer, mengekstrak pesan dari komponen, dan hanya mengirim locale saat ini."
keywords:
  - Paraglide
  - Paraglide JS
  - Migrasi
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Internasionalisasi
  - i18n
  - Ukuran bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Mengapa mempertimbangkan migrasi dari Paraglide JS pada 2027?

Paraglide JS adalah salah satu pustaka i18n yang direkomendasikan TanStack. Panduan i18n resmi TanStack Router dan contoh `start-i18n-paraglide` sama-sama menggunakannya.

Pada 16 November 2026, Paraglide JS bergabung dengan General Translation (GT). Lisensinya tetap MIT dan aplikasi yang ada tetap berjalan. Namun arahnya berubah: [README Paraglide](https://github.com/opral/paraglide-js) kini merekomendasikan General Translation untuk menerjemahkan file pesan, sedangkan GT menawarkan SDK sendiri, [`gt-react` atau `gt-next`](https://github.com/generaltranslation/gt), untuk menempatkan teks kembali di komponen.

Risikonya adalah pemeliharaan Paraglide memburuk dalam beberapa bulan mendatang. Pengumuman menyebut tim GT kini memelihara proyek, tetapi tidak menyatakan bahwa penciptanya atau Inlang, perusahaan di balik Paraglide.js, bergabung dengan GT. Hampir semua mantan pengembang inti sudah pindah ke perusahaan lain.
GT juga memiliki SDK sendiri untuk dipromosikan, yang masih jauh dari matang pada Desember 2026 (lihat di bawah). Perbaikan bug dan keamanan dijanjikan, tetapi roadmap berfokus pada CLI penerjemahan, dashboard, dan inferensi GT. Unduhan npm mingguan [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) turun dari 1,51 juta (7–13 November) menjadi 1,32 juta (27 November–3 Desember), sekitar 13%. Pekan Thanksgiving AS ada pada periode kedua, sehingga sebagian penurunan bersifat musiman.

Panduan ini untuk Anda yang tidak ingin bergantung pada perusahaan penjual terjemahan. Intlayer menghasilkan terjemahan gratis di komputer Anda, memakai API key sendiri (OpenAI, Anthropic, Mistral...) atau model lokal di Ollama maupun LM Studio.

<TOC/>

## Keunggulan Paraglide

Paraglide mengompilasi setiap pesan menjadi fungsi JavaScript tersendiri (`m.hero_title()`). Halaman hanya mengimpor fungsi yang dipanggil, sehingga bundler membuang pesan halaman lain. Dalam [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md), kebocoran konten halaman lain pada Paraglide adalah 0%, sedangkan sebagian besar pustaka mengirim satu JSON besar per locale.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)

## Biayanya

Setiap fungsi pesan mengimpor teks semua locale:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Pengunjung berbahasa Prancis mengunduh versi Inggris, Spanyol, Jerman... untuk setiap string halaman. Dengan dua locale, setengah terjemahan menjadi beban sia-sia. Dengan sepuluh locale, 90% konten terjemahan yang dikirim tidak pernah tampil. Paraglide tidak memiliki mode dinamis untuk mengatasinya, dan memuat tiap fungsi pesan secara lazy berarti ribuan permintaan.

Biaya kedua adalah `getLocale()`. Tanpa provider, setiap `m.key()` menentukan locale lagi (cookie, storage, URL). Halaman dengan 200 string melakukannya 200 kali per render.

Rincian ada di [Apakah Intlayer lebih ringan daripada Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_intlayer_lighter_than_paraglide.md).

- [Apakah Intlayer lebih ringan daripada Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_intlayer_lighter_than_paraglide.md)

## Dibuat untuk Svelte, kurang cocok untuk React

Paraglide menghasilkan JavaScript biasa di codebase, sehingga hasilnya bisa digunakan di Svelte, Vue, vanilla JS, atau React. Dalam template Svelte, `{m.hero_title()}` terasa wajar, dan tree shaking-nya bekerja paling baik dalam benchmark Svelte + Vite.

- Di React, satu pemanggilan fungsi per string (`<>{m.hero_title()}</>`) dapat dianggap anti-pattern.
- React tidak tahu hasilnya bergantung pada locale, sehingga perubahan locale tidak memicu render ulang. Secara default, `setLocale()` Paraglide memuat ulang seluruh halaman.
- Pemanggilan diulang pada setiap render setiap komponen, termasuk penentuan locale.
- Konten kaya (tautan atau `<strong>` dalam kalimat) tidak cocok dengan fungsi yang mengembalikan string.

Intlayer juga mendukung banyak framework, tetapi dengan integrasi khusus sesuai cara masing-masing melakukan render: context dan Server Components React, refs Vue, stores Svelte, signals Solid dan Angular, serta Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro, dan framework server seperti Express atau Hono.

## Bagaimana dengan General Translation?

GT adalah framework muda dengan bisnis penerjemahan AI melalui CDN-nya. Kami membedah aplikasi produksi berbasis `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/t3code_i18n_reverse_engineered.md)) dan menemukan:

- runtime **38 KB** setelah gzip, sekitar dua kali `react-i18next`;
- satu katalog per locale untuk seluruh aplikasi, sehingga **63%** yang dimuat pengguna Prancis berasal dari layar yang belum dibuka;
- setiap string dikirim **dua kali**: sumber Inggris dalam kode dan terjemahan dalam katalog;
- key string berupa hash teks Inggris, sehingga koreksi typo merusak key.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/t3code_i18n_reverse_engineered.md)

Jika memilih Paraglide karena ukuran bundle, GT bergerak ke arah sebaliknya.

## Mengapa Intlayer

Intlayer juga mengimpor kamus di tempat pemakaiannya, sehingga konten halaman lain tidak ikut. Dengan `importMode: "dynamic"`, hanya locale saat ini yang dimuat, hal yang tidak dapat dilakukan Paraglide. Provider membaca locale sekali per render, bukan per string, dan compiler mengekstrak teks JSX saat build.

TanStack Start, 10 halaman, setelah gzip:

| Konfigurasi                        | Rata-rata JS halaman | Di atas dasar | Kebocoran locale | Kebocoran halaman lain |
| ---------------------------------- | -------------------- | ------------- | ---------------- | ---------------------- |
| Dasar (tanpa i18n)                 | 111.0 KB             | -             | 0.0%             | 0.0%                   |
| `paraglide` (strategi apa pun)     | 125.1 KB             | +14.1 KB      | 49.7%            | 0.0%                   |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**         | **+7.6 KB**   | **0.0%**         | **0.0%**               |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Data lengkap: [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md), [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)
- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/nextjs.md)

## Perbandingan fitur

| Fitur                            | Intlayer                                                                  | Paraglide JS                                   | General Translation (`gt-react`, `gt-next`)           |
| -------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------- |
| **Pemelihara**                   | Tim Intlayer (Apache-2.0)                                                 | Tim GT sejak November 2026 (MIT)               | GT, perusahaan penerjemahan AI (SDK MIT)              |
| **Terjemahan dekat komponen**    | ✅ File konten berdampingan atau teks dengan compiler                     | ❌ Satu JSON per locale                        | ⚠️ Teks sumber inline, terjemahan dalam katalog pusat |
| **Integrasi TypeScript**         | ✅ Tipe otomatis                                                          | ✅ Fungsi pesan bertipe                        | ⚠️ Tidak ada key untuk diketik (hash teks sumber)     |
| **Deteksi terjemahan hilang**    | ✅ Error tipe, peringatan build, `npx intlayer test` di CI                | ⚠️ Fallback ke locale dasar                    | ⚠️ Fallback ke teks sumber                            |
| **Konten kaya (JSX, Markdown)**  | ✅ Dukungan langsung                                                      | ⚠️ Hanya string                                | ✅ JSX dalam `<T>`                                    |
| **Pluralisasi**                  | ✅ `plural()`, `enu()`                                                    | ✅ Varian                                      | ✅ `<Plural>`, `<Branch>`                             |
| **Routing lokal**                | ✅ Bawaan, path lokal (Next.js, Vite)                                     | ✅ `urlPatterns` dan rewrite router            | ✅ Middleware `gt-next`                               |
| **Pemisahan per halaman**        | ✅ Per kamus                                                              | ✅ Per pesan (tergantung bundler)              | ❌ Satu katalog per locale untuk seluruh app          |
| **Hanya memuat locale saat ini** | ✅ `importMode: "dynamic"` atau `"fetch"`                                 | ❌ Semua locale dalam setiap pesan             | ⚠️ Katalog ditambah sumber Inggris di kode            |
| **Penentuan locale**             | ✅ Sekali melalui provider                                                | ⚠️ Setiap pemanggilan pesan                    | ✅ Sekali melalui provider                            |
| **Ukuran runtime (gzip)**        | ~5 KB                                                                     | 1.8 KB ditambah runtime yang dihasilkan di app | ~38 KB                                                |
| **Penerjemahan AI**              | ✅ Gratis dengan API key atau model lokal (Ollama, LM Studio)             | ⚠️ Tidak bawaan, dokumentasi mengarah ke GT    | ⚠️ Layanan berbayar GT                                |
| **Editor visual / CMS**          | ✅ Editor lokal dan CMS opsional                                          | ⚠️ App inlang                                  | ✅ Dashboard GT yang dihosting                        |
| **Ekstensi VS Code**             | ✅ Definisi, ekstraksi, inlay hints, ganti nama key                       | ⚠️ Sherlock (inlang), lewat plugin             | ❌ Tidak ditemukan                                    |
| **LSP (Zed, Neovim, lainnya)**   | ✅ `@intlayer/lsp`                                                        | ❌ Tidak                                       | ❌ Tidak                                              |
| **Framework**                    | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backend, lainnya | Semua framework JS                             | React, Next.js, React Native, TanStack Start, Vue     |

> Ukuran runtime berasal dari [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md) dan [analisis T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/t3code_i18n_reverse_engineered.md). Lihat juga [ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md), dan [konfigurasi penyedia AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)
- [Analisis T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/t3code_i18n_reverse_engineered.md)
- [Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)
- [Konfigurasi penyedia AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md)

## Pemetaan API

| Paraglide JS                         | Intlayer                                                |
| ------------------------------------ | ------------------------------------------------------- |
| `project.inlang/settings.json`       | `intlayer.config.ts`                                    |
| `messages/{locale}.json`             | Teks komponen (compiler) atau `.content.ts`             |
| `m.hero_title()`                     | `Ship faster` di JSX atau `content.title`               |
| `m.greeting({ name })`               | `Hello {name}` di JSX atau `content.greeting({ name })` |
| `getLocale()` / `setLocale()`        | `useLocale()` dari `react-intlayer`                     |
| `localizeHref()`                     | `getLocalizedUrl()` dari `intlayer`                     |
| `paraglideMiddleware` di `server.ts` | Bawaan plugin Vite `intlayer()`                         |
| `rewrite` router (`deLocalizeUrl`)   | Segmen rute `{-$locale}`                                |
| `urlPatterns` (path lokal)           | `routing.rewrite` di `intlayer.config.ts`               |
| `paraglideVitePlugin`                | `intlayer()` dari `vite-intlayer`                       |

## Migrasi langkah demi langkah

Contoh berikut memakai TanStack Start dengan React. Langkah yang sama berlaku untuk Next.js, Svelte, Vue, atau Astro dengan package Intlayer yang sesuai.

<Steps>
<Step number={1} title="Instal Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Perintah mendeteksi framework, menginstal `intlayer`, `react-intlayer`, dan `vite-intlayer`, lalu membuat `intlayer.config.ts`. Pilih **Compiler** saat diminta.

</Step>
<Step number={2} title="Pindahkan locale dan aktifkan compiler">

Salin locale dari `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Ganti plugin Vite dan hapus middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

Plugin `intlayer()` menangani deteksi locale dan pengalihan yang sebelumnya dilakukan `paraglideMiddleware`. Anda dapat menghapus `src/server.ts` (atau pemanggilan middleware di dalamnya) serta blok `rewrite` di `src/router.tsx`.

</Step>
<Step number={4} title="Pindahkan rute ke bawah {-$locale}">

Paraglide menghapus prefiks locale melalui rewrite router. Intlayer memakai segmen rute opsional, sehingga TanStack Router tetap mengetahui locale dan tautan bertipe tetap bekerja:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[Panduan TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md) menyediakan `route.tsx` lengkap, root layout, tautan lokal, dan pengalih locale.

- [Panduan TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Kembalikan string ke komponen">

Ganti setiap `m.key()` dengan teks Inggris yang dikembalikannya:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Komponen tidak lagi mengimpor pesan atau merujuk key. Pada codebase besar, berikan prompt berikut kepada agen coding:

```text
Hapus Paraglide JS dari proyek ini. Ganti setiap pemanggilan fungsi pesan
dari "paraglide/messages" (m.key() atau m.key({ ... })) dengan teks Inggris
dari messages/en.json. Tulis langsung di JSX atau sebagai string literal
pada atribut. Ubah placeholder {param} menjadi ekspresi JSX
({param}) atau template literal. Hapus impor yang tidak lagi digunakan.
Jangan ubah messages/*.json dulu.
```

</Step>
<Step number={6} title="Biarkan compiler mengekstrak konten">

Jalankan server pengembangan atau build. Compiler mendeteksi teks untuk pengguna dalam komponen (teks JSX, `title`, `placeholder`, `alt`, `aria-label`...), menulis file konten di samping komponen, dan mengganti teks dengan `useIntlayer()` dalam hasil build. File sumber tetap seperti yang Anda tulis.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Kecualikan string dari ekstraksi (merek, ID) dengan komentar `intlayer-ignore-next-line`. Lihat [dokumentasi compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md).

- [Dokumentasi compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Step>
<Step number={7} title="Pulihkan terjemahan yang ada">

File hasil ekstraksi baru berisi bahasa Inggris. Terjemahan Prancis, Spanyol, dan lainnya masih ada di `messages/*.json`. Salin sebelum menghapus apa pun:

```text
Untuk setiap file *.content.json hasil compiler Intlayer, temukan nilai Inggris
di messages/en.json, ambil key yang sama dari messages/{locale}.json, lalu
tambahkan di bawah "translation" untuk setiap locale.
Ubah placeholder {param} menjadi {{param}}.
```

Periksa bahwa tidak ada yang hilang, lalu terjemahkan sisanya dengan API key sendiri atau model lokal:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Hapus Paraglide">

Hapus `project.inlang/`, `messages/`, `src/paraglide/`, dan dependensi `@inlang/paraglide-js`. Buka visualizer bundle: setiap halaman seharusnya hanya membawa kontennya sendiri dalam satu locale.

</Step>
</Steps>

## Lebih suka file konten eksplisit?

Compiler bersifat opsional. Jika ingin menulis file konten sendiri, deklarasikan di samping komponen:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      id: "Rilis aplikasi Anda dalam setiap bahasa",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        id: "Halo {{name}}, selamat datang kembali",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Untuk mengonversi komponen yang ada menjadi file konten sekaligus, jalankan `npx intlayer extract`. Baca [Compiler atau i18n deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md) untuk memilih pendekatan.

- [Compiler atau i18n deklaratif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Apakah Paraglide JS masih dipelihara?">

Ya. General Translation menyatakan Paraglide tetap gratis dengan lisensi MIT dan perbaikan bug serta keamanan akan berlanjut. Pekerjaan baru berfokus pada CLI penerjemahan, dashboard, dan inferensi GT.

</Question>

<Question title="Bisakah mempertahankan file messages/*.json tanpa migrasi?">

Sebagian. Sebuah [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "icu"` membaca `messages/{locale}.json` sebagai kamus Intlayer, dan pesan `{param}` sederhana berfungsi apa adanya. Varian plural Paraglide memiliki bentuk yang berbeda dan perlu ditulis ulang dengan [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md). Anda juga tetap memiliki satu kamus besar, sehingga kehilangan pemecahan per halaman.

- [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md)

</Question>

<Question title="Apakah URL lokal saya berubah?">

Tidak, selama mode routing sama. `prefix-no-default` menghasilkan `/about` dan `/fr/about`, seperti pola strategi `url` default Paraglide. Path lokal (`/fr/a-propos`) diatur dalam `routing.rewrite`; lihat [Rewrite URL khusus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md).

- [Rewrite URL khusus](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md)

</Question>

<Question title="Bisakah migrasi satu halaman setiap kali?">

Ya. Paraglide dan Intlayer tidak berbagi apa pun saat runtime, sehingga dapat berjalan berdampingan selama migrasi komponen. Hapus Paraglide setelah import `m.` terakhir hilang.

</Question>

</FAQ>

## Bacaan lanjutan

- [Apakah Intlayer lebih ringan daripada Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/is_intlayer_lighter_than_paraglide.md)
- [i18n TanStack Start dengan Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/i18n_using_tanstack-start_paraglide.md)
- [Membedah i18n T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/t3code_i18n_reverse_engineered.md)
- [Compiler Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)
- [Optimasi bundle dan `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
