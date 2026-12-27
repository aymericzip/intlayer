---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Dokumentasi Hook useIntlayer | react-intlayer
description: "Gunakan useIntlayer di React untuk membaca konten terlokalisasi dari kamus berdasarkan key, bertipe dari file deklarasi konten Anda."
keywords:
  - useIntlayer
  - kamus
  - kunci
  - Intlayer
  - Internasionalisasi
  - Dokumentasi
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Dokumentasi Hook useIntlayer

Hook `useIntlayer` memungkinkan Anda mengambil content terlokalisasi dari dictionary menggunakan key-nya. Hook ini berbasis `useDictionary`, tetapi otomatis menyuntikkan versi dictionary yang dioptimalkan dari deklarasi hasil generate.

## Penggunaan

```tsx
import { useIntlayer } from "react-intlayer";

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

Hook ini menjalankan tugas berikut:

1. **Deteksi Locale**: Menggunakan locale saat ini dari konteks `IntlayerProvider`.
2. **Injeksi Dictionary**: Otomatis menyuntikkan content dictionary sesuai key yang diberikan, menggunakan deklarasi teroptimasi yang dihasilkan compiler Intlayer.
3. **Pemrosesan Terjemahan**: Menyelesaikan content berdasarkan locale yang terdeteksi, memproses definisi `t()`, `enu()`, dll. di dalam dictionary.
