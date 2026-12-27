---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari svelte-i18n ke Intlayer"
description: "Migrasikan aplikasi Svelte atau SvelteKit dari svelte-i18n ke Intlayer langkah demi langkah. Store $_, $date, dan $number tetap berfungsi dengan compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrasi dari svelte-i18n ke Intlayer

## Mengapa migrasi dari svelte-i18n ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Intlayer hanya mengirim kamus yang dipakai setiap halaman, bukan seluruh file locale. Library native `svelte-intlayer` berukuran **3,8 KiB** gzip, dibandingkan 16,6 KiB untuk `svelte-i18n`. Pada aplikasi yang sama dengan 10 halaman dan 10 bahasa, satu halaman mengunduh **42,7 KB** JavaScript alih-alih 55,9 KB dengan scoped dynamic loading, dan 62,2 KB alih-alih 106,3 KB dengan static loading ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/svelte.md)). Angka ini mengukur `svelte-intlayer` native, bukan compat adapter.

![Ukuran library yang diukur pada Svelte, gzip: 3,8 KiB untuk svelte-intlayer, 16,6 KiB untuk svelte-i18n, 1,8 KiB untuk paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Kemudahan pemeliharaan">

Kamus **memiliki tipe**: dengan `useIntlayer`, key atau field yang salah adalah error TypeScript. Id `$_` tetap berupa string biasa. Konten dapat diletakkan berdampingan dengan komponen yang memakainya.

</Accordion>
<Accordion header="Agen AI">

Konten yang berdekatan dengan komponen **mengurangi konteks yang dibutuhkan** LLM. Intlayer menyediakan **CLI** untuk menguji terjemahan yang hilang, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**, **[server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**, dan **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**.

</Accordion>
<Accordion header="Otomatisasi">

Terjemahkan pesan yang hilang di pipeline CI/CD dengan LLM pilihan Anda, atau di latar belakang dengan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md).

</Accordion>
<Accordion header="Skalabilitas bersama non-developer">

Intlayer menyediakan **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)** self-hosted dan **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_studio.md)** agar penerjemah dan copywriter dapat mengedit konten secara real-time.

</Accordion>
</AccordionGroup>

> Untuk memahami asal-usul library ini, baca [sejarah i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md).

## Strategi migrasi

1. **Compat adapter (disarankan untuk aplikasi yang sudah ada)**: instal `@intlayer/svelte-i18n`. Package ini mengekspos API yang sama dengan `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) dan menyajikan pesan dari kamus Intlayer. ICU MessageFormat berfungsi seperti sebelumnya.
2. **Migrasi penuh**: ganti store svelte-i18n secara bertahap dengan `useIntlayer` dari `svelte-intlayer` dan file `.content.ts` di samping komponen Anda.

## Daftar isi

<TOC/>

## Migrasi cepat

<Steps>
<Step number={1} title="Penyiapan cepat dengan `intlayer init`">

Jalankan perintah `init` di root proyek Anda:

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

Perintah ini mendeteksi `svelte-i18n` dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/svelte-i18n`
- memindahkan `svelte-i18n` ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- menambahkan `svelteI18n()` ke `vite.config.ts`
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan, lalu lanjutkan ke langkah 5. Di content rule, setel `format: "icu"`: saat ini `init` menulis `i18next`, yang mencetak `{name}` sebagai teks biasa.

</Step>
<Step number={2} title="Instal paket Intlayer">

Instal paket Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Biarkan `svelte-i18n` tetap terinstal (`devDependencies` sudah cukup): import `svelte-i18n` yang tidak diubah mengambil tipe TypeScript darinya.

</Step>
<Step number={3} title="Konfigurasi Intlayer">

Arahkan aturan konten ke file terjemahan Anda yang sudah ada. Dengan satu file per namespace (`src/locales/en/home.json`), setiap file menjadi kamus:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` diresolve ke field `title` dari kamus `home`. Jika Anda menggunakan satu file per locale (`src/locales/en.json`) dengan namespace bersarang, gunakan `content: ({ locale }) => \`./src/locales/${locale}.json\`` sebagai gantinya: setiap key tingkat atas menjadi sebuah kamus.

</Step>
<Step number={4} title="Tambahkan plugin Vite">

`svelteI18n()` menjalankan build Intlayer dan membuat alias `svelte-i18n` ke `@intlayer/svelte-i18n`, tanpa perubahan pada file sumber.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Untuk SvelteKit, tambahkan `svelteI18n()` setelah `sveltekit()` di array `plugins` yang sama.

</Step>
<Step number={5} title="Sederhanakan penyiapan i18n">

Pertahankan `init()`, tetapi hapus `register()` dan `addMessages()`: pesan berasal dari kamus Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Komponen Anda tetap berfungsi tanpa perubahan:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Mengatur `$locale = 'fr'` mengganti bahasa untuk store svelte-i18n maupun `useIntlayer`.

## Migrasi penuh

<Steps>
<Step number={6} title="Penggantian nama import secara eksplisit (opsional)" isOptional={true}>

Plugin Vite sudah menangani alias. Untuk membuat dependensi menjadi eksplisit:

| Sebelum                                      | Sesudah                                                |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Pindahkan konten ke file .content.ts" isOptional={true}>

Komponen baru dapat menggunakan konten Intlayer native, berdampingan dengan pemanggilan svelte-i18n yang sudah ada:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Aktifkan terjemahan berbasis AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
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

Terjemahan yang diisi ditulis kembali ke file JSON Anda. Lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk konfigurasi AI.

</Step>
</Steps>

## Yang dapat Anda hapus setelah migrasi

| File / pola                                | Mengapa tidak diperlukan lagi               |
| ------------------------------------------ | ------------------------------------------- |
| Pemanggilan `register()` / `addMessages()` | Kamus dikompilasi dan dimuat oleh Intlayer. |
| `waitLocale()` sebelum render              | Pesan tersedia begitu locale ditetapkan.    |

## Konfigurasi TypeScript

Sertakan tipe yang dihasilkan di `tsconfig.json` Anda:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Konfigurasi Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya masih bisa memuat sebagian pesan saat runtime dengan register() milik svelte-i18n?">

Bisa. Adapter mempertahankan `register()`, `addMessages()`, dan `waitLocale()` untuk katalog yang berada di luar Intlayer, seperti pesan yang di-fetch dari API Anda sendiri. Pesan yang berasal dari file content rule tidak memerlukan satu pun, jadi hapus loader yang meng-import file tersebut.

</Question>

<Question title="Bagaimana cara beralih dari satu file en.json ke konten per komponen di Svelte?">

Mulai dengan ``content: ({ locale }) => `./src/locales/${locale}.json` ``, sehingga setiap key tingkat pertama menjadi dictionary dan pemanggilan `$_` tetap sama. Lalu pindahkan satu key demi satu ke file `.content.ts` di sebelah komponennya, baca dengan `useIntlayer` dari `svelte-intlayer`, dan hapus key tersebut dari setiap file JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)
- [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [Intlayer dengan Vite dan Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+svelte.md)
- [Intlayer dengan SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_svelte_kit.md)
- [Editor visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
