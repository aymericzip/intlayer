---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adaptor kompatibilitas Intlayer untuk library i18n"
description: "Migrasikan solusi i18n Anda yang sudah ada ke Intlayer tanpa hambatan menggunakan adapter kompatibilitas."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Adapter Kompatibilitas Intlayer

Intlayer menyediakan **adapter kompatibilitas** untuk pustaka i18n paling populer, sehingga Anda dapat memigrasikan aplikasi besar tanpa menulis ulang.

Paket adapter ini mengekspos **API publik yang sama persis** dengan library i18n Anda yang sudah ada, namun mendelegasikan semua pekerjaan terjemahan ke Intlayer saat runtime.

## Cara kerjanya

Ketika Anda menggunakan adapter kompatibilitas, Anda tidak perlu menulis ulang impor aplikasi atau mengubah cara Anda menggunakan hook dan komponen terjemahan. Sebagai gantinya, plugin bundler Intlayer secara otomatis mengaliaskan impor yang ada ke paket kompatibilitas Intlayer.

Sebagai contoh, seorang pengembang mengganti `import { useTranslation } from 'react-i18next'` dengan `import { useTranslation } from '@intlayer/react-i18next'` (dilakukan secara otomatis melalui plugin bundler), dan aplikasi terus bekerja dengan terjemahan yang kini disajikan dari kamus Intlayer. Kunci juga diberi tipe berdasarkan kamus Intlayer Anda jika Anda mengimpor dari paket `@intlayer/*`: TypeScript tidak mengikuti alias bundler.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

## Adapter Kompatibilitas yang Tersedia

Pilih library Anda yang sudah ada di bawah ini untuk melihat cara migrasi secara mulus:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)

Panduan langkah demi langkah tercantum di [ikhtisar migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah compat adapter Intlayer hanya berfungsi dengan Vite?">

Tidak. `next-intl` dan `next-i18next` menyertakan plugin Next.js, `@nuxtjs/i18n` digantikan oleh Nuxt module, dan `ngx-translate` punya plugin esbuild untuk Angular CLI selain plugin Vite-nya. Di tempat lain, Anda bisa mengganti nama import ke package `@intlayer/*` dan menambahkan plugin Intlayer untuk bundler Anda, seperti dijelaskan di [panduan migrasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration.md). Dengan Astro, `astro-intlayer/compat` mengekspor satu integrasi per adapter.

</Question>

<Question title="Apa perbedaan antara compat adapter dan migrasi penuh ke Intlayer?">

Compat adapter mempertahankan pemanggilan Anda saat ini, seperti `t()` atau `<FormattedMessage>`, dan melayaninya dari dictionary Intlayer. Migrasi penuh mengganti pemanggilan tersebut dengan `useIntlayer` dan memindahkan konten ke file `.content.ts` di sebelah komponen Anda. Anda bisa mulai dengan adapter lalu mengonversi satu komponen demi satu.

</Question>

<Question title="Apakah saya perlu mengonversi file terjemahan JSON untuk memakai compat adapter?">

Tidak. [Content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) mengarahkan Intlayer ke file pesan yang sudah ada dan mendeklarasikan `format`-nya: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui`, atau `po`. Intlayer mengompilasinya menjadi dictionary saat build, sehingga penerjemah Anda bisa terus bekerja di file yang sama.

</Question>

</FAQ>
