---
createdAt: 2024-12-24
updatedAt: 2026-12-19
priority: 8
title: "Otomatiskan terjemahan JSON i18next dengan Intlayer"
description: Otomatiskan terjemahan JSON Anda dengan Intlayer dan i18next untuk meningkatkan internasionalisasi dalam aplikasi JavaScript.
keywords:
  - Intlayer
  - i18next
  - Internasionalisasi
  - i18n
  - Lokalisasi
  - Terjemahan
  - React
  - Next.js
  - JavaScript
  - TypeScript
  - Migrasi
  - Integrasi
slugs:
  - blog
  - intlayer-with-i18next
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Menambahkan plugin loadJSON
  - version: 7.0.0
    date: 2025-10-29
    changes: Berubah ke plugin syncJSON
author: aymericzip
---

# Cara mengotomatisasi terjemahan JSON i18next Anda menggunakan Intlayer

<iframe title="Cara mengotomatisasi terjemahan JSON i18next Anda menggunakan Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Daftar Isi

<TOC/>

## Apa itu Intlayer?

**Intlayer** adalah library internasionalisasi sumber terbuka yang inovatif, dirancang untuk mengatasi kekurangan solusi i18n tradisional. Ini menawarkan pendekatan modern untuk manajemen konten dalam aplikasi JavaScript.

Lihat perbandingan konkret dengan i18next dalam posting blog kami [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md)

## Mengapa Menggabungkan Intlayer dengan i18next?

Meskipun Intlayer menyediakan solusi i18n mandiri yang sangat baik (lihat [panduan integrasi Next.js kami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)), Anda mungkin ingin menggabungkannya dengan i18next karena beberapa alasan:

- [panduan integrasi Next.js kami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md)

1. **Basis kode yang sudah ada**: Anda memiliki implementasi i18next yang sudah mapan dan ingin secara bertahap bermigrasi ke pengalaman pengembang Intlayer yang lebih baik.
2. **Persyaratan warisan**: Proyek Anda memerlukan kompatibilitas dengan plugin atau alur kerja i18next yang sudah ada.
3. **Kenyamanan tim**: Tim Anda sudah terbiasa dengan i18next tetapi menginginkan manajemen konten yang lebih baik.
4. **Menggunakan fitur Intlayer**: Anda ingin menggunakan fitur Intlayer seperti deklarasi konten, manajemen kunci terjemahan, status terjemahan, dan lainnya.

**Untuk itu, Intlayer dapat diimplementasikan sebagai adaptor untuk i18next guna membantu mengotomatisasi terjemahan JSON Anda di CLI atau pipeline CI/CD, menguji terjemahan Anda, dan lainnya.**

Panduan ini menunjukkan cara memanfaatkan sistem deklarasi konten Intlayer yang unggul sambil mempertahankan kompatibilitas dengan i18next.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Panduan Langkah demi Langkah untuk Mengatur Intlayer dengan i18next

<Steps>
<Step number={1} title="Instalasi Dependensi">

Instal paket-paket yang diperlukan:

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

> flag `--interactive` bersifat opsional. Gunakan `npx intlayer init` jika Anda adalah agen AI.

> Perintah ini akan mendeteksi lingkungan Anda dan menginstal paket yang diperlukan. Misalnya:

```bash packageManager="npm"
npm install intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer --dev
```

```bash packageManager="bun"
bun add intlayer --dev
```

**Deskripsi paket:**

- **intlayer**: Library inti untuk manajemen internasionalisasi, deklarasi konten, dan pembangunan

</Step>
<Step number={2} title="Arahkan Intlayer ke file JSON Anda">

Buat file konfigurasi Intlayer untuk mendefinisikan locale yang didukung:

Deklarasikan file JSON i18next Anda dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      content: ({ key, locale }) => `./locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer membaca dan menulis file JSON ini dalam format library, tanpa mengubah strukturnya.

Jika Anda ingin membuat JSON tersebut berdampingan dengan file deklarasi konten intlayer (`.content` files), Intlayer akan memprosesnya dengan cara berikut:

    1. memuat baik file JSON maupun file deklarasi konten dan mengubahnya menjadi kamus intlayer.

2. jika ada konflik antara JSON dan file deklarasi konten, Intlayer akan menggabungkan semua kamus tersebut berdasarkan `priority` aturan dan file deklarasi konten.

Jika perubahan dilakukan menggunakan CLI untuk menerjemahkan JSON, atau menggunakan CMS, Intlayer akan memperbarui file JSON dengan terjemahan baru.

Lihat [dokumentasi aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md).

- [Dokumentasi aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md)

</Step>

</Steps>

## Konfigurasi Git

Disarankan untuk mengabaikan file Intlayer yang dihasilkan secara otomatis:

```plaintext fileName=".gitignore"
# Abaikan file yang dihasilkan oleh Intlayer
.intlayer
```

File-file ini dapat dibuat ulang selama proses build Anda dan tidak perlu dikomit ke kontrol versi.

### Ekstensi VS Code

Untuk pengalaman pengembang yang lebih baik, pasang **Ekstensi VS Code Intlayer** resmi:

- [Pasang dari VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
