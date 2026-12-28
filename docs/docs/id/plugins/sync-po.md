---
createdAt: 2026-05-10
updatedAt: 2026-12-27
priority: 6
title: "Plugin Sync PO: file Gettext dengan Intlayer"
description: Sinkronkan kamus Intlayer dengan file Gettext PO. Pertahankan i18n Anda yang sudah ada sambil menggunakan Intlayer untuk mengelola, menerjemahkan, dan menguji pesan Anda.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - terjemahan
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Plugin dinyatakan deprecated demi aturan konten"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Dokumentasi awal plugin Sync PO"
author: aymericzip
---

# Sync PO (jembatan i18n) - Sinkronisasi file Gettext PO dengan Intlayer

> **Deprecated di v10, akan dihapus di versi mendatang.** Plugin tetap menjadi cara menghubungkan Intlayer ke sistem eksternal, tetapi file pesan tidak lagi membutuhkannya. Deklarasikan file PO Anda dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) sebagai gantinya: tanpa paket tambahan, file yang sama. `npx intlayer config migrate` mengonversi plugin Anda.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" untuk proyek Lingui
> ```
>
> `loadPO` menjadi aturan dengan `readOnly: true`, dan opsi `location` menjadi `name`.
>
> Plugin tetap berfungsi di v10 seperti dijelaskan di bawah, dengan peringatan. Pertahankan untuk saat ini jika aplikasi Anda membaca file PO sendiri dan memerlukan kunci yang hanya dideklarasikan di file `.content`: aturan konten tidak menyalinnya.

Gunakan Intlayer sebagai tambahan untuk stack i18n Anda yang sudah ada. Plugin ini menjaga pesan Gettext PO Anda tetap sinkron dengan kamus Intlayer sehingga Anda dapat:

- Mempertahankan alur kerja terjemahan berbasis PO yang sudah ada.
- Mengelola dan menerjemahkan pesan Anda dengan Intlayer (CLI, CI, penyedia AI, Intlayer Studio), tanpa perlu merombak aplikasi Anda.

## Kapan menggunakan plugin ini

Hanya jika aplikasi Anda membaca file PO sendiri dan membutuhkan key yang dideklarasikan di file `.content` disalin ke dalamnya. Jika tidak, sebuah [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) membaca dan menulis file yang sama tanpa plugin.

## Instalasi

```bash
pnpm add -D @intlayer/sync-po-plugin
# atau
npm i -D @intlayer/sync-po-plugin
```

## Plugin

Paket ini menyediakan dua plugin:

- `loadPO`: Memuat file PO ke dalam kamus Intlayer.
  - Plugin ini digunakan untuk memuat file PO dari sumber dan akan dimuat ke dalam kamus Intlayer. Ini dapat memindai semua basis kode dan mencari file PO tertentu.
    Plugin ini dapat digunakan:
    - jika Anda menggunakan pustaka i18n yang mengharuskan lokasi tertentu untuk file PO Anda dimuat, tetapi Anda ingin menempatkan deklarasi konten di mana pun Anda inginkan dalam basis kode Anda.
    - Ini juga dapat digunakan jika Anda ingin mengambil pesan Anda dari sumber jarak jauh (misalnya: Intlayer Studio, API, dll.) dan menyimpan pesan Anda dalam file PO.

  > Di balik layar, plugin ini akan memindai semua basis kode dan mencari file PO tertentu serta memuatnya ke dalam kamus Intlayer.
  > Perhatikan bahwa plugin ini tidak akan menulis output dan terjemahan kembali ke file PO.

- `syncPO`: Sinkronkan file PO dengan kamus Intlayer.
  - Plugin ini digunakan untuk menyinkronkan file PO dengan kamus Intlayer. Ini dapat memindai lokasi yang diberikan dan memuat PO yang cocok dengan pola untuk file PO tertentu. Plugin ini berguna jika Anda ingin mendapatkan manfaat Intlayer sambil menggunakan pustaka i18n lain.

## Menggunakan kedua plugin

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Jaga agar file PO Anda saat ini tetap sinkron dengan kamus Intlayer
  plugins: [
    /**
     * Akan memuat semua file PO di src yang cocok dengan pola {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Memastikan file PO ini lebih diutamakan daripada file di `./locales/en/${key}.po`
    }),
    /**
     * Akan memuat, dan menulis output dan terjemahan kembali ke file PO di direktori locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## Plugin `syncPO`

### Mulai cepat

Tambahkan plugin ke `intlayer.config.ts` Anda dan arahkan ke struktur PO Anda yang sudah ada.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Jaga agar file PO Anda saat ini tetap sinkron dengan kamus Intlayer
  plugins: [
    syncPO({
      // Tata letak per-lokal, per-namespace
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Alternatif: satu file per lokal:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Cara kerjanya

- Baca: plugin menemukan file PO dari pembangun `source` Anda dan memuatnya sebagai kamus Intlayer.
- Tulis: setelah pembangunan dan pengisian, ia menulis PO yang dilokalkan kembali ke jalur yang sama (dengan header Gettext yang tepat).
- Pengisian otomatis: Menjalankan `intlayer fill` memperbarui hanya terjemahan yang hilang di file PO Anda secara default.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // wajib
  location?: string, // 'local' | 'hybrid' | 'remote' (default: `dictionary.location` dari konfigurasi), atau nama bebas untuk sumber
  priority?: number, // prioritas opsional untuk resolusi konflik, default: 0
});
```

### Beberapa sumber PO dan prioritas

Anda dapat menambahkan beberapa plugin `syncPO` untuk menyinkronkan sumber PO yang berbeda. Ini berguna ketika Anda memiliki beberapa sumber terjemahan atau struktur PO yang berbeda dalam proyek Anda.

#### Sistem prioritas

Ketika beberapa plugin menargetkan kunci kamus yang sama, parameter `priority` menentukan plugin mana yang lebih diutamakan:

- Nomor prioritas yang lebih tinggi menang atas yang lebih rendah
- Prioritas default file `.content` adalah `0`
- Prioritas default plugin adalah `0`
- Plugin dengan prioritas yang sama diproses sesuai urutan kemunculannya dalam konfigurasi

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Sumber PO utama (prioritas tertinggi)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Sumber PO cadangan (prioritas lebih rendah)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Sumber PO lama (prioritas terendah)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load PO

### Mulai cepat

Tambahkan plugin ke `intlayer.config.ts` Anda untuk memasukkan file PO yang ada sebagai kamus Intlayer. Plugin ini bersifat baca-saja (tidak ada penulisan ke disk):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Masukkan pesan PO yang terletak di mana saja di pohon sumber Anda
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Muat satu lokal per instansi plugin (default ke defaultLocale konfigurasi)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternatif: tata letak per-lokal, masih baca-saja (hanya lokal yang dipilih yang dimuat):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Hanya file untuk Locales.FRENCH yang akan dimuat dari pola ini
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Cara kerjanya

- Temukan: membangun glob dari pembangun `source` Anda dan mengumpulkan file PO yang cocok.
- Masukkan: memuat setiap file PO sebagai kamus Intlayer dengan `locale` yang disediakan.
- Baca-saja: tidak menulis atau memformat file output; gunakan `syncPO` jika Anda memerlukan sinkronisasi bolak-balik.
- Pengisian otomatis: tidak ada. File bersifat read-only, sehingga `intlayer fill` melaporkan error untuk file tersebut. Gunakan `syncPO` untuk mengisinya.

### API

```ts
loadPO({
  // Bangun jalur ke PO Anda. `locale` bersifat opsional jika struktur Anda tidak memiliki segmen lokal
  source: ({ key, locale }) => string,

  // Lokal target untuk kamus yang dimuat oleh instansi plugin ini
  // Default ke configuration.internationalization.defaultLocale
  locale?: Locale,

  // Label opsional untuk mengidentifikasi sumber
  location?: string, // 'local' | 'hybrid' | 'remote' (default: `dictionary.location` dari konfigurasi), atau nama bebas untuk sumber

  // Prioritas yang digunakan untuk resolusi konflik terhadap sumber lain
  priority?: number, // default: 0
});
```

### Perilaku dan konvensi

- Jika mask `source` Anda menyertakan placeholder lokal, hanya file untuk `locale` yang dipilih yang dimasukkan.
- Jika tidak ada segmen `{key}` di mask Anda, kunci kamus adalah "index".
- Kunci diturunkan dari jalur file dengan mengganti placeholder `{key}` di pembangun `source` Anda.
- Plugin hanya menggunakan file yang ditemukan dan tidak membuat lokal atau kunci yang hilang.
- Plugin tidak menetapkan path `fill`: `intlayer fill` tidak menulis file-file ini.

## Resolusi konflik

Ketika kunci terjemahan yang sama ada di beberapa sumber PO:

1. Plugin dengan prioritas tertinggi menentukan nilai akhir
2. Sumber prioritas lebih rendah digunakan sebagai cadangan untuk kunci yang hilang
3. Ini memungkinkan Anda untuk mempertahankan terjemahan lama sambil secara bertahap bermigrasi ke struktur baru

## CLI

File PO yang disinkronkan akan dianggap sebagai file `.content` lainnya. Itu berarti, semua perintah intlayer akan tersedia untuk file PO yang disinkronkan. Termasuk:

- `intlayer content test` untuk menguji apakah ada terjemahan yang hilang
- `intlayer content list` untuk mencantumkan file PO yang disinkronkan
- `intlayer fill` untuk mengisi terjemahan yang hilang
- `intlayer push` untuk mendorong file PO yang disinkronkan
- `intlayer pull` untuk menarik file PO yang disinkronkan

Lihat [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk detail lebih lanjut.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

## Batasan (saat ini)

- Tidak ada dukungan penyisipan atau jamak/ICU saat menargetkan pustaka pihak ketiga.
- Editor visual belum tersedia untuk runtime non-Intlayer.
- Hanya sinkronisasi PO; format katalog non-PO tidak didukung.

## Mengapa ini penting

- Aplikasi Anda tetap memakai library i18n saat ini: tidak ada komponen yang perlu ditulis ulang.
- Pesan yang belum ada di file PO Anda diterjemahkan dengan Intlayer CLI, di CI atau dengan provider AI Anda sendiri.
- Anda dapat mendeklarasikan konten baru di file `.content` di samping file PO, lalu beralih ke Intlayer secara bertahap.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah Intlayer mendukung bentuk plural dan msgctxt di file PO?">

Pesan dengan `msgctxt` didukung: context menjadi bagian dari dictionary key, sehingga `msgid` yang sama bisa punya terjemahan berbeda. Pesan plural (`msgid_plural`) belum dipetakan ke dictionary. Pesan tersebut tetap berada di file PO dengan bentuk `msgstr[n]`-nya sendiri ketika Intlayer menulisnya kembali, jadi terus terjemahkan dengan tooling Gettext Anda.

</Question>

<Question title="Apa yang terjadi pada entri fuzzy di file PO yang disinkronkan dengan Intlayer?">

Intlayer menganggap `msgstr` yang fuzzy atau kosong sebagai belum diterjemahkan, sama seperti Gettext. Di default locale, entri dibaca sebagai `msgid`-nya. Di locale lain, entri tidak dimasukkan ke dictionary, sehingga `intlayer fill` bisa menerjemahkannya ketika file disinkronkan dengan `syncPO`. Terjemahan baru menggantikan `msgstr` dan menghapus flag `fuzzy`.

</Question>

</FAQ>
