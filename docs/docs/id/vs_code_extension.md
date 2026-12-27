---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Ekstensi VS Code Resmi
description: Pelajari cara menggunakan ekstensi Intlayer di VS Code untuk meningkatkan alur kerja pengembangan Anda. Navigasi cepat antar konten yang dilokalisasi dan kelola kamus Anda dengan efisien.
keywords:
  - Ekstensi VS Code
  - Intlayer
  - Lokalisasi
  - Alat Pengembangan
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Menambahkan library i18n yang kompatibel dan perintah ganti nama"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Terjemahan yang hilang di tab Intlayer dan pencarian berdasarkan teks"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Peringatan saat versi Intlayer yang terpasang tidak kompatibel dengan ekstensi"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Menambahkan perintah ekstrak konten"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Menambahkan gif demo"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Menambahkan bagian pemilihan lingkungan"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Tab Intlayer / Perintah Isi & Uji"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Ekstensi VS Code Resmi

## Ikhtisar

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) adalah ekstensi resmi Visual Studio Code untuk **Intlayer**, yang dirancang untuk meningkatkan pengalaman pengembang saat bekerja dengan konten yang dilokalisasi dalam proyek Anda.

- [Tautan ekstensi](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Ekstensi Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Fitur

### Ekstrak Konten

Ekstrak konten dari komponen React / Vue / Svelte / Angular Anda, sekaligus atau teks demi teks dengan petunjuk `Extract · Ignore` di akhir setiap baris.

![Ekstrak konten](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Isi Kamus

Terjemahkan bahasa yang belum ada di file konten dengan AI.

![Isi kamus](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Navigasi Instan

Arahkan kursor ke kunci untuk membaca terjemahannya, lalu klik untuk membuka file kontennya.

![Berpindah antara komponen dan file kontennya](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Ganti Nama Kunci

Tekan `F2` pada kunci kamus untuk mengganti namanya di file kontennya dan di setiap komponen yang menggunakannya.

![Mengganti nama kunci kamus](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Generator Deklarasi Konten

Membuat file konten kamus dalam berbagai format (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Buat file konten](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Uji Kamus

Uji kamus untuk terjemahan yang hilang.

![Uji kamus](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Perbarui kamus Anda

Perbarui kamus Anda dengan konten terbaru dari proyek Anda.

![Bangun ulang kamus](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Pemindaian Proyek

Tampilkan komponen yang teksnya masih di-hardcode, serta kamus yang tidak pernah digunakan kode Anda.

![Komponen yang belum diekstrak dan konten yang tidak digunakan](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Library i18n yang kompatibel

Anda tidak perlu menulis ulang kode untuk menggunakan ekstensi ini. Intlayer menyediakan adapter untuk setiap library di bawah: import dan pemanggilan terjemahan Anda tetap sama, dan Intlayer yang menyajikan kontennya.

![Hover dan buka definisi pada kunci react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Pada pemanggilan ini, Anda mendapatkan teks di akhir baris, pratinjau saat hover, buka definisi, daftar **Active File**, dan deteksi konten yang tidak digunakan.

| Library                                                                                                     | Adapter                   | Pemanggilan yang dipahami ekstensi                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, juga di template                                                |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Saat Anda membuka proyek yang menggunakan salah satu library ini tanpa Intlayer, ekstensi menawarkan untuk menyiapkan adapter. Pilih **Set up Intlayer** untuk menjalankan `intlayer init`.

## Penggunaan

### Navigasi Cepat

1. Buka proyek yang menggunakan Intlayer atau [library i18n yang kompatibel](#library-i18n-yang-kompatibel).
2. Temukan pemanggilan `useIntlayer()`, seperti:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` di macOS) atau **Ctrl+Click** (di Windows/Linux) pada kunci (misalnya, `"app"`).
4. VS Code akan secara otomatis membuka file kamus yang sesuai, misalnya, `src/app.content.ts`.

### Tab Intlayer (Activity Bar)

Lihat kamus mana yang terjemahannya belum lengkap, isi, dan cari konten Anda berdasarkan kunci atau teks dari tab samping khusus.

![Tab Intlayer (Activity Bar)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Gunakan tab samping untuk menjelajahi dan mengelola kamus:

- Buka ikon Intlayer di Activity Bar. Badge-nya menghitung kamus yang terjemahannya belum lengkap.
- **Actions** diawali dengan akun Studio Anda: klik untuk masuk, membuka Studio, atau keluar. Di bawahnya terdapat semua perintah Intlayer: konten (Fill, Review, Test, Build, Extract), Studio (Pull, Push), alat, dan penyiapan (penyedia AI, server MCP, agent skills, language server, aturan lint, CI…).
- **Active File** menampilkan kamus yang digunakan atau dideklarasikan oleh file yang terbuka, beserta teks setiap field. Klik sebuah field untuk membuka deklarasinya. Jika file berisi teks yang di-hardcode, ekstrak dari sana.
- **Missing Translations** menampilkan kamus yang belum lengkap dan bahasa yang belum ada. Bahasa yang belum ada adalah peringatan, atau error jika termasuk dalam `requiredLocales` Anda.
- **All Dictionaries** menampilkan semua kamus beserta statusnya. Arahkan kursor ke sebuah baris untuk melihat pratinjau terjemahannya, lalu klik untuk membuka file kontennya. File konten yang terbuka di editor akan terpilih.
- **Not Extracted** menampilkan komponen yang teksnya masih di-hardcode. Buka bagian ini untuk memindai proyek, lalu ekstrak komponen dari barisnya.
- **Unused Content** menampilkan kamus yang tidak pernah digunakan kode Anda. Buka bagian ini untuk memindai proyek.
- Gunakan kaca pembesar di **All Dictionaries** (**Intlayer: Search Dictionaries**) untuk menemukan kamus berdasarkan kunci, atau field berdasarkan teks yang ditampilkan aplikasi Anda.
- Gunakan tongkat ajaib di sebuah baris untuk mengisi terjemahan yang belum ada. Klik kanan sebuah baris untuk melakukan pull atau push.

### Mengakses perintah

Membangun, mendorong, menarik, mengisi, menguji kamus konten dengan mudah.

![Daftar perintah](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Anda dapat mengakses perintah dari **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Build Dictionaries**
- **Push Dictionaries**
- **Pull Dictionaries**
- **Fill Dictionaries**
- **Test Dictionaries**
- **Create Dictionary File**

### Kompatibilitas versi

Ekstensi ini mengikuti versi mayor Intlayer. Jika proyek Anda menggunakan versi mayor yang lebih lama (misalnya Intlayer v9 dengan ekstensi v10), format file konten, konfigurasi, dan language server-nya berbeda, sehingga ekstensi menampilkan peringatan dengan dua aksi:

- **Run intlayer upgrade**: Menjalankan [perintah `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/upgrade.md) dari versi baru di terminal. Perintah ini meng-upgrade paket, lalu memigrasikan konfigurasi dan file konten.
- **Migration guide**: Membuka catatan rilis setiap versi mayor yang harus dilewati.

Perintah ini hanya memigrasikan file dari versi mayor sebelumnya. Dari versi yang lebih lama, seperti v6, ikuti panduan migrasi secara berurutan. Ekstensi juga mengarahkan ke panduan tersebut jika upgrade tidak selesai.

### Memuat Variabel Lingkungan

Simpan kunci API AI Anda serta client ID dan secret Intlayer di variabel lingkungan.

Jika `intlayer.config` membaca `process.env`, ekstensi memuat file env pertama yang ditemukan di proyek Anda untuk menjalankan perintah Intlayer.

- **Urutan pemuatan (berdasarkan prioritas)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Non-destruktif**: nilai `process.env` yang sudah ada tidak akan ditimpa.
- **Lingkup**: file dibaca dari direktori proyek Intlayer. Dalam monorepo, setiap proyek menggunakan file-nya sendiri.

#### Memilih environment aktif

Buka Command Palette dan jalankan `Intlayer: Select Environment`, lalu pilih environment (misalnya `development`, `staging`, `production`). Nilai default-nya adalah `development`.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menemukan terjemahan yang hilang di VS Code?">

Buka ikon Intlayer di Activity Bar. Badge-nya menghitung dictionary yang belum lengkap, dan **Missing Translations** mencantumkan masing-masing beserta locale yang kurang. Locale yang tercantum di `requiredLocales` tampil sebagai error, lainnya sebagai warning. Ikon tongkat pada sebuah baris mengisi celahnya dengan AI.

</Question>

<Question title="Bagaimana cara mengekstrak string hardcoded ke file terjemahan di VS Code?">

Buka komponen React, Vue, Svelte, atau Angular, lalu gunakan hint `Extract · Ignore` di ujung baris untuk menangani satu teks, atau jalankan aksi extract untuk memindahkan semuanya ke content file sekaligus. Untuk menemukan komponen yang belum dikerjakan, buka **Not Extracted** di tab Intlayer.

</Question>

<Question title="Apakah saya perlu menginstal Intlayer LSP terpisah dari extension VS Code?">

Tidak. [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md) sudah dibundel dengan extension dan menyala sendiri, sehingga go to definition, hover preview, dan key completion berfungsi tanpa konfigurasi tambahan. Instal sendiri `@intlayer/lsp` hanya untuk editor atau agent lain, seperti Neovim, Helix, atau Claude Code.

</Question>

</FAQ>
