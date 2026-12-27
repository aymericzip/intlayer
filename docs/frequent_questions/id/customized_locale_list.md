---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Bagaimana cara menyesuaikan daftar locale?
description: "Sesuaikan daftar locale yang didukung Intlayer di intlayer.config.ts, termasuk varian regional dan locale default."
keywords:
  - locales
  - daftar
  - intlayer
  - konfigurasi
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - locale
  - daftar
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Apakah mungkin untuk memblokir tipe bahasa, seperti Bahasa Inggris? Saya menambahkan bahasa Inggris dalam kamus saya tetapi saya belum ingin bahasa Inggris tersedia di situs web

Ya. Jangan masukkan bahasa Inggris ke `internationalization.locales`: hanya locale yang terdaftar yang tersedia di situs web. Dengan `strictMode` default (`inclusive`), Anda dapat tetap menyimpan terjemahan `en` di file konten.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

atau

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Setelah bahasa Inggris siap, tambahkan kembali `Locales.ENGLISH` ke `locales`.

Hook `useLocale` mengembalikan locale yang dikonfigurasi ini sebagai `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
