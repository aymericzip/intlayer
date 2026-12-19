---
createdAt: 2024-08-13
updatedAt: 2026-12-19
priority: 8
title: "Konfigurasi Intlayer (intlayer.config.ts)"
description: Pelajari cara mengonfigurasi Intlayer untuk aplikasi Anda. Pahami berbagai pengaturan dan opsi yang tersedia untuk menyesuaikan Intlayer sesuai kebutuhan Anda.
keywords:
  - Konfigurasi
  - Pengaturan
  - Kustomisasi
  - Intlayer
  - Opsi
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` dipecah menjadi `auth`, `editor`, `cms`, dan `liveSync`: kredensial dan `applicationURL` pindah ke `auth`, `cmsURL` dan `backendURL` ke `cms`, field `liveSync*` ke `liveSync`, dan `editorURL` menjadi `editor.url`. Jalankan `npx intlayer config migrate` untuk memperbarui file konfigurasi"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` bersifat opsional dan hanya menerima origin: rute live berada di bawah `/_intlayer`, pada origin halaman jika tidak diatur. `liveSyncPort` secara default memakai port dari `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Kecualikan file test dan spec secara default di `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Menambahkan field `preset` untuk mewarisi file konfigurasi"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Mengekstrak `description` secara default; menambahkan opsi `compiler.extractAttributes`, `compiler.extractComponentProps` dan `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Mengaktifkan analitik secara default saat `@intlayer/analytics` terpasang"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Menjadikan `routing.enableProxy` tiga keadaan: tidak diatur (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Menambahkan konfigurasi `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Menambahkan opsi `format` ke konfigurasi kamus"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Menambahkan dukungan untuk penyedia LM Studio"
  - version: 8.7.0
    date: 2026-04-07
    changes: "Menambahkan opsi `minify` dan `prune` ke konfigurasi build"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Menambahkan opsi `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Menambahkan notasi per-locale untuk 'compiler.output' dan 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Memindahkan 'baseDir' dari konfigurasi 'content' ke 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Memperbarui opsi kompiler, menambahkan dukungan 'output' dan 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Memperbarui opsi kompiler"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Menambahkan opsi kompiler 'build-only', dan prefix kamus"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Menambahkan dukungan untuk penyedia Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face, dan Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Menambahkan `dataSerialization` ke konfigurasi AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Mengubah nama mode impor `live` menjadi `fetch` untuk mendeskripsikan mekanisme dasarnya dengan lebih baik."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Memindahkan konfigurasi build `importMode` ke konfigurasi `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Menambahkan opsi `rewrite` ke konfigurasi routing"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Memisahkan konfigurasi sistem dari konfigurasi konten. Memindahkan path internal ke properti `system`. Menambahkan `codeDir` untuk memisahkan file konten dari transformasi kode."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Menambahkan opsi kamus `location` dan `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Menambahkan dukungan untuk format file JSON5 dan JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Menambahkan opsi `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Menambahkan konfigurasi `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Mengganti `middleware` dengan konfigurasi `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Menambahkan opsi `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Memperbarui opsi `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Menambahkan opsi `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Menghapus bidang `dictionaryOutput` dan bidang `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Menambahkan mode impor `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Mengganti bidang `hotReload` dengan `liveSync` dan menambahkan bidang `liveSyncPort` dan `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Mengganti `activateDynamicImport` dengan opsi `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Mengubah default contentDir dari `['src']` menjadi `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Menambahkan perintah `docs`"
author: aymericzip
---

# Konfigurasi

## Gambaran Umum

File konfigurasi Intlayer memungkinkan kustomisasi berbagai aspek plugin, seperti internasionalisasi (i18n), middleware, dan penanganan konten. Dokumen ini memberikan deskripsi mendetail tentang setiap properti dalam konfigurasi.

## Daftar Isi

<TOC/>

## Dukungan File Konfigurasi

Intlayer menerima format file konfigurasi JSON, JS, MJS, dan TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Contoh file konfigurasi

````typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { syncJSON } from "@intlayer/sync-json-plugin";
import { z } from "zod";

/**
 * Contoh file konfigurasi Intlayer yang menunjukkan semua opsi yang tersedia.
 */
const config: IntlayerConfig = {
  /**
   * Membuat konfigurasi berdasarkan file konfigurasi Intlayer lain.
   * Path di-resolve dari file yang mendeklarasikannya
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Konfigurasi untuk pengaturan internasionalisasi.
   */
  internationalization: {
    /**
     * Daftar locale yang didukung dalam aplikasi.
     * Default: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Daftar locale wajib yang harus ditentukan dalam setiap kamus (dictionary).
     * Jika kosong, semua locale wajib dalam mode `strict`.
     * Default: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Tingkat ketatnya (strictness) konten yang diinternasionalisasi.
     * - "strict": Error jika ada locale yang dideklarasikan hilang atau tidak dideklarasikan.
     * - "inclusive": Peringatan jika locale yang dideklarasikan hilang.
     * - "loose": Menerima locale apa pun yang ada.
     * Default: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Locale default yang digunakan sebagai cadangan (fallback) jika locale yang diminta tidak ditemukan.
     * Default: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Pengaturan yang mengontrol operasi kamus dan perilaku fallback.
   */
  dictionary: {
    /**
     * Mengontrol bagaimana kamus diimpor.
     * - "static": Diimpor secara statis pada saat build.
     * - "dynamic": Diimpor secara dinamis menggunakan Suspense.
     * - "fetch": Diambil secara dinamis melalui API sinkronisasi langsung (live sync).
     * Default: "static"
     */
    importMode: "static",

    /**
     * Strategi untuk mengisi otomatis terjemahan yang hilang menggunakan AI.
     * Bisa berupa boolean atau pola path untuk menyimpan konten yang diisi.
     * Default: true
     */
    fill: true,

    /**
     * Lokasi fisik file kamus.
     * - "local": Disimpan di sistem file lokal.
     * - "remote": Disimpan di Intlayer CMS.
     * - "hybrid": Disimpan di sistem file lokal dan Intlayer CMS.
     * - "plugin" (atau string kustom lainnya): Disediakan oleh plugin atau sumber kustom.
     * Default: "local"
     */
    location: "local",

    /**
     * Apakah akan mengubah konten secara otomatis (misalnya, Markdown ke HTML).
     * Default: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Konfigurasi routing dan middleware.
   */
  routing: {
    /**
     * Strategi routing locale.
     * - "prefix-no-default": Prefiks untuk semua kecuali locale default (misalnya, /dashboard, /fr/dashboard).
     * - "prefix-all": Prefiks untuk semua locale (misalnya, /en/dashboard, /fr/dashboard).
     * - "no-prefix": Tidak ada locale di URL.
     * - "search-params": Gunakan ?locale=...
     * Default: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Mengaktifkan proxy perutean locale Intlayer (middleware).
     * Menangani deteksi locale, pengalihan, dan penulisan ulang di dev, preview, dan SSR.
     * - tidak diatur (auto): server dev dan preview menjaga perutean tetap digerakkan URL
     *   dengan mengabaikan locale yang tersimpan di cookie dan header. Prefiks tetap
     *   diselesaikan, locale tetap disimpan, dan deteksi Accept-Language tetap berlaku.
     *   Di produksi berperilaku seperti `true`.
     * - true: perilaku penuh di setiap lingkungan.
     * - false: tanpa perutean locale.
     * Default: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Tempat menyimpan locale yang dipilih pengguna.
     * Opsi: 'cookie', 'localStorage', 'sessionStorage', 'header', atau array dari opsi ini.
     * Default: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Path dasar untuk URL aplikasi.
     * Default: ""
     */
    basePath: "",

    /**
     * Aturan penulisan ulang URL kustom untuk path spesifik locale.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Memetakan locale ke nama host domain for routing berbasis domain.
     * URL untuk locale ini akan bersifat absolut (misalnya, https://intlayer.cn/).
     * Domain tersebut menyiratkan locale, sehingga tidak ada prefiks locale yang ditambahkan ke path.
     * Default: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Pengaturan untuk menemukan dan memproses file konten.
   */
  content: {
    /**
     * Ekstensi file yang akan dipindai untuk kamus.
     * Default: ['.content.ts', '.content.js', '.content.json', dll.]
     */
    fileExtensions: [".content.ts", ".content.js", ".content.json"],

    /**
     * Direktori tempat file .content berada.
     * Default: ["."]
     */
    contentDir: ["src"],

    /**
     * Direktori tempat kode sumber berada.
     * Digunakan untuk optimasi build dan transformasi kode.
     * Default: ["."]
     */
    codeDir: ["src"],

    /**
     * Pola yang akan dikecualikan dari pemindaian.
     * Default: ['node_modules', '.intlayer', dll.]
     */
    excludedPath: ["node_modules"],

    /**
     * Apakah akan memantau perubahan dan membangun ulang kamus dalam pengembangan.
     * Default: true dalam pengembangan
     */
    watch: true,

    /**
     * Perintah untuk memformat file .content yang baru dibuat/diperbarui.
     */
    formatCommand: 'npx prettier --write "{{file}}"',
  },

  /**
   * Kredensial yang menghubungkan proyek ke platform Intlayer.
   */
  auth: {
    /**
     * URL aplikasi Anda untuk validasi asal (origin).
     * Default: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Konfigurasi Visual Editor.
   */
  editor: {
    /**
     * Apakah editor visual diaktifkan.
     * Default: false
     */
    enabled: true,

    /**
     * Port untuk server editor lokal.
     * Default: 8000
     */
    port: 8000,

    /**
     * URL publik untuk editor.
     * Default: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Konfigurasi Intlayer CMS.
   */
  cms: {
    /**
     * URL Intlayer CMS.
     * Default: "https://app.intlayer.org"
     */
    url: "https://app.intlayer.org",

    /**
     * URL Back-end API.
     * Default: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",
  },

  /**
   * Konfigurasi Live Sync.
   */
  liveSync: {
    /**
     * Apakah akan mengaktifkan sinkronisasi konten real-time.
     * Default: false
     */
    enabled: true,
  },

  /**
   * Konfigurasi analitik (analytics).
   */
  analytics: {
    /**
     * Apakah pengumpulan analitik diaktifkan (tampilan halaman, eksposur konten, peristiwa A/B).
     * Membutuhkan `@intlayer/analytics` terpasang dan `auth.clientId` diatur agar atribusi berfungsi.
     * Default: true
     */
    enabled: true,

    /**
     * Milidetik antara pengiriman batch otomatis ke backend.
     * Default: 20000
     */
    flushInterval: 20000,

    /**
     * Fraksi sesi yang direkam, dari 0 (tidak ada) hingga 1 (semua).
     * Default: 1
     */
    sampleRate: 1,
  },

  /**
   * Pengaturan terjemahan dan pembuatan berbasis AI.
   */
  ai: {
    /**
     * Penyedia AI yang akan digunakan.
     * Opsi: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Default: 'openai'
     */
    provider: "openai",

    /**
     * Model yang akan digunakan dari penyedia yang dipilih.
     */
    model: "gpt-5.6-terra",

    /**
     * Kunci API penyedia.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Konteks global untuk memandu AI dalam menghasilkan terjemahan.
     */
    applicationContext: "Ini adalah aplikasi pemesanan perjalanan.",

    /**
     * URL dasar untuk AI API.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serialisasi data (Data serialization)
     *
     * Opsi:
     * - "json": Standar, andal; menggunakan lebih banyak token.
     * - "toon": Lebih sedikit token, kurang konsisten dibandingkan JSON.
     *
     * Default: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Pengaturan build dan optimasi.
   */
  build: {
    /**
     * Mode eksekusi build.
     * - "auto": Build otomatis selama build aplikasi.
     * - "manual": Memerlukan perintah build eksplisit.
     * Default: "auto"
     */
    mode: "auto",

    /**
     * Apakah akan mengoptimalkan bundel akhir dengan memangkas kamus yang tidak digunakan.
     * Default: true dalam produksi
     */
    optimize: true,

    /**
     * Minifikasikan kamus untuk mengurangi ukuran bundle.
     * Default: true
     *
     * Catatan:
     * - Opsi ini akan diabaikan jika `optimize` dinonaktifkan.
     * - Opsi ini akan diabaikan jika `editor.enabled` adalah true.
     */
    minify: true,

    /**
     * Bersihkan kunci yang tidak digunakan dalam kamus.
     * Default: true
     *
     * Catatan:
     * - Opsi ini akan diabaikan jika `optimize` dinonaktifkan.
     */
    purge: true,

    /**
     * Kelompokkan potongan kamus per lokal berdasarkan batas pemisahan kode yang
     * menggunakannya, sehingga halaman yang dimuat secara lazy mengambil kontennya
     * dalam satu permintaan.
     * Default: true
     *
     * Catatan:
     * - Hanya berlaku untuk kamus yang menggunakan `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Muat kamus bersama potongan yang menggunakannya, alih-alih mengambilnya
     * setelah potongan tersebut dirender. Pembacaan dirender secara sinkron
     * alih-alih ditangguhkan, sehingga navigasi tidak lagi menampilkan kedipan
     * status pemuatan.
     * Default: true
     *
     * Catatan:
     * - Hanya lokal yang telah ditentukan yang ditunggu, sehingga halaman hanya
     *   mengunduh bahasa yang ditampilkannya.
     */
    dictionariesPreload: true,

    /**
     * Format output untuk file kamus yang dihasilkan.
     * Default: ['cjs', 'esm']
     */
    outputFormat: ["cjs", "esm"],

    /**
     * Menunjukkan apakah build harus memeriksa tipe TypeScript.
     * Default: false
     */
    checkTypes: false,
  },

  /**
   * Konfigurasi Logger.
   */
  log: {
    /**
     * Tingkat logging.
     * - "default": Logging standar.
     * - "verbose": Logging debug mendetail.
     * - "disabled": Tanpa logging.
     * Default: "default"
     */
    mode: "default",

    /**
     * Prefiks untuk semua pesan log.
     * Default: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Konfigurasi sistem (Kasus penggunaan tingkat lanjut)
   */
  system: {
    /**
     * Direktori untuk menyimpan kamus lokalisasi.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Direktori untuk augmentasi modul.
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Direktori untuk menyimpan kamus yang tidak digabungkan.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Direktori untuk menyimpan tipe kamus.
     */
    typesDir: ".intlayer/types",

    /**
     * Direktori tempat file aplikasi utama disimpan.
     */
    mainDir: ".intlayer/main",

    /**
     * Direktori tempat file konfigurasi disimpan.
     */
    configDir: ".intlayer/config",

    /**
     * Direktori tempat file cache disimpan.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Konfigurasi kompiler (Kasus penggunaan tingkat lanjut)
   */
  compiler: {
    /**
     * Menunjukkan apakah kompiler harus diaktifkan.
     *
     * - false: Nonaktifkan kompiler.
     * - true: Aktifkan kompiler.
     * - "build-only": Lewati kompiler selama pengembangan dan mempercepat waktu mulai.
     *
     * Default: false
     */
    enabled: true,

    /**
     * Mendefinisikan path file output. Menggantikan `outputDir`.
     *
     * - Path `./` diselesaikan relatif terhadap direktori komponen.
     * - Path `/` diselesaikan relatif terhadap root proyek (`baseDir`).
     *
     * - Menyertakan variabel `{{locale}}` dalam path akan memicu pembuatan kamus terpisah per locale.
     *
     * Contoh:
     * ```ts
     * {
     *   // Buat file .content.ts Multibahasa di dekat komponen
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Setara menggunakan template string
     * }
     * ```
     *
     * ```ts
     * {
     *   // Buat JSON per-locale terpusat di root proyek
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Setara menggunakan template string
     * }
     * ```
     *
     * Daftar variabel:
     *   - `fileName`: Nama file.
     *   - `key`: Kunci konten.
     *   - `locale`: Locale konten.
     *   - `extension`: Ekstensi file.
     *   - `componentFileName`: Nama file komponen.
     *   - `componentExtension`: Ekstensi file komponen.
     *   - `format`: Format kamus.
     *   - `componentFormat`: Format kamus komponen.
     *   - `componentDirPath`: Path direktori komponen.
     */
    output: ({ locale, key }) => `compiler/${locale}/${key}.json`,

    /**
     * Menunjukkan apakah komponen harus disimpan setelah diubah.
     * Dengan begitu, kompiler dapat dijalankan hanya sekali untuk mengubah aplikasi, dan kemudian dapat dihapus.
     */
    saveComponents: false,

    /**
     * Masukkan hanya konten ke dalam file yang dihasilkan. Berguna untuk output i18next per-locale atau ICU MessageFormat JSON.
     */
    noMetadata: false,

    /**
     * Prefix kunci kamus
     */
    dictionaryKeyPrefix: "", // Menambahkan prefix opsional untuk kunci kamus yang diekstrak
  },

  /**
   * Skema kustom untuk memvalidasi isi kamus.
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
  },

  /**
   * Konfigurasi kamus.
   */
  dictionary: {
    /**
     * Mengontrol cara kamus diimpor.
     * - "static": Diimpor secara statis pada waktu build.
     * - "dynamic": Diimpor secara dinamis menggunakan Suspense.
     * - "fetch": Diambil secara dinamis melalui live sync API.
     */
    importMode: "static",

    /**
     * Format pesan default untuk semua kamus dalam proyek.
     * - 'intlayer': Format intlayer asli (default).
     * - 'icu': Format pesan ICU.
     * - 'i18next': Format i18next.
     * - 'vue-i18n': Format Vue I18n.
     * - 'po': Format GNU Gettext PO.
     */
    format: "icu",
  },

  /**
   * Konfigurasi plugin.
   */
  plugins: [
    syncJSON({
      format: "icu",
      source: ({ locale }) => `./messages/${locale}.json`,
    }),
  ],
};

export default config;
````

## Referensi Konfigurasi

Bagian berikut mendeskripsikan berbagai pengaturan konfigurasi yang tersedia untuk Intlayer.

### Konfigurasi Internasionalisasi (Internationalization)

Mendefinisikan pengaturan yang terkait dengan internasionalisasi, termasuk locale yang tersedia dan locale default untuk aplikasi.

| Bidang            | Deskripsi                                                                                           | Tipe       | Default             | Contoh               | Catatan                                                                                                                                                                                                                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Daftar locale yang didukung dalam aplikasi.                                                         | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                                    |
| `requiredLocales` | Daftar locale wajib dalam aplikasi.                                                                 | `string[]` | `[]`                | `[]`                 | • Jika kosong, semua locale wajib dalam mode `strict`.<br/>• Pastikan locale wajib juga didefinisikan dalam bidang `locales`.                                                                                                                                                                                                      |
| `strictMode`      | Memastikan implementasi konten yang diinternasionalisasi yang kuat menggunakan TypeScript.          | `string`   | `'inclusive'`       |                      | • Jika `"strict"`: fungsi `t` mengharuskan setiap locale yang dideklarasikan ditentukan - memunculkan error jika ada yang hilang atau tidak dideklarasikan.<br/>• Jika `"inclusive"`: memperingatkan tentang locale yang hilang tetapi menerima yang tidak dideklarasikan.<br/>• Jika `"loose"`: menerima locale apa pun yang ada. |
| `defaultLocale`   | Locale default yang digunakan sebagai cadangan (fallback) jika locale yang diminta tidak ditemukan. | `string`   | `Locales.ENGLISH`   | `'en'`               | Digunakan untuk menentukan locale saat tidak ada yang ditentukan di URL, cookie, atau header.                                                                                                                                                                                                                                      |

### Konfigurasi Auth (Auth)

Mendefinisikan kredensial yang menghubungkan proyek ke platform Intlayer (CMS, Live Sync, Intlayer Database, analytics) dan URL aplikasi.

| Bidang           | Deskripsi                                                                                                                                                                                | Tipe                              | Default     | Contoh                                                                                          | Catatan                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Memungkinkan paket intlayer untuk melakukan autentikasi dengan backend menggunakan oAuth2. Untuk mendapatkan token akses, buka [intlayer.org/project](https://app.intlayer.org/project). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Jaga kerahasiaannya; simpan dalam variabel lingkungan.                                                                                        |
| `clientSecret`   | Memungkinkan paket intlayer untuk melakukan autentikasi dengan backend menggunakan oAuth2. Untuk mendapatkan token akses, buka [intlayer.org/project](https://app.intlayer.org/project). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Jaga kerahasiaannya; simpan dalam variabel lingkungan.                                                                                        |
| `applicationURL` | URL aplikasi.                                                                                                                                                                            | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Digunakan untuk membatasi asal (origin) editor karena alasan keamanan.<br/>• Jika diatur ke `'*'`, editor dapat diakses dari asal mana pun. |

### Konfigurasi Editor (Editor)

Mendefinisikan pengaturan yang terkait dengan editor terintegrasi, termasuk port server dan status aktif.

| Bidang    | Deskripsi                                                      | Tipe      | Default                   | Contoh                                                                                          | Catatan                                                                                                                                                                                                                   |
| --------- | -------------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Menunjukkan apakah aplikasi berinteraksi dengan visual editor. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Jika `false`, editor tidak dapat berinteraksi dengan aplikasi.<br/>• Menonaktifkan untuk lingkungan tertentu akan menegakkan keamanan.                                                                                  |
| `port`    | Port yang digunakan oleh server visual editor.                 | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                           |
| `url`     | URL server editor.                                             | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Digunakan untuk membatasi asal yang dapat berinteraksi dengan aplikasi.<br/>• Jika diatur ke `'*'`, dapat diakses dari asal mana pun.<br/>• Harus diatur jika port diubah atau editor dihosting di domain yang berbeda. |

### Konfigurasi CMS (CMS)

Mendefinisikan di mana Intlayer CMS berjalan dan bagaimana kamusnya digabungkan dengan kamus lokal.

| Bidang                       | Deskripsi                                                                 | Tipe      | Default                      | Contoh                       | Catatan                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------- | --------- | ---------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Memuat kamus CMS saat build.                                              | `boolean` | `true`                       | `false`                      | Memerlukan `auth.clientId` dan `auth.clientSecret`.                                                                               |
| `url`                        | URL Intlayer CMS.                                                         | `string`  | `'https://app.intlayer.org'` | `'https://app.intlayer.org'` |                                                                                                                                   |
| `backendURL`                 | URL server backend.                                                       | `string`  | `https://back.intlayer.org`  | `http://localhost:4000`      |                                                                                                                                   |
| `dictionaryPriorityStrategy` | Strategi untuk memprioritaskan kamus saat ada kamus lokal dan jarak jauh. | `string`  | `'local_first'`              | `'distant_first'`            | • `'distant_first'`: memprioritaskan jarak jauh daripada lokal.<br/>• `'local_first'`: memprioritaskan lokal daripada jarak jauh. |

### Konfigurasi Live Sync (Live Sync)

Mendefinisikan Live Sync, yang mengirim perubahan CMS ke aplikasi yang sedang berjalan tanpa rebuild. Lihat [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md).

| Bidang    | Deskripsi                                                                                                                                                    | Tipe      | Default                       | Contoh                    | Catatan                                                                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ----------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Menunjukkan apakah server aplikasi harus memuat ulang konten secara panas (hot reload) saat terdeteksi perubahan pada CMS <br/> Visual Editor <br/> Backend. | `boolean` | `false`                       | `true`                    | • Saat kamus ditambahkan/diperbarui, aplikasi memperbarui konten halaman.<br/>• Sinkronisasi langsung mengeksternalisasi konten ke server lain, yang mungkin sedikit berdampak pada performa.<br/>• Direkomendasikan untuk menghosting keduanya di mesin yang sama. |
| `port`    | Port yang didengarkan `intlayer live` saat dijalankan tanpa port (tanpa proxy).                                                                              | `number`  | port `url`, jika tidak `4000` | `4000`                    |                                                                                                                                                                                                                                                                     |
| `url`     | Origin dari `intlayer live`, tanpa path. Rute live selalu berada di bawah `/_intlayer`.                                                                      | `string`  | `undefined` (origin halaman)  | `'http://localhost:4000'` | • Biarkan tidak diatur dengan mode proxy (`intlayer live 3000:4143`).<br/>• Atur saat `intlayer live` berjalan di port sendiri, dan untuk React Native.                                                                                                             |

### Konfigurasi Analitik (Analytics)

Menentukan pengaturan terkait analitik Intlayer: mengumpulkan konten apa yang sebenarnya ditampilkan kepada pengguna (tampilan halaman, eksposur konten) dan mendukung pengujian A/B pada konten.

Analitik bersifat opt-out: aktif secara default dan mulai mengumpulkan data begitu paket [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md) terpasang **dan** kunci proyek (`auth.clientId`) dikonfigurasi untuk atribusi. Atur `analytics.enabled` ke `false`, atau jangan pasang paketnya, maka seluruh integrasi analitik dihilangkan dari bundel aplikasi Anda (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/analytics.md)

| Field           | Deskripsi                                                                             | Tipe      | Default | Contoh  | Catatan                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------- | --------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Mengaktifkan pengumpulan analitik (tampilan halaman, eksposur konten, peristiwa A/B). | `boolean` | `true`  | `false` | Membutuhkan `@intlayer/analytics` terpasang dan `auth.clientId` diatur agar atribusi berfungsi; jika tidak, analitik tetap nonaktif meskipun `enabled` bernilai `true`. |
| `flushInterval` | Milidetik antara pengiriman batch otomatis ke backend.                                | `number`  | `20000` | `10000` |                                                                                                                                                                         |
| `sampleRate`    | Fraksi sesi yang direkam, dari `0` (tidak ada) hingga `1` (semua).                    | `number`  | `1`     | `0.5`   | Sampling bersifat deterministik per sesi, sehingga sesi yang direkam melaporkan semua peristiwanya (tidak ada funnel parsial).                                          |

### Konfigurasi Routing (Routing)

Pengaturan yang mengontrol perilaku routing, termasuk struktur URL, penyimpanan locale, dan penanganan middleware.

| Bidang        | Deskripsi                                                                                                                                                                                                            | Tipe                                                                                                                                                                                                         | Default                | Contoh                                                                                                                                                                                            | Catatan                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Mode routing URL untuk penanganan locale.                                                                                                                                                                            | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) atau `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: locale ditangani melalui cara lain. `'search-params'`: `/dashboard?locale=fr` | Tidak berdampak pada manajemen cookie atau penyimpanan locale.                                                                                                                                                                                                                                                                                                                      |
| `enableProxy` | Mengaktifkan proxy perutean locale Intlayer (middleware).                                                                                                                                                            | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                            | • Tidak diatur (auto): server dev dan preview mengabaikan locale yang tersimpan di cookie/header sebagai sumber pengalihan; prefiks, penyimpanan, dan deteksi `Accept-Language` tetap berlaku. Di produksi berperilaku seperti `true`.<br/>• `true`: perilaku penuh di mana pun.<br/>• `false`: tanpa perutean locale. Di Next.js, middleware `intlayerProxy` menjadi pass-through. |
| `storage`     | Konfigurasi untuk menyimpan locale di klien.                                                                                                                                                                         | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                | Lihat tabel Opsi Penyimpanan di bawah.                                                                                                                                                                                                                                                                                                                                              |
| `basePath`    | Path dasar untuk URL aplikasi.                                                                                                                                                                                       | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                       | Jika aplikasi berada di `https://example.com/my-app, basePath adalah `'/my-app'`dan URL menjadi`https://example.com/my-app/en`.                                                                                                                                                                                                                                                     |
| `rewrite`     | Aturan penulisan ulang URL kustom yang mengesampingkan mode routing default untuk path tertentu. Mendukung parameter dinamis `[param]`.                                                                              | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Lihat contoh di bawah                                                                                                                                                                             | • Aturan penulisan ulang (rewrite) didahulukan daripada `mode`.<br/>• Berfungsi dengan Next.js dan Vite.<br/>• `getLocalizedUrl()` secara otomatis menerapkan aturan yang cocok.<br/>• Lihat [Penulisan Ulang URL Kustom](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/custom_url_rewrites.md).                                                                    |
| `domains`     | Memetakan locale ke nama host domain untuk routing berbasis domain. Jika diatur, URL untuk locale tersebut menggunakan domain ini sebagai basis (URL absolut) dan tidak ada prefiks locale yang ditambahkan ke path. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                       | • Protokol default adalah `https://` jika tidak disertakan dalam hostname.<br/>• Domain itu sendiri mengidentifikasi locale, sehingga prefiks `/zh/` tidak ditambahkan.<br/>• `getLocalizedUrl('/', 'zh')` mengembalikan `https://intlayer.zh/`.                                                                                                                                    |

**Contoh `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Strategi fallback
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Opsi Penyimpanan (Storage)

| Nilat              | Catatan                                                                                                                                                                                                        | Deskripsi                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `'cookie'`         | • Untuk kepatuhan GDPR, pastikan persetujuan pengguna yang tepat.<br/>• Dapat dikustomisasi melalui `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).          | Menyimpan locale dalam cookie - dapat diakses di sisi klien dan server.    |
| `'localStorage'`   | • Tidak kadaluarsa kecuali dihapus secara eksplisit.<br/>• Proxy Intlayer tidak dapat mengaksesnya.<br/>• Dapat dikustomisasi melalui `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`). | Menyimpan locale di browser tanpa kadaluarsa - hanya sisi klien.           |
| `'sessionStorage'` | • Dihapus saat tab/jendela ditutup.<br/>• Proxy Intlayer tidak dapat mengaksesnya.<br/>• Dapat dikustomisasi melalui `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).                | Menyimpan locale selama durasi sesi halaman - hanya sisi klien.            |
| `'header'`         | • Berguna untuk panggilan API.<br/>• Sisi klien tidak dapat mengaksesnya.<br/>• Dapat dikustomisasi melalui `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                 | Menyimpan atau mengirimkan locale melalui header HTTP - hanya sisi server. |

#### Atribut Cookie (Cookie Attributes)

Saat menggunakan penyimpanan cookie, Anda dapat mengonfigurasi atribut cookie tambahan:

| Bidang     | Deskripsi                                                                                                                      | Tipe                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | Nama cookie. Default: `'INTLAYER_LOCALE'`                                                                                      | `string`                                              |
| `domain`   | Domain cookie. Default: `undefined`                                                                                            | `string`                                              |
| `path`     | Path cookie. Default: `undefined`                                                                                              | `string`                                              |
| `secure`   | Memerlukan HTTPS. Default: `undefined`                                                                                         | `boolean`                                             |
| `httpOnly` | Flag HTTP-only. Default: `undefined`                                                                                           | `boolean`                                             |
| `sameSite` | Kebijakan SameSite.                                                                                                            | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Angka mewakili hari sejak pembuatan; tanggal (atau string tanggal ISO) adalah tanggal kadaluarsa absolut. Default: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Masa pakai dalam detik sejak pembuatan. Diutamakan daripada `expires`. Default: `undefined`                                    | `number`                                              |

#### Atribut Penyimpanan (Storage Attributes)

Saat menggunakan localStorage atau sessionStorage:

| Bidang | Deskripsi                                            | Tipe                                             |
| ------ | ---------------------------------------------------- | ------------------------------------------------ |
| `type` | Tipe penyimpanan.                                    | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Nama kunci penyimpanan. Default: `'INTLAYER_LOCALE'` | `string`                                         |

#### Contoh Konfigurasi

Berikut adalah beberapa contoh konfigurasi umum untuk struktur routing v7 yang baru:

**Konfigurasi Dasar (Standar)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Konfigurasi Patuh GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Mode Parameter Pencarian (Search Parameter)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Mode Tanpa Prefiks dengan Penyimpanan Kustom**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Penulisan Ulang URL Kustom dengan Rute Dinamis**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Cadangan untuk path yang tidak ditulis ulang
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Konfigurasi Konten (Content)

Pengaturan yang terkait dengan penanganan konten dalam aplikasi, termasuk nama direktori, ekstensi file, dan konfigurasi turunan.

| Bidang           | Deskripsi                                                                                                      | Tipe       | Default                                                                                                                                                                                                                                       | Contoh                                                                                                                                                                                                                                                 | Catatan                                                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `watch`          | Menunjukkan apakah Intlayer harus memantau perubahan pada file deklarasi konten untuk membangun kembali kamus. | `boolean`  | `true`                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                |
| `fileExtensions` | Ekstensi file yang akan dipindai selama kompilasi kamus.                                                       | `string[]` | `['.content.ts', '.content.js', '.content.cjs', '.content.mjs', '.content.json', '.content.json5', '.content.jsonc', '.content.tsx', '.content.jsx']`                                                                                         | `['.data.ts', '.data.js', '.data.json']`                                                                                                                                                                                                               | Dapat membantu menghindari konflik saat melakukan kustomisasi.                                                                                                                                 |
| `contentDir`     | Path direktori tempat file definisi konten berada (`.content.*`).                                              | `string[]` | `['.']`                                                                                                                                                                                                                                       | `['src', '../../ui-library', require.resolve("@my-package/content"), '@my-package/content']`                                                                                                                                                           | Digunakan untuk melacak file konten dan menghasilkan kembali kamus.                                                                                                                            |
| `codeDir`        | Path direktori tempat kode sumber berada, relatif terhadap direktori dasar.                                    | `string[]` | `['.']`                                                                                                                                                                                                                                       | `['src', '../../ui-library']`                                                                                                                                                                                                                          | • Digunakan untuk melacak transformasi file kode (pruning bagian yang tidak perlu, optimasi).<br/>• Pemisahan dari `contentDir` meningkatkan performa.                                         |
| `excludedPath`   | Pola glob yang dikecualikan dari pencarian konten dan pemindaian kode.                                         | `string[]` | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.expo/**', '**/.vercel/**', '**/.turbo/**', '**/.tanstack/**', '**/.output/**', '**/.svelte-kit/**', '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']`                                                                                                                                                                                                             | • File yang cocok tidak dibaca sebagai file definisi konten.<br/>• Ekstensi VS Code tidak menyarankan ekstraksi konten dari file tersebut.<br/>• Mengaturnya akan menggantikan daftar default. |
| `formatCommand`  | Perintah untuk memformat file konten saat Intlayer menulisnya secara lokal.                                    | `string`   | `undefined`                                                                                                                                                                                                                                   | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` diganti dengan path file.<br/>• Jika tidak ditentukan, Intlayer akan mencoba mendeteksi secara otomatis (menguji prettier, biome, eslint).                                        |

### Konfigurasi Sistem

Pengaturan yang terkait dengan path internal dan hasil output dari Intlayer. Pengaturan ini biasanya bersifat internal dan tidak perlu diubah oleh pengguna.

| Field                     | Description                                                                                    | Type     | Default                           | Example              | Note                                                            |
| ------------------------- | ---------------------------------------------------------------------------------------------- | -------- | --------------------------------- | -------------------- | --------------------------------------------------------------- |
| `baseDir`                 | Direktori dasar untuk proyek.                                                                  | `string` | `process.cwd()`                   | `'/path/to/project'` | Digunakan untuk menyelesaikan semua direktori terkait Intlayer. |
| `dictionariesDir`         | Path direktori untuk menyimpan kamus lokalisasi.                                               | `string` | `'.intlayer/dictionary'`          |                      |                                                                 |
| `moduleAugmentationDir`   | Direktori untuk augmentasi modul, memungkinkan saran IDE yang lebih baik dan pemeriksaan tipe. | `string` | `'.intlayer/types'`               | `'intlayer-types'`   | Pastikan ini disertakan dalam `tsconfig.json`.                  |
| `unmergedDictionariesDir` | Direktori untuk menyimpan kamus yang belum digabungkan.                                        | `string` | `'.intlayer/unmerged_dictionary'` |                      |                                                                 |
| `typesDir`                | Direktori untuk menyimpan tipe kamus.                                                          | `string` | `'.intlayer/types'`               |                      |                                                                 |
| `mainDir`                 | Direktori tempat file aplikasi utama disimpan.                                                 | `string` | `'.intlayer/main'`                |                      |                                                                 |
| `configDir`               | Direktori tempat file konfigurasi disimpan.                                                    | `string` | `'.intlayer/config'`              |                      |                                                                 |
| `cacheDir`                | Direktori tempat file cache disimpan.                                                          | `string` | `'.intlayer/cache'`               |                      |                                                                 |

### Konfigurasi Kamus (Dictionary)

Opsi yang mengontrol operasi kamus, termasuk perilaku pengisian otomatis dan pembuatan konten.

Konfigurasi kamus ini melayani dua tujuan utama:

1. **Nilai Default**: Tentukan nilai default saat membuat file deklarasi konten
2. **Perilaku Fallback**: Berikan nilai fallback ketika field tertentu tidak didefinisikan, memungkinkan Anda menentukan perilaku operasi kamus secara global

Untuk informasi lebih lanjut tentang file deklarasi konten dan bagaimana nilai konfigurasi diterapkan, lihat [Dokumentasi File Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md).

- [Dokumentasi File Konten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md)

| Bidang                      | Deskripsi                                                                                                                                                                  | Tipe                                                                                                            | Default         | Contoh                                                                                      | Catatan                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fill`                      | Mengontrol pembuatan file output pengisian otomatis (terjemahan AI).                                                                                                       | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `true`          | `{ en: '/locales/en/{{key}}.json', fr: ({ key }) => '/locales/fr/${key}.json', es: false }` | • `true`: path default (file yang sama dengan sumber).<br/>• `false`: dinonaktifkan.<br/>• Pola string/fungsi memungkinkan pembuatan per-locale.<br/>• Objek per-locale: setiap locale memiliki pola sendiri; `false` mengecualikan locale.<br/>• Menyertakan `{{locale}}` memungkinkan pembuatan per-locale.<br/>• Pengaturan `fill` tingkat kamus selalu didahulukan daripada pengaturan global ini. |
| `description`               | Membantu editor dan CMS memahami tujuan kamus. Juga digunakan sebagai konteks untuk pembuatan terjemahan AI.                                                               | `string`                                                                                                        | `undefined`     | `'User profile section'`                                                                    |                                                                                                                                                                                                                                                                                                                                                                                                        |
| `locale`                    | Mengalihkan kamus ke format khusus untuk locale tertentu. Setiap bidang yang dideklarasikan menjadi node terjemahan. Jika hilang, kamus dianggap berisi banyak terjemahan. | `LocalesValues`                                                                                                 | `undefined`     | `'en'`                                                                                      | Gunakan ini jika kamus didedikasikan untuk bahasa tertentu, daripada berisi banyak terjemahan.                                                                                                                                                                                                                                                                                                         |
| `contentAutoTransformation` | Apakah akan secara otomatis mengubah string konten menjadi node bertipe (Markdown, HTML, atau sisipan).                                                                    | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                            | `false`         | `true`                                                                                      | • Markdown : `### Title` → `md('### Title')` .<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` .<br/>• Sisipan : `Hello {{name}}` → `insert('Hello {{name}}')` .                                                                                                                                                                                                                          |
| `location`                  | Menunjukkan lokasi penyimpanan file kamus dan bagaimana file tersebut disinkronkan dengan CMS.                                                                             | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`         | `'local'`       | `'hybrid'`                                                                                  | • `'local'`: Hanya manajemen lokal.<br/>• `'remote'`: Hanya manajemen jarak jauh (CMS).<br/>• `'hybrid'`: Manajemen lokal dan jarak jauh.<br/>• `'plugin'` atau string kustom: Dikelola melalui plugin atau sumber kustom.                                                                                                                                                                             |
| `importMode`                | Mengontrol bagaimana kamus diimpor.                                                                                                                                        | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                                      | `'static'`      | `'dynamic'`                                                                                 | • `'static'`: Impor statis.<br/>• `'dynamic'`: Impor dinamis melalui Suspense.<br/>• `'fetch'`: Pengambilan melalui API LIVE Sync; fallback ke `'dynamic'` jika gagal.<br/>• Memerlukan plugin `@intlayer/babel` dan `@intlayer/swc`.<br/>• Kunci harus dideklarasikan secara statis.<br/>• Diabaikan jika `optimize` dinonaktifkan.<br/>• Tidak berdampak pada `getIntlayer`, `getDictionary`, dll.   |
| `format`                    | Format pesan default untuk semua kamus dalam proyek.                                                                                                                       | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'`        | `'intlayer'`    | `'icu'`                                                                                     | • `'intlayer'`: Format intlayer asli.<br/>• `'icu'`: Format pesan ICU.<br/>• `'i18next'`: Format i18next.<br/>• `'vue-i18n'`: Format Vue I18n.<br/>• `'po'`: Format GNU Gettext PO.                                                                                                                                                                                                                    |
| `priority`                  | Prioritas kamus. Saat menyelesaikan konflik antar kamus, nilai yang lebih tinggi akan didahulukan daripada yang lebih rendah.                                              | `number`                                                                                                        | `undefined`     | `1`                                                                                         |                                                                                                                                                                                                                                                                                                                                                                                                        |
| `live`                      | DEPRECATED - gunakan `importMode: 'fetch'`. Sebelumnya menunjukkan apakah akan mengambil konten kamus secara dinamis melalui API Live Sync.                                | `boolean`                                                                                                       | `undefined`     |                                                                                             | Diganti namanya menjadi `importMode: 'fetch'` di v8.0.0.                                                                                                                                                                                                                                                                                                                                               |
| `schema`                    | Dibuat secara otomatis oleh Intlayer untuk validasi skema JSON.                                                                                                            | `'https://intlayer.org/schema.json'`                                                                            | Dibuat otomatis |                                                                                             | Jangan mengedit secara manual.                                                                                                                                                                                                                                                                                                                                                                         |
| `title`                     | Membantu mengidentifikasi kamus di editor dan CMS.                                                                                                                         | `string`                                                                                                        | `undefined`     | `'User Profile'`                                                                            |                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tags`                      | Mengklasifikasikan kamus dan memberikan konteks atau instruksi untuk editor dan AI.                                                                                        | `string[]`                                                                                                      | `undefined`     | `['user', 'profile']`                                                                       |                                                                                                                                                                                                                                                                                                                                                                                                        |
| `version`                   | Versi kamus jarak jauh; membantu melacak versi yang sedang digunakan.                                                                                                      | `string`                                                                                                        | `undefined`     | `'1.0.0'`                                                                                   | • Dikelola di CMS.<br/>• Jangan mengedit secara lokal.                                                                                                                                                                                                                                                                                                                                                 |

**Contoh `fill`**:

```ts
dictionary: {
  fill: {
    en: "/locales/en/{{key}}.content.json",
    fr: ({ key }) => `/locales/fr/${key}.content.json`,
    es: false,
  },
};
```

### Konfigurasi Logger (Log)

Pengaturan untuk menyesuaikan output log Intlayer.

| Bidang   | Deskripsi                      | Tipe                                                           | Default         | Contoh             | Catatan                                                                                                                                       |
| -------- | ------------------------------ | -------------------------------------------------------------- | --------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`   | Menentukan mode logger.        | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`        | • `'verbose'`: Mencatat lebih banyak informasi untuk penelusuran kesalahan (debugging).<br/>• `'disabled'`: Menonaktifkan logging sepenuhnya. |
| `prefix` | Prefiks untuk semua pesan log. | `string`                                                       | `'[intlayer] '` | `'[mój prefiks] '` |                                                                                                                                               |

### Konfigurasi AI (AI)

Pengaturan untuk mengelola fitur-fitur AI dalam Intlayer, termasuk penyedia, model, dan kunci API.

Konfigurasi ini bersifat opsional jika Anda mendaftar dengan kunci akses di [Intlayer Dashboard](https://app.intlayer.org/project). Intlayer secara otomatis akan mengelola solusi AI yang paling hemat biaya dan efisien untuk kebutuhan Anda. Menggunakan pengaturan default memastikan dukungan jangka panjang terbaik karena Intlayer terus diperbarui untuk menggunakan model-model terbaru.

Jika Anda lebih suka menggunakan kunci API Anda sendiri atau model tertentu, Anda dapat mendefinisikan konfigurasi AI Anda sendiri.
Konfigurasi AI ini akan digunakan secara global di seluruh lingkungan Intlayer Anda. Perintah CLI seperti `fill` akan menggunakan pengaturan ini sebagai default, begitu juga dengan SDK, Visual Editor, dan CMS. Anda dapat mengesampingkan default ini untuk kasus penggunaan tertentu menggunakan parameter perintah.

Intlayer mendukung berbagai penyedia AI untuk memastikan fleksibilitas maksimal. Penyedia yang saat ini didukung meliputi:

- **OpenAI** (Default)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Bidang               | Deskripsi                                                                                                                                       | Tipe                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Default     | Contoh                                                        | Catatan                                                                                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Penyedia yang akan digunakan untuk fitur AI Intlayer.                                                                                           | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Penyedia yang berbeda memerlukan kunci API yang berbeda dan memiliki struktur harga yang berbeda pula.                                                                                |
| `model`              | Model AI yang akan digunakan dalam fitur AI.                                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Tidak ada   | `'gpt-5.6-terra'`                                             | Model tertentu bergantung pada penyedia.                                                                                                                                              |
| `temperature`        | Mengontrol keacakan respons AI.                                                                                                                 | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Tidak ada   | `0.1`                                                         | Temperatur yang lebih tinggi = respons yang lebih kreatif tetapi kurang andal.                                                                                                        |
| `apiKey`             | Kunci API Anda untuk penyedia yang dipilih.                                                                                                     | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Tidak ada   | `process.env.OPENAI_API_KEY`                                  | Jaga kerahasiaannya; simpan dalam variabel lingkungan.                                                                                                                                |
| `applicationContext` | Konteks tambahan tentang aplikasi Anda untuk membantu AI menghasilkan terjemahan yang lebih akurat (domain, audiens target, nada, terminologi). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Tidak ada   | `'mój własny kontekst aplikacji'`                             | Dapat digunakan untuk menambahkan aturan (misalnya: `"Anda tidak boleh menerjemahkan URL Anda"` ).                                                                                    |
| `baseURL`            | URL dasar untuk AI API.                                                                                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Tidak ada   | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Dapat merujuk ke endpoint AI API lokal atau kustom.                                                                                                                                   |
| `dataSerialization`  | Format serialisasi data untuk fitur AI.                                                                                                         | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: default, andal; menggunakan lebih banyak token.<br/>• `'toon'`: lebih sedikit token, kurang stabil.<br/>• Meneruskan parameter tambahan ke model (upaya penalaran, dll.). |

### Konfigurasi Build (Build)

Pengaturan yang mengontrol bagaimana Intlayer mengoptimalkan dan mengompilasi internasionalisasi aplikasi Anda.

Pengaturan build berlaku untuk plugin `@intlayer/babel` dan `@intlayer/swc`.

> Dalam mode pengembangan, Intlayer menggunakan impor kamus statis untuk memfasilitasi proses pengembangan.

> Selama optimasi, Intlayer mengganti panggilan kamus dengan optimasi pemisahan kode (chunking) sehingga bundel akhir hanya mengimpor kamus yang benar-benar digunakan.

| Bidang                | Deskripsi                                                                                                                        | Tipe                             | Default                                                                                                                                                                           | Contoh                                                                        | Catatan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Mengontrol mode eksekusi build.                                                                                                  | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                    | • `'auto'`: Build dipicu secara otomatis selama build aplikasi.<br/>• `'manual'`: Hanya dijalankan melalui perintah build eksplisit.<br/>• Dapat berguna untuk mencegah build kamus (misalnya: untuk menghindari eksekusi di lingkungan Node.js).                                                                                                                                                                                                                                                                                                                                               |
| `optimize`            | Mengontrol apakah optimasi build dilakukan.                                                                                      | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                       | • Jika tidak ditentukan, ini akan dipicu selama build framework (Vite/Next.js).<br/>• `true` memaksakan optimasi bahkan dalam mode pengembangan.<br/>• `false` menonaktifkannya.<br/>• Jika diaktifkan, mengganti panggilan kamus dengan optimasi chunking.<br/>• Memerlukan plugin `@intlayer/babel` dan `@intlayer/swc`.                                                                                                                                                                                                                                                                      |
| `minify`              | Minifikasikan kamus untuk mengurangi ukuran bundle.                                                                              | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Apakah bundel harus diminifikasi.<br/>• Default: `false` dalam produksi.<br/>• Opsi ini akan diabaikan jika `optimize` dinonaktifkan.<br/>• Opsi ini akan diabaikan jika `editor.enabled` adalah true.                                                                                                                                                                                                                                                                                                                                                                                        |
| `purge`               | Bersihkan kunci yang tidak digunakan dalam kamus.                                                                                | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | • Apakah bundel harus dibersihkan.<br/>• Default: `false` dalam produksi.<br/>• Opsi ini akan diabaikan jika `optimize` dinonaktifkan.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `checkTypes`          | Menunjukkan apakah build harus memeriksa tipe TypeScript dan mencatat error.                                                     | `boolean`                        | `false`                                                                                                                                                                           |                                                                               | Dapat memperlambat performa build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `chunkGrouping`       | Menentukan apakah potongan kamus per lokal harus dikelompokkan berdasarkan batas pemisahan kode yang menggunakannya.             | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Tanpa pengelompokan, halaman yang tersusun dari banyak komponen mengirim satu permintaan per kamus.<br/>• Kamus yang dijangkau dari beberapa batas dipindahkan ke potongan bersama, sehingga tidak ada halaman yang membawa konten halaman lain.<br/>• Hanya berlaku untuk kamus yang menggunakan `importMode: 'dynamic'`.<br/>• Hanya berlaku untuk build klien, dan hanya saat bundling (bukan di mode dev).                                                                                                                                                                                |
| `dictionariesPreload` | Menentukan apakah kamus harus dimuat bersama potongan yang menggunakannya, alih-alih diambil setelah potongan tersebut dirender. | `boolean`                        | `true`                                                                                                                                                                            |                                                                               | • Titik masuk yang dihasilkan menunggu lokal penjelajahan di tingkat teratas, sehingga rute yang dimuat secara lazy tidak dianggap dimuat sampai kontennya tersedia.<br/>• Pembacaan dirender secara sinkron alih-alih ditangguhkan, sehingga navigasi tidak lagi menampilkan kedipan status pemuatan.<br/>• Hanya lokal yang telah ditentukan yang ditunggu, sehingga halaman hanya mengunduh bahasa yang ditampilkannya.<br/>• Hanya berlaku untuk kamus yang menggunakan `importMode: 'dynamic'`, pada build klien.<br/>• Memerlukan bundler yang mendukung top-level await (Vite, esbuild). |
| `outputFormat`        | Mengontrol format output kamus.                                                                                                  | `('esm' &#124; 'cjs')[]`         | `['esm', 'cjs']`                                                                                                                                                                  | `['cjs']`                                                                     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `traversePattern`     | Pola untuk file yang akan dipindai selama optimasi.                                                                              | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']` | • Meningkatkan performa build dengan membatasi optimasi ke file yang relevan.<br/>• Diabaikan jika `optimize` dinonaktifkan.<br/>• Menggunakan pola glob.                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### Konfigurasi Kompiler (Compiler)

Mengontrol pengaturan kompiler Intlayer yang mengumpulkan kamus langsung dari komponen Anda.

| Bidang                  | Deskripsi                                                                                                                                                                                                                                                                                                          | Tipe                                                                                                            | Default     | Contoh                                                                                                                                                   | Catatan                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Menunjukkan apakah kompiler harus aktif untuk mengumpulkan kamus.                                                                                                                                                                                                                                                  | `boolean` &#124; <br/> `'build-only'`                                                                           | `true`      | `'build-only'`                                                                                                                                           | `'build-only'` melewati kompiler selama pengembangan untuk waktu mulai yang lebih cepat; hanya dijalankan selama perintah build.                                                                                 |
| `dictionaryKeyPrefix`   | Prefiks untuk kunci kamus yang dikumpulkan.                                                                                                                                                                                                                                                                        | `string`                                                                                                        | `''`        | `'my-prefix-'`                                                                                                                                           | Ditambahkan sebelum kunci yang dihasilkan (berdasarkan nama file) untuk menghindari konflik.                                                                                                                     |
| `saveComponents`        | Menunjukkan apakah komponen harus disimpan setelah diubah.                                                                                                                                                                                                                                                         | `boolean`                                                                                                       | `false`     |                                                                                                                                                          | • Jika `true`, file asli akan ditimpa dengan versi yang telah diubah.<br/>• Memungkinkan kompiler dijalankan sekali, lalu dihapus.                                                                               |
| `output`                | Mendefinisikan path file output. Menggantikan `outputDir`. Mendukung variabel template: `{{fileName}}`, <br/> `{{key}}`, <br/> `{{locale}}`, <br/> `{{extension}}`, <br/> `{{componentFileName}}`, <br/> `{{componentExtension}}`, <br/> `{{format}}`, <br/> `{{componentFormat}}`, <br/> `{{componentDirPath}}` . | `boolean` &#124; <br/> `FilePathPattern` &#124; <br/> `Partial<Record<Locale, boolean &#124; FilePathPattern>>` | `undefined` | `'./{{fileName}}{{extension}}'` <br/> `'/locales/{{locale}}/{{key}}.json'` <br/> `{ en: ({ key }) => './locales/en/${key}.json', fr: '...', es: false }` | • Path `./` dihitung relatif terhadap direktori komponen.<br/>• Path `/` dihitung relatif terhadap root proyek.<br/>• `{{locale}}` memungkinkan pembuatan per-locale.<br/>• Mendukung definisi objek per-locale. |
| `noMetadata`            | Jika `true`, kompiler menghapus metadata kamus (key, content wrapper) dari output.                                                                                                                                                                                                                                 | `boolean`                                                                                                       | `false`     | `false` → `{"key":"my-key","content":{"key":"value"}}` <br/> `true` → `{"key":"value"}`                                                                  | • Berguna untuk output i18next per-locale atau ICU MessageFormat JSON.<br/>• Berfungsi baik dengan plugin `loadJSON`.                                                                                            |
| `extractAttributes`     | Atribut yang diekstrak pada setiap elemen, selain `title`, `description`, `placeholder`, `alt`, `aria-label`, dan `label`.                                                                                                                                                                                         | `string[]`                                                                                                      | `undefined` | `['subtitle', 'tooltip']`                                                                                                                                | • Berlaku untuk komponen React, Vue, dan Svelte.                                                                                                                                                                 |
| `extractComponentProps` | Juga mengekstrak props string komponen yang berupa teks (`<SettingsRow hint="Shown in the sidebar" />`).                                                                                                                                                                                                           | `boolean`                                                                                                       | `false`     | `true`                                                                                                                                                   | • Hanya pada elemen berhuruf kapital, untuk nilai dua kata atau lebih.<br/>• Props identifier dan gaya tidak pernah diekstrak: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                           |
| `cache`                 | Menggunakan ulang hasil ekstraksi sebuah komponen jika kode sumbernya, konfigurasi compiler, maupun deklarasi kontennya tidak berubah sejak build terakhir.                                                                                                                                                        | `boolean`                                                                                                       | `true`      | `false`                                                                                                                                                  | • Hasilnya disimpan di `.intlayer/cache/compiler`.<br/>• Mengedit sebuah komponen atau file kontennya hanya mengekstrak ulang komponen tersebut.                                                                 |
| `dictionaryKeyPrefix`   | Prefix kunci kamus                                                                                                                                                                                                                                                                                                 | `string`                                                                                                        | `''`        |                                                                                                                                                          | Menambahkan prefix opsional ke kunci kamus yang diekstrak                                                                                                                                                        |

### Skema Kustom (Custom Schemas)

| Bidang    | Deskripsi                                                                     | Tipe                        |
| --------- | ----------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Memungkinkan Anda menentukan skema Zod untuk memvalidasi struktur kamus Anda. | `Record<string, ZodSchema>` |

### Plugin (Plugins)

| Bidang    | Deskripsi                                    | Tipe               |
| --------- | -------------------------------------------- | ------------------ |
| `plugins` | Daftar plugin Intlayer yang akan disertakan. | `IntlayerPlugin[]` |

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Di mana file intlayer.config.ts harus berada?">

Di root project Anda, di sebelah `package.json`. Intlayer memindai direktori kerja dan direktori induk untuk mencari `intlayer.config.ts`, `intlayer.config.js`, `intlayer.config.mjs`, atau `intlayer.config.cjs`. Anda juga dapat menentukan path khusus melalui flag `--config` pada perintah CLI.

</Question>
<Question title="Bisakah beberapa aplikasi dalam monorepo berbagi satu konfigurasi?">

Bisa. Letakkan pengaturan bersama (locale, penyedia AI…) dalam satu file, lalu arahkan field `preset` setiap aplikasi ke file tersebut: `preset: "../../packages/i18n/intlayer.config.ts"`. Setiap aplikasi hanya mendeklarasikan yang berbeda, dan nilainya diprioritaskan.

</Question>
<Question title="Berapa banyak i18n menambah ukuran bundle saya?">

Jauh lebih sedikit daripada pengaturan berbasis namespace, karena halaman tidak pernah mengunduh katalog yang tidak di-render. Markup yang dirender di server menyelesaikan kontennya di server, dan kompilator build time mengganti panggilan `useIntlayer` dengan entri kamus persis yang digunakan komponen, sehingga kunci dan bahasa yang tidak digunakan dibuang. [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md) membagi sisanya per locale. Dibandingkan dengan alternatif konvensional, Intlayer mengurangi ukuran bundle dan halaman hingga 50%. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md).

- [Kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)
- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/benchmark/index.md)

</Question>
<Question title="Bisakah saya bermigrasi dari i18next, next-intl atau react-i18next tanpa menulis ulang komponen saya?">

Ya, dan ada dua jalur. Anda dapat memigrasikan konten secara bertahap dengan [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md) atau [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md). Atau Anda dapat mempertahankan API Anda saat ini sepenuhnya: [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md) mengekspos API yang sama persis dengan `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` dan `Lingui`, tetapi ditenagai oleh kamus Intlayer, sehingga hanya import yang berubah dan kode komponen tetap sama.

- [panduan migrasi i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_i18next_to_intlayer.md)
- [panduan migrasi next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_next-intl_to_intlayer.md)
- [adapter kompatibilitas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compat/index.md)

</Question>
<Question title="Bisakah saya menyimpan file terjemahan JSON yang sudah ada?">

Ya. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md) menjaga file `/messages/{locale}/{namespace}.json` Anda sebagai sumber kebenaran dan menghasilkan kamus Intlayer darinya, di kedua arah. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md) melakukan hal yang sama untuk katalog gettext, dan [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md) memungkinkan Anda membagi konten berdasarkan bahasa daripada mengelompokkan lokal dalam satu file.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/per_locale_file.md)

</Question>
<Question title="Apakah saya harus memindahkan konten saya key by key?">

Tidak. Jalankan `npx intlayer extract` dan Intlayer membaca file sumber Anda, mengeluarkan string yang dihadapi pengguna, dan menulis file `.content` di sebelah masing-masing, sehingga Anda meninjau diff alih-alih menyalin string ke dalam katalog satu per satu. Lihat [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md).

- [perintah extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/extract.md)

Untuk alur kerja yang sepenuhnya otomatis, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md) melakukan hal yang sama saat build time pada kode JSX, TSX, Vue dan Svelte, menghasilkan kamus pada setiap perubahan sehingga tidak ada kunci yang perlu dikelola secara manual. Karena bekerja melalui analisis statis, string yang hanya ada di runtime berada di luar jangkauannya.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/compiler.md)

</Question>
<Question title="Apa tooling editor dan agen AI yang tersedia?">

Lima bagian, semuanya opsional:

- **[Ekstensi VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/vs_code_extension.md)**: lompat dari kunci `useIntlayer` ke file konten yang mendeklarasikannya, ekstrak konten dari komponen, dan jalankan build, fill, test, push dan pull dari command palette atau tab Intlayer.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/lsp.md)**: kesadaran yang sama di editor mana pun yang mendukung LSP, dengan go to definition, hover preview dari nilai terjemahan, autocompletion kunci, dan peringatan ketika kunci tidak dideklarasikan di mana pun. Ini juga menyelesaikan panggilan `i18next`, `react-i18next`, `next-intl` dan `use-intl`.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/mcp_server.md)**: mengekspos dokumentasi Intlayer dan CLI ke Cursor, VS Code, Claude Desktop, Claude Code dan ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/agent_skills.md)**: keahlian terfokus seperti `intlayer-config`, `intlayer-cli` dan `intlayer-content`.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/eslint.md)**: aturan `no-raw-text` menandai string hardcoded.

</Question>
<Question title="Bagaimana cara menambahkan bahasa baru ke aplikasi saya?">

Tambahkan kode locale ke array `internationalization.locales`, lalu jalankan `npx intlayer fill` untuk menerjemahkan konten yang ada secara otomatis. Compiler akan menyertakan bahasa baru pada build berikutnya.

</Question>
<Question title="Bagaimana cara menghapus prefix locale dari URL saya?">

Atur `routing.mode`. Nilai `"no-prefix"` menghapus prefix untuk semua bahasa, menentukan locale melalui cookie, header, atau domain. Nilai `"prefix-no-default"` (default) menghapus prefix hanya untuk bahasa utama.

</Question>
<Question title="Bisakah saya menyajikan setiap bahasa dari domainnya sendiri?">

Ya. Opsi `routing.domains` memetakan setiap locale ke hostname, misalnya `{ id: 'example.co.id', en: 'example.com' }`. Deteksi domain didahulukan daripada prefix path, dan `getMultilingualUrls` menghasilkan URL lengkap untuk `hreflang`.

</Question>
<Question title="Bagaimana bahasa pengguna dideteksi?">

Melalui `routing.storage`, yang mencantumkan sumber sesuai urutan prioritas: biasanya URL terlebih dahulu, lalu cookie, kemudian header `Accept-Language`, dan beralih ke bahasa default jika tidak ditemukan.

</Question>
<Question title="Apa yang dilakukan routing.enableProxy?">

Mengontrol proxy routing locale, middleware yang menyelesaikan prefix dan redirect. Secara default proxy aktif di mode dev dan produksi. Jika disetel ke `false`, proxy dinonaktifkan sepenuhnya.

</Question>
<Question title="Apa perbedaan antara importMode static, dynamic dan fetch?">

`"static"`, nilai default, mengimpor kamus secara statis sehingga dibundel dan dibaca secara sinkron. `"dynamic"` mengimpornya melalui Suspense, sehingga sebuah locale hanya diunduh ketika komponen merendernya, yang Anda butuhkan untuk kumpulan konten yang besar. `"fetch"` mengambilnya dari API live sync dan kembali ke `"dynamic"` jika gagal. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md) dan [kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md).

- [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md)
- [kamus dinamis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dynamic_dictionaries/index.md)

</Question>
<Question title="Di mana saya mengatur AI provider dan API key untuk terjemahan otomatis?">

Di file konfigurasi atau di baris perintah dengan `--provider`, `--model`, dan `--api-key`. Kunci tetap milik Anda: panggilan terjemahan berjalan dari mesin Anda atau runner CI Anda langsung ke provider yang Anda pilih, sehingga tidak ada yang melewati pihak ketiga. Lihat [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md).

- [perintah fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/fill.md)

</Question>
<Question title="Apakah saya perlu me-restart server pengembangan setelah mengubah konfigurasi?">

Biasanya tidak. Watcher Intlayer memantau file `intlayer.config.ts`: saat disimpan, ia memuat ulang konfigurasi dan memperbarui kamus di latar belakang.

</Question>

</FAQ>
