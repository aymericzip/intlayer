---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: terjemahkan kamus dengan AI"
description: "Lengkapi terjemahan yang hilang, audit yang sudah ada, dan terjemahkan kamus Intlayer dengan AI dari CLI, secara lokal atau di CI."
keywords:
  - Isi
  - Audit
  - Terjemahkan
  - Kamus
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Isi / audit / terjemahkan kamus

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` memeriksa file deklarasi konten Anda untuk terjemahan yang hilang, ketidakkonsistenan struktural, dan ketidakcocokan tipe, lalu menulis pembaruan yang menjaga kamus Anda tetap konsisten dan lengkap.

<iframe title="File JSON i18n Anda, diperiksa dan diisi oleh AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Poin-Poin Kunci:

- Membagi file JSON besar menjadi chunk untuk tetap berada dalam batas jendela konteks model AI.
- Mencoba ulang terjemahan jika format output salah.
- Menggabungkan konteks spesifik aplikasi dan file untuk meningkatkan akurasi terjemahan.
- Untuk konten yang diekstrak oleh compiler, mengirim komponen sumber bersama string-nya, sehingga setiap string diterjemahkan dengan mengetahui di mana ia ditampilkan (tombol, judul, placeholder…).
- Dalam mode `complete`, tidak pernah menimpa terjemahan yang ada.
- Memproses file, chunk, dan locale secara paralel menggunakan sistem antrian untuk meningkatkan kecepatan.

## Alias:

- `fill` tidak punya alias: `intlayer dictionary` (`dictionaries`, `dic`) hanya mengelompokkan `build`, `watch`, `pull`, dan `push`.

## Contoh output:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argumen:

**Opsi daftar file:**

- **`-f, --file [files...]`**: Daftar file deklarasi konten spesifik untuk diaudit. Jika tidak diberikan, semua file `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` yang ditemukan berdasarkan pengaturan file konfigurasi Anda akan diaudit.

  > Contoh: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Memfilter kamus berdasarkan kunci. Jika tidak diberikan, semua kamus akan diaudit.

  > Contoh: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Memfilter kamus berdasarkan kunci (alias dari --keys).

  > Contoh: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Memfilter kamus dengan mengecualikan berdasarkan kunci. Jika tidak diberikan, semua kamus akan diaudit.

  > Contoh: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Memfilter kamus dengan mengecualikan berdasarkan kunci (alias dari --excluded-keys).

  > Contoh: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Memfilter kamus berdasarkan jalur file. Jalur dicocokkan persis, relatif terhadap direktori dasar: pola glob tidak diekspansi.

  > Contoh: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Opsi output entri:**

- **`--source-locale [sourceLocale]`**: Locale sumber untuk diterjemahkan. Jika tidak ditentukan, locale default dari konfigurasi Anda akan digunakan.

- **`--output-locales [outputLocales...]`**: Locale target untuk diterjemahkan. Jika tidak ditentukan, semua locale dari konfigurasi Anda akan digunakan kecuali locale sumber.

- **`--mode [mode]`**: Mode terjemahan: `complete`, `review`. Default adalah `complete`. `complete` akan mengisi semua konten yang hilang, `review` akan mengisi konten yang hilang dan meninjau kunci yang sudah ada.

**Opsi Git:**

- **`--git-diff`**: Hanya jalankan pada kamus yang mencakup perubahan dari basis (default `origin/main`) ke cabang saat ini (default: `HEAD`).
- **`--git-diff-base`**: Tentukan referensi basis untuk git diff (default `origin/main`).
- **`--git-diff-current`**: Tentukan referensi saat ini untuk git diff (default: `HEAD`).
- **`--uncommitted`**: Sertakan perubahan yang belum dikomit.
- **`--unpushed`**: Sertakan perubahan yang belum dipush.
- **`--untracked`**: Sertakan file yang tidak terlacak.

  > Contoh: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Contoh: `npx intlayer fill --uncommitted --unpushed --untracked`

**Opsi AI:**

- **`--model [model]`**: Model AI yang digunakan untuk terjemahan (default: `claude-haiku-5-5`). Hanya diterapkan dengan API key Anda sendiri, atau dengan `ollama` / `lmstudio`.
- **`--provider [provider]`**: Penyedia AI yang digunakan untuk terjemahan. Default-nya `ai.provider` dari konfigurasi Anda, jika tidak ada maka `anthropic`.
- **`--temperature [temperature]`**: Pengaturan temperature untuk model AI.
- **`--api-key [apiKey]`**: Berikan API key Anda sendiri untuk layanan AI.
- **`--custom-prompt [prompt]`**: Berikan prompt khusus untuk instruksi terjemahan Anda.
- **`--application-context [applicationContext]`**: Berikan konteks tambahan untuk terjemahan AI.
- **`--data-serialization [dataSerialization]`**: Format serialisasi data yang digunakan untuk fitur AI Intlayer. Opsi: `json` (standar, andal), `toon` (lebih sedikit token, kurang konsisten).

  > Contoh: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Aplikasi saya adalah toko kucing"`

  **Opsi variabel lingkungan:**

- **`-e, --env`**: Tentukan lingkungan (misalnya, `development`, `production`).
- **`--env-file [envFile]`**: Berikan file lingkungan khusus untuk memuat variabel dari file tersebut.

  > Contoh: `npx intlayer fill --env-file .env.production.local`

  > Contoh: `npx intlayer fill --env production`

**Opsi konfigurasi:**

- **`--base-dir`**: Tentukan direktori dasar untuk proyek.

  > Contoh: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Nonaktifkan cache.

  > Contoh: `npx intlayer fill --no-cache`

- **`--ci`**: Menjalankan perintah di setiap proyek Intlayer dalam monorepo (atau hanya proyek saat ini jika dijalankan dari direktori proyek). Kredensial per proyek dapat disuntikkan melalui `INTLAYER_PROJECT_CREDENTIALS`, sebuah objek JSON yang memetakan path proyek ke `{ "clientId", "clientSecret" }`.

  > Contoh: `npx intlayer fill --ci`

**Opsi persiapan:**

- **`--build`**: Memaksa build kamus sebelum pengisian, `--build false` melewatinya. Tanpa flag, cache build digunakan.

- **`--skip-metadata`**: Lewati pengisian metadata yang hilang (deskripsi, judul, tag) untuk kamus.

- **`--no-component-context`**: Jangan kirim komponen sumber dari kamus yang diekstrak compiler ke AI. Secara default, kode komponen (dipotong hingga 30.000 karakter) dilampirkan ke permintaan terjemahan sebagai konteks.

**Opsi log:**

- **`--verbose`**: Aktifkan logging verbose untuk debugging. (default true saat menggunakan CLI)

## Menerjemahkan dengan Claude Code, Codex, atau OpenCode

Jika Anda sudah login ke sebuah coding agent, `intlayer fill` bisa menerjemahkan dengannya. Tidak perlu API key:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Untuk menjadikannya default, atur provider di konfigurasi Anda:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Instal CLI agent tersebut dan login, lalu instal `@intlayer/ai` di proyek Anda.
- Intlayer menjalankan CLI di mesin Anda dan tidak pernah membaca kredensialnya. Pemakaian dihitung ke akun Anda sendiri beserta limitnya.
- `claude-code` memakai model `haiku` secara default, `codex` dan `opencode` memilih modelnya sendiri. Ubah dengan `--model`.
- Jika `ANTHROPIC_API_KEY` diatur di environment Anda, Claude Code memakai key itu, bukan langganan Anda.
- Provider ini hanya berfungsi di CLI, tidak di Studio. `--temperature` tidak berpengaruh padanya.

## Contoh:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Perintah ini akan menerjemahkan konten dari bahasa Inggris ke bahasa Prancis dan Spanyol untuk semua file deklarasi konten di direktori `src/home/` menggunakan model Claude Haiku 5.5.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah saya perlu akun Intlayer untuk menerjemahkan dengan intlayer fill?">

Tidak. Dengan key AI provider Anda sendiri (`--api-key` atau `ai.apiKey` di konfigurasi) dan package `@intlayer/ai` terinstal, terjemahan berjalan di mesin Anda dan Anda membayar provider Anda. Ollama tidak memerlukan key. Tanpa key lokal, command ini berjalan lewat backend Intlayer, yang memerlukan kredensial Studio (`npx intlayer login`).

</Question>

<Question title="AI provider apa saja yang didukung intlayer fill?">

Anthropic adalah default. Anda juga bisa mengatur `ai.provider` atau `--provider` ke OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI, atau model lokal dengan Ollama, dan lainnya. [Referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) mencantumkan semua nilai yang diterima. Pilih model dengan `ai.model` atau `--model`.

</Question>

<Question title="Bagaimana cara menerjemahkan hanya konten yang berubah di pull request?">

Jalankan `fill` dengan `--git-diff`. Opsi ini membatasi run pada dictionary yang berubah antara base reference dan reference saat ini, secara default `origin/main` dan `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

Di CI, ambil git history yang cukup agar base branch tersedia.

</Question>

</FAQ>
