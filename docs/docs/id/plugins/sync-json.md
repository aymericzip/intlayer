---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Plugin Sync JSON: pertahankan file JSON i18n Anda"
description: "Sinkronkan kamus Intlayer dengan file JSON i18next, next-intl, react-intl, atau vue-i18n, lalu kelola, terjemahkan, dan uji dengan Intlayer."
keywords:
  - Intlayer
  - Sinkronisasi JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - terjemahan
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Plugin dinyatakan deprecated demi aturan konten"
  - version: 9.0.0
    date: 2026-06-21
    changes: "Menambahkan opsi splitKeys (satu kamus per kunci namespace tingkat atas) untuk tata letak file tunggal next-intl / react-intl"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Menambahkan dukungan format ICU dan i18next"
  - version: 6.1.6
    date: 2025-10-05
    changes: "Dokumentasi awal plugin Sinkronisasi JSON"
author: aymericzip
---

# Sinkronisasi JSON (jembatan i18n) - Sinkronisasi JSON dengan dukungan ICU / i18next

> **Deprecated di v10, akan dihapus di versi mendatang.** Plugin tetap menjadi cara menghubungkan Intlayer ke sistem eksternal, tetapi file pesan tidak lagi membutuhkannya. Deklarasikan file JSON Anda dengan [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) sebagai gantinya: tanpa paket tambahan, file yang sama. `npx intlayer config migrate` mengonversi plugin Anda.
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` menjadi aturan dengan `readOnly: true`, dan opsi `location` menjadi `name`.
>
> Plugin tetap berfungsi di v10 seperti dijelaskan di bawah, dengan peringatan. Pertahankan untuk saat ini jika aplikasi Anda membaca file JSON sendiri dan memerlukan kunci yang hanya dideklarasikan di file `.content`: aturan konten tidak menyalinnya. Hal yang sama berlaku untuk file pesan JS atau TS, yang tidak dapat dibaca oleh aturan.

<iframe title="Cara menjaga terjemahan JSON Anda tetap sinkron dengan Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Gunakan Intlayer sebagai tambahan pada tumpukan i18n Anda yang sudah ada. Plugin ini menjaga pesan JSON Anda tetap sinkron dengan kamus Intlayer sehingga Anda dapat:

- Mempertahankan i18next, next-intl, react-intl, vue-i18n, next-translate, nuxt-i18n, Solid-i18next, svelte-i18n, dll.
- Mengelola dan menerjemahkan pesan Anda dengan Intlayer (CLI, CI, penyedia AI, Intlayer Studio), tanpa perlu merombak aplikasi Anda.

## Kapan menggunakan plugin ini

Hanya jika aplikasi Anda membaca file JSON sendiri dan membutuhkan key yang dideklarasikan di file `.content` disalin ke dalamnya. Jika tidak, sebuah [aturan konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) membaca dan menulis file yang sama tanpa plugin. Hal yang sama berlaku untuk file pesan JS atau TS, yang tidak dapat dibaca oleh aturan.

## Instalasi

```bash
pnpm add -D @intlayer/sync-json-plugin
# atau
npm i -D @intlayer/sync-json-plugin
```

## Plugins

Paket ini menyediakan dua plugin:

- `loadJSON`: Memuat file JSON ke dalam kamus Intlayer.
  - Plugin ini digunakan untuk memuat file JSON dari sebuah sumber ke dalam kamus Intlayer. Ia dapat memindai seluruh codebase dan mencari file JSON tertentu.
    Plugin ini dapat digunakan
    - jika Anda memakai library i18n yang mengharuskan lokasi tertentu untuk JSON Anda (mis.: `next-intl`, `i18next`, `react-intl`, `vue-i18n`, dll.), tetapi Anda ingin menempatkan content declaration di mana saja dalam codebase.
    - Plugin ini juga dapat digunakan jika Anda ingin mengambil pesan dari sumber remote (mis.: Intlayer Studio, sebuah API, dll.) dan menyimpannya dalam file JSON.

  > Di balik layar, plugin ini memindai seluruh codebase, mencari file JSON tertentu, lalu memuatnya ke dalam kamus Intlayer.
  > Perhatikan bahwa plugin ini tidak menulis output dan terjemahan kembali ke file JSON.

- `syncJSON`: Menyinkronkan file JSON dengan kamus Intlayer.
  - Plugin ini digunakan untuk menyinkronkan file JSON dengan kamus Intlayer. Ia dapat memindai lokasi yang diberikan dan memuat file JSON yang cocok dengan pola. Plugin ini berguna jika Anda ingin mendapatkan manfaat Intlayer sambil memakai library i18n lain.

## Menggunakan kedua plugin

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Keep your current JSON files in sync with Intlayer dictionaries
  plugins: [
    /**
     * Will load all the JSON files in the src that match the pattern {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Ensures these JSON files take precedence over files at `./locales/en/${key}.json`
      format: "intlayer", // Format of the JSON content
    }),
    /**
     * Will load, and write the output and translations back to the JSON files in the locales directory
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## Plugin `syncJSON`

### Mulai cepat

Tambahkan plugin ke `intlayer.config.ts` Anda dan arahkan ke struktur JSON yang sudah ada.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Jaga file JSON Anda saat ini tetap sinkron dengan kamus Intlayer
  plugins: [
    syncJSON({
      // Tata letak per-locale, per-namespace (misalnya, next-intl, i18next dengan namespaces)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

Alternatif: satu file per locale (umum dengan pengaturan i18next/react-intl):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### Cara kerjanya

- Baca: plugin menemukan file JSON dari pembangun `source` Anda dan memuatnya sebagai kamus Intlayer.
- Tulis: setelah proses build dan pengisian, plugin menulis kembali JSON yang sudah dilokalkan ke jalur yang sama (dengan newline akhir untuk menghindari masalah format).
- Auto‑fill: Menjalankan `intlayer fill` secara default hanya memperbarui terjemahan yang hilang dalam file JSON Anda.

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // wajib
  location?: string, // 'local' | 'hybrid' | 'remote' (default: `dictionary.location` dari konfigurasi), atau nama bebas untuk sumber
  priority?: number, // prioritas opsional untuk resolusi konflik, default: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // formatter opsional, digunakan untuk kompatibilitas runtime Intlayer
  splitKeys?: boolean | 'key-prefix', // opsional, membagi satu file menjadi satu kamus per kunci tingkat atas (terdeteksi otomatis)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Menentukan formatter yang akan digunakan untuk konten kamus saat menyinkronkan file JSON. Ini memungkinkan penggunaan berbagai sintaks pemformatan pesan yang kompatibel dengan runtime Intlayer.

- `undefined`: Tidak ada formatter yang akan digunakan, konten JSON akan digunakan apa adanya.
- `'intlayer'`: Formatter Intlayer default (default).
- `'icu'`: Menggunakan pemformatan pesan ICU (kompatibel dengan pustaka seperti react-intl, next-intl).
- `'i18next'`: Menggunakan pemformatan pesan i18next (kompatibel dengan i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Sintaks pesan vue-i18n.

> Perhatikan bahwa menggunakan formatter akan mengubah konten JSON Anda pada input dan output. Untuk aturan JSON yang kompleks seperti pluralisasi ICU, parsing mungkin tidak menjamin pemetaan 1 ke 1 antara input dan output.
> Jika Anda tidak menggunakan runtime Intlayer, Anda mungkin lebih memilih untuk tidak mengatur formatter.

**Contoh:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // Gunakan pemformatan i18next untuk kompatibilitas
}),
```

#### `splitKeys` (boolean)

Mengontrol apakah satu file JSON yang **kunci tingkat pertamanya adalah namespace** harus menjadi satu kamus per kunci tingkat atas, alih-alih satu kamus yang menampung seluruh file.

Ini cocok dengan model namespace dari pustaka seperti `next-intl` dan `react-intl`, di mana satu file `messages/{locale}.json` mengelompokkan beberapa namespace berdasarkan kunci tingkat pertamanya, masing-masing ditangani secara independen (misalnya `useTranslations('Hero')` menyelesaikan ke kamus `Hero`).

- `undefined` (default): **terdeteksi otomatis**, file dibagi ketika pola `source` tidak memiliki segmen `{key}` (satu file menampung setiap namespace), dan disimpan sebagai satu kamus jika tidak (satu file per kunci).
- `true`: selalu membagi setiap kunci tingkat atas menjadi kamusnya sendiri.
- `false`: jangan pernah membagi; seluruh file menjadi satu kamus.
- `'key-prefix'`: segmen pertama (sebelum titik) dari setiap id menamai kamus (`footer.github` adalah kunci `github` dari `footer`).

Mengingat satu file `messages/{locale}.json`:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // tersirat karena pola tidak memiliki segmen `{key}`
}),
```

Ini menghasilkan tiga kamus (`Hero`, `Nav`, dan `About`) sehingga `useTranslations('Hero')` (next-intl) menyelesaikan dengan benar. Saat ditulis kembali, semua namespace disatukan kembali ke dalam file per-locale yang sama.

> Ketika Anda mempertahankan segmen `{key}` eksplisit di `source` Anda (misalnya `./locales/${locale}/${key}.json`), setiap file sudah menjadi satu namespace, sehingga pemisahan dinonaktifkan secara default.

### Beberapa sumber JSON dan prioritas

Anda dapat menambahkan beberapa plugin `syncJSON` untuk menyinkronkan berbagai sumber JSON. Ini berguna ketika Anda memiliki beberapa pustaka i18n atau struktur JSON yang berbeda dalam proyek Anda.

#### Sistem prioritas

Ketika beberapa plugin menargetkan kunci kamus yang sama, parameter `priority` menentukan plugin mana yang diutamakan:

- Angka prioritas yang lebih tinggi menang atas yang lebih rendah
- Prioritas default untuk file `.content` adalah `0`
- Prioritas default untuk file konten plugin adalah `0`
- Plugin dengan prioritas yang sama diproses sesuai urutan kemunculannya dalam konfigurasi

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Sumber JSON utama (prioritas tertinggi)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // Sumber JSON cadangan (prioritas lebih rendah)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Sumber JSON Legacy (prioritas terendah)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load JSON

### Mulai cepat

Tambahkan plugin ke `intlayer.config.ts` Anda untuk memasukkan file JSON yang sudah ada sebagai kamus Intlayer. Plugin ini read-only (tidak menulis ke disk):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingest JSON messages located anywhere in your source tree
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Load a single locale per plugin instance (defaults to the config defaultLocale)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternatif: layout per locale, tetap read-only (hanya locale yang dipilih yang dimuat):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Only files for Locales.FRENCH will be loaded from this pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Cara kerjanya

- Penemuan: membuat glob dari builder `source` Anda dan mengumpulkan file JSON yang cocok.
- Pemuatan: memuat setiap file JSON sebagai kamus Intlayer dengan `locale` yang diberikan.
- Read-only: tidak menulis atau memformat file output; gunakan `syncJSON` jika Anda memerlukan sinkronisasi dua arah.
- Auto‑fill: tidak ada. File bersifat read-only, sehingga `intlayer fill` melaporkan error untuk file tersebut. Gunakan `syncJSON` untuk mengisinya.

### API

```ts
loadJSON({
  // Bangun jalur ke JSON Anda. `locale` bersifat opsional jika struktur Anda tidak memiliki segmen locale
  source: ({ key, locale }) => string,

  // Locale target untuk kamus yang dimuat oleh instance plugin ini
  // Default ke configuration.internationalization.defaultLocale
  locale?: Locale,

  // Label opsional untuk mengidentifikasi sumber
  location?: string, // 'local' | 'hybrid' | 'remote' (default: `dictionary.location` dari konfigurasi), atau nama bebas untuk sumber

  // Prioritas yang digunakan untuk resolusi konflik terhadap sumber lain
  priority?: number, // default: 0

  // Formatter opsional untuk konten JSON
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // default: 'intlayer'

  // Membagi satu file menjadi satu kamus per kunci tingkat atas (terdeteksi otomatis)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Menentukan formatter untuk konten kamus saat memuat file JSON. Dengan ini Anda dapat memakai berbagai sintaks format pesan yang kompatibel dengan beragam library i18n.

- `'intlayer'`: Formatter Intlayer bawaan (default).
- `'icu'`: Menggunakan format pesan ICU (kompatibel dengan library seperti react-intl, next-intl).
- `'i18next'`: Menggunakan format pesan i18next (kompatibel dengan i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Sintaks pesan vue-i18n.

**Example:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // Use ICU formatting for compatibility
}),
```

#### `splitKeys` (boolean)

Perilaku yang sama seperti di [`syncJSON`](#splitkeys-boolean): ketika satu file JSON mengelompokkan beberapa namespace berdasarkan kunci tingkat pertamanya, setiap kunci tingkat atas menjadi kamusnya sendiri.

- `undefined` (default): **terdeteksi otomatis**, dibagi ketika pola `source` tidak memiliki segmen `{key}`, kamus tunggal jika tidak.
- `true` / `false`: paksa atau nonaktifkan pemisahan.

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys diaktifkan otomatis: `Hero`, `Nav`, `About`, … masing-masing menjadi kamus
}),
```

### Perilaku dan konvensi

- Jika mask `source` Anda berisi placeholder locale, hanya file untuk `locale` yang dipilih yang diambil.
- Jika tidak ada segmen `{key}` dalam mask Anda, setiap kunci tingkat atas dari file menjadi kamusnya sendiri secara default (lihat [`splitKeys`](#splitkeys-boolean)). Atur `splitKeys: false` untuk memuat seluruh file sebagai satu kamus `index`.
- Kunci diturunkan dari path file dengan mengganti placeholder `{key}` pada builder `source` Anda.
- Plugin hanya memakai file yang ditemukan dan tidak membuat locale atau kunci yang hilang.
- Plugin tidak menetapkan path `fill`: `intlayer fill` tidak menulis file-file ini.

## Resolusi konflik

Ketika kunci terjemahan yang sama ada di beberapa sumber JSON:

1. Plugin dengan prioritas tertinggi menentukan nilai akhir
2. Sumber dengan prioritas lebih rendah digunakan sebagai cadangan untuk kunci yang hilang
3. Ini memungkinkan Anda mempertahankan terjemahan legacy sambil secara bertahap bermigrasi ke struktur baru

## CLI

File JSON yang disinkronkan akan dianggap sebagai file `.content` lainnya. Artinya, semua perintah intlayer akan tersedia untuk file JSON yang disinkronkan. Termasuk:

- `intlayer content test` untuk menguji apakah ada terjemahan yang hilang
- `intlayer content list` untuk mendaftar file JSON yang disinkronkan
- `intlayer fill` untuk mengisi terjemahan yang hilang
- `intlayer push` untuk mengirim file JSON yang disinkronkan
- `intlayer pull` untuk menarik file JSON yang disinkronkan

Lihat [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md) untuk detail lebih lanjut.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)

## Keterbatasan (saat ini)

- Insertion dan plural hanya sampai ke library pihak ketiga melalui `format`. Konten yang tidak dapat diungkapkan oleh sintaksnya akan ditolak.
- Editor visual belum tersedia untuk runtime non-Intlayer.
- Hanya menulis JSON: file pesan JS dan TS dibaca, tidak pernah ditulis.

## Mengapa ini penting

- Aplikasi Anda tetap memakai library i18n saat ini: tidak ada komponen yang perlu ditulis ulang.
- Pesan yang belum ada di file JSON Anda diterjemahkan dengan Intlayer CLI, di CI atau dengan provider AI Anda sendiri.
- Anda dapat mendeklarasikan konten baru di file `.content` di samping file JSON, lalu beralih ke Intlayer secara bertahap.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya masih perlu plugin sync JSON Intlayer di v10?">

Di sebagian besar proyek, tidak. [Content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) membaca dan menulis file JSON yang sama tanpa package tambahan, dan `npx intlayer config migrate` mengonversi pemanggilan `syncJSON` dan `loadJSON` Anda. Pertahankan plugin ini jika aplikasi Anda membaca file JSON sendiri dan membutuhkan key yang hanya dideklarasikan di file `.content` disalin ke dalamnya, atau jika pesan Anda berada di file JS atau TS.

</Question>

<Question title="Mengapa pesan ICU atau i18next saya berubah setelah sinkronisasi file JSON?">

Jika `format` diatur, plugin mengonversi pesan saat input dan saat output. Untuk sintaks kompleks seperti plural ICU, proses bolak-balik itu mungkin tidak menghasilkan string asli yang persis sama. Jika aplikasi Anda tidak memakai runtime Intlayer untuk membaca pesan ini, biarkan `format` tidak diatur di `syncJSON`, sehingga tidak ada konversi ICU atau i18next pada string Anda.

</Question>

</FAQ>
