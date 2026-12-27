---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "Menguji terjemahan dengan Intlayer"
description: "Uji konten Intlayer Anda: deteksi terjemahan yang hilang, validasi kamus di CI, dan render komponen per locale dalam unit test."
keywords:
  - Pengujian
  - Intlayer
  - Internasionalisasi
  - Studio
  - Sistem Manajemen Konten
  - Editor Visual
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "Menjelaskan bahwa content test keluar dengan kode non-zero ketika locale wajib hilang"
  - version: 6.0.1
    date: 2025-10-05
    changes: "Membuat pengujian asinkron dan menambahkan opsi build"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Pengenalan pengujian"
author: aymericzip
---

# Menguji konten Anda

Panduan ini menunjukkan cara memverifikasi secara otomatis bahwa kamus Anda lengkap, menangkap terjemahan yang hilang sebelum pengiriman, dan menguji UI yang dilokalisasi dalam aplikasi Anda.

## Apa yang bisa Anda uji

- **Terjemahan yang hilang**: gagal CI jika ada locale yang diperlukan hilang untuk kamus apa pun.
- **Rendering UI yang dilokalisasi**: render komponen dengan penyedia locale tertentu dan pastikan teks/atribut yang terlihat.
- **Audit saat build**: jalankan `npx intlayer content test` secara lokal atau di CI; perintah keluar dengan kode non-zero ketika terjemahan wajib hilang.

## Mulai cepat: audit melalui CLI

Jalankan audit dari root proyek Anda:

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

Flag yang berguna:

- `--env-file [path]`: memuat variabel lingkungan dari sebuah file.
- `-e, --env [name]`: memilih profil lingkungan.
- `--base-dir [path]`: menetapkan direktori dasar aplikasi untuk resolusi.
- `--verbose`: menampilkan log secara detail.
- `--prefix [label]`: menambahkan prefix pada baris log.
- `--build [build]`: membangun kamus sebelum pengujian untuk memastikan konten terbaru. True akan memaksa build, false akan melewati build, undefined akan menggunakan cache build.

Perintah keluar dengan kode `1` ketika ada locale wajib yang hilang (lihat `requiredLocales` di konfigurasi Anda), dan `0` jika tidak. Anda dapat menggunakannya langsung untuk menggagalkan job CI atau hook commit. Pengujian programatik di bawah ini adalah alternatif opsional.

## Pengujian programatik (Vitest/Jest)

Gunakan Intlayer CLI API untuk memastikan tidak ada terjemahan yang hilang untuk locale wajib Anda.

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("translations", () => {
  it("has no missing required locales", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // Berguna saat pengujian gagal secara lokal atau di CI
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Setara Jest:

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("tidak ada locale wajib yang hilang", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    // Berguna saat pengujian gagal secara lokal atau di CI
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

Cara kerjanya:

- Intlayer membaca konfigurasi Anda (locales, requiredLocales) dan kamus yang dideklarasikan, lalu melaporkan:
  - `missingTranslations`: per kunci, locale mana yang hilang dan dari file mana.
  - `missingLocales`: gabungan dari semua locale yang hilang.
  - `missingRequiredLocales`: subset terbatas pada `requiredLocales` (atau semua locales jika `requiredLocales` tidak disetel).

## Menguji UI yang dilokalkan (React / Next.js)

Render komponen di bawah penyedia Intlayer dan lakukan assert pada konten yang terlihat.

Contoh React (Testing Library):

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("menampilkan judul yang dilokalkan dalam bahasa Inggris", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("Expected English title")).toBeInTheDocument();
});
```

Contoh Next.js (App Router): gunakan pembungkus framework:

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("menampilkan heading yang dilokalkan dalam bahasa Prancis", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(
    screen.getByRole("heading", { name: "Titre attendu" })
  ).toBeInTheDocument();
});
```

Tips:

- Saat Anda membutuhkan nilai string mentah untuk atribut (misalnya, `aria-label`), akses field `.value` yang dikembalikan oleh `useIntlayer` di React.
- Simpan kamus berdekatan dengan komponen untuk memudahkan pengujian unit dan pembersihan.

## Integrasi Berkelanjutan

Jalankan audit CLI di CI. Perintah ini menggagalkan job ketika terjemahan wajib hilang.

`package.json`:

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

Alternatif: Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

Contoh GitHub Actions:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

Opsional: jalankan audit CLI untuk ringkasan yang mudah dibaca manusia bersamaan dengan pengujian:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## Pemecahan Masalah

- Pastikan konfigurasi Intlayer Anda mendefinisikan `locales` dan (opsional) `requiredLocales`.
- Jika aplikasi Anda menggunakan kamus dinamis atau jarak jauh, jalankan pengujian di lingkungan di mana kamus tersebut tersedia.
- Untuk monorepo campuran, gunakan `--base-dir` untuk mengarahkan CLI ke root aplikasi yang benar.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Mengapa `intlayer content test` lolos padahal ada terjemahan yang hilang?">

Command ini hanya gagal untuk locale yang tercantum di `requiredLocales`. Terjemahan yang hilang di locale opsional tidak mengubah exit code. Jika `requiredLocales` tidak diatur, Intlayer mewajibkan semua locale di `locales`. Tambahkan sebuah bahasa ke `requiredLocales` di [konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md) Anda begitu bahasa itu harus lengkap.

</Question>

<Question title="Bagaimana cara menguji komponen React dalam beberapa bahasa dengan Vitest atau Jest?">

Parametrikan test dengan `test.each` dan teruskan setiap locale ke `IntlayerProvider`, beserta teks yang Anda harapkan:

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="Apakah saya perlu build dictionary Intlayer sebelum menjalankan test di CI?">

Ya, untuk component test: komponen Anda membaca dictionary yang sudah di-build, dan checkout CI yang baru mungkin belum memilikinya. Jalankan `npx intlayer build` sebelum test runner. Untuk audit saja, `npx intlayer content test --build` mem-build ulang dictionary terlebih dahulu, sehingga memeriksa konten Anda saat ini. Lihat [command build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/build.md).

</Question>

</FAQ>
