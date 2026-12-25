---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: tinjau dokumentasi terjemahan"
description: Pelajari cara meninjau file dokumentasi untuk kualitas, konsistensi, dan kelengkapan di berbagai lokal.
keywords:
  - Tinjau
  - Dokumen
  - Dokumentasi
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Menambahkan flag `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Tambahkan opsi --log"
author: aymericzip
---

# Tinjau Dokumen

Perintah `doc review` menganalisis file dokumentasi untuk kualitas, konsistensi, dan kelengkapan di berbagai lokal.

## Poin-poin penting:

- Membagi file markdown besar menjadi chunk yang muat dalam context window model AI.
- Melewati chunk yang sudah diterjemahkan dan tidak berubah.
- Memproses file dan locale secara paralel dengan antrean.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale`, dan `--locales` wajib diisi. Contoh di bawah menghilangkannya agar tiap contoh hanya menunjukkan satu opsi.

Gunakan untuk memeriksa apakah file yang sudah diterjemahkan benar. Dalam kebanyakan kasus:

- Gunakan `doc translate` jika file terjemahan belum ada.
- Gunakan `doc review` jika sudah ada.

> Meninjau satu file penuh memakai lebih banyak token input daripada menerjemahkannya, tetapi `doc review` melewati bagian yang tidak berubah.

## Argumen:

**Opsi daftar file:**

- **`--doc-pattern [docPattern...]`**: Pola glob file yang akan ditinjau.

  > Contoh: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Pola glob file yang dikecualikan.

  > Contoh: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Lewati file jika telah dimodifikasi sebelum waktu yang diberikan.
  - Waktu absolut, seperti "2025-12-05" (string atau Date)
  - Waktu relatif dalam ms, seperti `1 * 60 * 60 * 1000` (1 jam)
  - Membaca waktu pembaruan file dengan `fs.stat`, sehingga Git atau alat lain yang mengubah file dapat memengaruhinya.

  > Contoh: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Lewati file jika telah dimodifikasi dalam waktu yang diberikan.
  - Waktu absolut, seperti "2025-12-05" (string atau Date)
  - Waktu relatif dalam ms, seperti `1 * 60 * 60 * 1000` (1 jam)
  - Membaca waktu pembaruan file dengan `fs.stat`, sehingga Git atau alat lain yang mengubah file dapat memengaruhinya.

  > Contoh: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Lewati file jika file tersebut sudah ada.

  > Contoh: `npx intlayer doc review --skip-if-exists`

**Opsi mode peninjauan:**

- **`--mode [mode]`**: Cara peninjauan berjalan. Default `apply`.

  - `apply`: menerjemahkan blok yang berbeda dengan AI dan menulis file.
  - `report`: tanpa panggilan AI. Mencatat blok yang perlu diperhatikan (nomor baris dan isi, locale dasar dan target), agar agen lain dapat menulis terjemahannya.
  - `synthesis`: tanpa panggilan AI dan tanpa output per blok. Hanya mencatat rekap akhir.

  > Contoh: `npx intlayer doc review --mode report`

  > Contoh: `npx intlayer doc review --mode synthesis`

Setiap mode diakhiri dengan sintesis: dokumen yang selaras dengan dokumen dasarnya, dan yang masih punya blok untuk diedit.

**Opsi output entri:**

- **`--locales [locales...]`**: Locale target yang akan ditinjau.

  > Contoh: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Lokalisasi sumber (dokumen dasar) untuk dibandingkan.

  > Contoh: `npx intlayer doc review --base-locale en`

**Opsi pemrosesan file:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Jumlah peninjauan (satu file dalam satu locale) yang berjalan bersamaan. Default: 3, maks: 10.

  > Contoh: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Opsi AI:**

- **`--model [model]`**: Model AI (mis. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Penyedia AI.
- **`--temperature [temperature]`**: Temperature model AI.
- **`--api-key [apiKey]`**: API key Anda sendiri untuk layanan AI.
- **`--application-context [applicationContext]`**: Konteks tambahan untuk AI.
- **`--data-serialization [dataSerialization]`**: Format data fitur AI: `json` (standar, andal), `toon` (lebih sedikit token, kurang konsisten).
- **`--custom-prompt [prompt]`**: Menyesuaikan prompt dasar peninjauan. Dalam kebanyakan kasus, utamakan `--custom-instructions`.

  > Contoh: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Opsi variabel lingkungan:**

- **`--env`**: Tentukan lingkungan (misalnya, `development`, `production`).
- **`--env-file [envFile]`**: Berikan file lingkungan khusus untuk memuat variabel.
- **`--base-dir`**: Tentukan direktori dasar untuk proyek.
- **`--no-cache`**: Nonaktifkan cache.

  > Contoh: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

  > Contoh: `npx intlayer doc review --ci`

**Opsi log:**

- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true saat menggunakan CLI)

  > Contoh: `npx intlayer doc review --verbose`

**Opsi instruksi khusus:**

- **`--custom-instructions [customInstructions]`**: Instruksi yang ditambahkan ke prompt, seperti aturan format atau penerjemahan URL.

  > Contoh: `npx intlayer doc review --custom-instructions "Hindari menerjemahkan url, dan pertahankan format markdown"`

  > Contoh: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Opsi Git:**

- **`--git-diff`**: Hanya berjalan pada file yang berubah antara base (default `origin/main`) dan branch saat ini (default `HEAD`).
- **`--git-diff-base`**: Tentukan referensi base untuk git diff (default `origin/main`).
- **`--git-diff-current`**: Tentukan referensi saat ini untuk git diff (default: `HEAD`).
- **`--uncommitted`**: Sertakan perubahan yang belum dikomit.
- **`--unpushed`**: Sertakan perubahan yang belum dipush.
- **`--untracked`**: Sertakan file yang belum terlacak.

  > Contoh: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Contoh: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Path file output dibentuk dengan mengganti pola berikut:
>
> - `/{{baseLocale}}/` menjadi `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` menjadi `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` menjadi `_{{locale}}.`
> - `{{baseLocale}}_` menjadi `{{locale}}_`
> - `.{{baseLocale}}.` menjadi `.{{locale}}.`
>
> Jika tidak ada pola yang cocok, `.{{locale}}` ditambahkan sebelum ekstensi file: `./my/file.md` menjadi `./my/file.fr.md` untuk bahasa Prancis.
