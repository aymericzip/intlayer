---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Dokumentasi Hook useIntlayer | solid-intlayer
description: "Gunakan useIntlayer di Solid untuk membaca konten terlokalisasi dari kamus berdasarkan key, sebagai nilai reaktif yang mengikuti locale."
keywords:
  - useIntlayer
  - kamus
  - Intlayer
  - intlayer
  - Internasionalisasi
  - Dokumentasi
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Argumen kedua setiap hook pembacaan bisa berupa fungsi yang mengembalikan locale atau selector"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Perbarui penggunaan API useIntlayer Solid ke akses properti langsung"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Dokumentasi terpadu untuk semua ekspor"
author: aymericzip
---

# Dokumentasi Hook useIntlayer

Hook `useIntlayer` memungkinkan Anda mengambil konten yang dilokalkan dari sebuah kamus menggunakan kuncinya. Di Solid, hook ini mengembalikan fungsi **accessor** reaktif yang akan diperbarui setiap kali locale berubah.

## Penggunaan

```tsx
import { useIntlayer } from "solid-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Deskripsi

Hook ini melakukan tugas-tugas berikut:

1. **Locale Detection**: Ia menggunakan locale saat ini dari konteks `IntlayerProvider`.
2. **Dictionary Injection**: Ia secara otomatis menyuntikkan isi kamus yang sesuai dengan key yang diberikan, menggunakan deklarasi teroptimasi yang dihasilkan oleh compiler Intlayer.
3. **Reactivity**: Ia mengembalikan sebuah accessor Solid (`Accessor<T>`) yang secara otomatis dievaluasi ulang ketika state locale global berubah.
4. **Pemrosesan Terjemahan**: ia menyelesaikan konten berdasarkan locale yang terdeteksi, memproses setiap definisi `t()`, `enu()`, dll., yang ditemukan dalam dictionary.

## Parameter

- **key**: Kunci unik dari dictionary (seperti yang didefinisikan dalam file deklarasi konten Anda).
- **localeOrSelector** (opsional): Sebuah locale, selector (`{ variant }`, `{ item }`, opsional dengan `locale`), atau fungsi yang mengembalikan salah satunya.

## Selector reaktif

Body komponen Solid hanya berjalan sekali. Untuk mengikuti sebuah signal, berikan fungsi: hook memanggilnya di dalam scope reaktifnya, sehingga konten diperbarui saat signal berubah.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Mengembalikan

Sebuah fungsi accessor (`() => Content`) yang mengembalikan konten terlokalisasi.
