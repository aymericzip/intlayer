---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari Lingui ke Intlayer"
description: "Migrasikan aplikasi React dari Lingui ke Intlayer langkah demi langkah. Macro Lingui, useLingui, dan <Trans> tetap berfungsi dengan compat adapter @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Menyiapkan macro dengan `@rolldown/plugin-babel` untuk `@vitejs/plugin-react` 6. Membaca file pesan dengan aturan konten sebagai ganti plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrasi dari Lingui ke Intlayer

## Mengapa migrasi dari Lingui ke Intlayer?

<AccordionGroup>
<Accordion header="Ukuran bundle">

Lingui memuat satu katalog terkompilasi per locale yang berisi semua pesan aplikasi. Intlayer membagi konten per kamus dan hanya mengirim apa yang dipakai setiap halaman.

Pada build statis TanStack Start (React), satu halaman mengunduh **135,0 KB** JavaScript gzip dengan `react-intlayer`, dibandingkan 181,6 KB dengan Lingui. Jika konten dipisah per halaman dan locale, halaman Lingui lebih ringan: 121,8 KB dibandingkan 127,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Kemudahan pemeliharaan">

Kamus Intlayer **sepenuhnya bertipe** dan dapat diletakkan di samping komponen yang menggunakannya. Tidak ada langkah `compile` yang perlu diingat: plugin bundler yang mem-build kamus, dan file `.content.ts` juga tidak memerlukan `extract`.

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

1. **Compat adapter (disarankan untuk aplikasi yang sudah ada)**: instal `@intlayer/lingui`. Package ini mengekspos API yang sama dengan `@lingui/core` dan `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) dan menyajikan pesan dari kamus Intlayer. Macro Anda (`` t`…` ``, `<Trans>`, `msg`, `plural`) tetap dikompilasi persis seperti sebelumnya.
2. **Migrasi penuh**: ganti pemanggilan Lingui secara bertahap dengan `useIntlayer` dan file `.content.ts` di samping komponen Anda.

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

Perintah ini mendeteksi Lingui dan menghubungkan Intlayer di belakangnya, tanpa mengubah komponen Anda:

- menginstal Intlayer dan adapter `@intlayer/lingui`
- memindahkan Lingui ke `devDependencies`, karena adapter menggantikan posisinya di bundle
- membuat `intlayer.config.ts` dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) yang mengarah ke file pesan Anda yang sudah ada
- mengarahkan import plugin Vite dari Lingui ke `@intlayer/lingui/plugin`
- tidak mengubah route, provider, dan layout Anda

Dengan `--interactive`, Anda juga dapat menambahkan tool opsional: terjemahan AI, workflow GitHub Actions, skill untuk agent, server MCP, ekstensi VS Code, dan Studio.

> Agent AI dan job CI tidak dapat menjawab prompt: jalankan `npx intlayer init` tanpa `--interactive`.

Perintah ini melewati apa yang sudah disiapkan, jadi aman untuk dijalankan ulang. Lihat [referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md) untuk semua opsi dan sub-perintah.

- [Referensi perintah `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/init.md)

Jika Anda menjalankan `init`, langkah 2 hingga 4 sudah selesai: periksa file yang dihasilkan untuk menyelesaikan migrasi cepat.

</Step>
<Step number={2} title="Instal paket Intlayer">

Instal paket Intlayer dan adapter kompatibilitas:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Biarkan `@lingui/core`, `@lingui/react` (≥ 6.3), dan plugin macro Anda (`@lingui/babel-plugin-lingui-macro` atau `@lingui/swc-plugin`) tetap terinstal. Macro tetap berjalan, dan package Lingui menyediakan tipe TypeScript.

</Step>
<Step number={3} title="Konfigurasi Intlayer">

Intlayer membaca katalog Lingui Anda sebagai sumber kebenaran. Dengan layout default Lingui (`src/locales/{locale}/messages.po`), arahkan aturan konten ke sana:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Menggunakan katalog JSON">

Dengan `@lingui/format-json`, arahkan aturan ke file JSON:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Gunakan id pesan eksplisit (`t({ id: "hero.title", message: "Welcome" })` atau `<Trans id="hero.title">`). Id yang dihasilkan dari teks sumber tidak dicocokkan dengan katalog.

</Step>
<Step number={4} title="Ganti plugin Vite Lingui">

Ganti `@lingui/vite-plugin` dengan `@intlayer/lingui/plugin`. Binding-nya tetap `lingui()`: plugin ini menjalankan build Intlayer dan membuat alias `@lingui/core` serta `@lingui/react` ke `@intlayer/lingui`, tanpa perubahan pada file sumber.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Biarkan plugin macro di plugin React (Babel atau `@lingui/swc-plugin`), agar macro dikompilasi menjadi pemanggilan `i18n._()` sebelum Intlayer meresolvenya.

`@vitejs/plugin-react` 6 (Vite 8) tidak memiliki opsi `babel`. Jalankan plugin macro melalui `@rolldown/plugin-babel` sebagai gantinya:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Plugin macro membaca `lingui.config.js` dan gagal tanpanya: pertahankan file tersebut, meskipun `lingui compile` tidak lagi diperlukan.

</Step>
</Steps>

Komponen Anda tetap berfungsi tanpa perubahan:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Pergantian locale tetap melalui `i18n.activate(locale)`, yang memperbarui setiap konsumen `useLingui()`.

## Migrasi penuh

<Steps>
<Step number={5} title="Hapus pemuatan katalog saat runtime" isOptional={true}>

Pesan kini berasal dari kamus Intlayer yang dikompilasi saat build. Pemanggilan `i18n.load()` / `i18n.loadAndActivate()` hanya berfungsi sebagai fallback, dan `i18n.load()` menampilkan peringatan di mode development. Ganti dengan `i18n.activate(locale)` dan hapus langkah `lingui compile`. Pertahankan `lingui extract` untuk mengumpulkan id pesan baru.

</Step>
<Step number={6} title="Penggantian nama import secara eksplisit (opsional)" isOptional={true}>

Plugin Vite sudah menangani alias. Untuk membuat dependensi menjadi eksplisit:

| Sebelum                                            | Sesudah                                               |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Pindahkan konten ke file .content.ts" isOptional={true}>

Komponen baru dapat menggunakan konten Intlayer native, berdampingan dengan pemanggilan Lingui yang sudah ada:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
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

Terjemahan yang diisi ditulis kembali ke katalog Lingui Anda. Lihat [dokumentasi CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk konfigurasi AI.

</Step>
</Steps>

## Yang dapat Anda hapus setelah migrasi

| File / pola                                     | Mengapa tidak diperlukan lagi                              |
| ----------------------------------------------- | ---------------------------------------------------------- |
| `i18n.load()` / import katalog dinamis          | Kamus dikompilasi dan dimuat oleh Intlayer.                |
| `lingui compile` dan katalog `.js` terkompilasi | Intlayer mem-build kamus langsung dari katalog Anda.       |
| `@lingui/vite-plugin`                           | Digantikan oleh `lingui()` dari `@intlayer/lingui/plugin`. |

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

<Question title="Mengapa pesan Lingui saya menampilkan teks sumber setelah migrasi ke Intlayer?">

Paling sering karena pesan tidak punya id eksplisit. Id yang dihasilkan Lingui dari teks sumber tidak di-resolve terhadap katalog, sehingga adapter memakai fallback ke pesan sumber. Tulis `t({ id: "hero.title", message: "Welcome" })` atau `<Trans id="hero.title">`, lalu jalankan `lingui extract` untuk memperbarui katalog.

</Question>

<Question title="Apakah saya masih perlu lingui extract dan lingui compile setelah migrasi?">

Pertahankan `lingui extract`: command ini tetap mengumpulkan id pesan baru ke katalog Anda. Hapus `lingui compile`, karena Intlayer membangun dictionary langsung dari katalog PO atau JSON. Pertahankan juga `lingui.config.js` dan plugin macro, karena macro tetap harus dikompilasi menjadi pemanggilan `i18n._()`.

</Question>

<Question title="Bagaimana cara memakai @intlayer/lingui dengan Vite 8 dan @vitejs/plugin-react 6?">

Versi 6 dari `@vitejs/plugin-react` menghapus opsi `babel`, jadi jalankan plugin macro Lingui lewat `@rolldown/plugin-babel` dan tambahkan `lingui()` dari `@intlayer/lingui/plugin` setelahnya:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)
- [Aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)
- [Intlayer dengan Vite dan React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md)
- [Editor visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_visual_editor.md)
- [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
