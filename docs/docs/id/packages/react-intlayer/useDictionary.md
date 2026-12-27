---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Hook useDictionary - Dokumentasi React Intlayer
description: "Gunakan useDictionary di React untuk menginterpretasi objek kamus yang Anda deklarasikan sendiri, dengan terjemahan, enumerasi, dan lainnya."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - lokalisasi
  - i18n
  - kamus
  - terjemahan
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Riwayat awal"
author: aymericzip
---

# Dokumentasi Hook useDictionary

Hook `useDictionary` memungkinkan Anda memproses objek mirip dictionary (berisi key dan content) serta menangani terjemahan, enumerasi, dan lainnya di dalamnya. Berbeda dengan `useIntlayer` yang dirancang untuk deklarasi dictionary hasil generate, `useDictionary` lebih fleksibel dan dapat digunakan dengan objek apa pun yang mengikuti struktur dictionary.

## Penggunaan

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Deskripsi

Hook ini menjalankan tugas berikut:

1. **Deteksi Locale**: Menggunakan locale saat ini dari konteks `IntlayerProvider`.
2. **Pemrosesan Terjemahan**: Menyelesaikan content berdasarkan locale yang terdeteksi, memproses definisi `t()`, `enu()`, dll. di dalam objek.
3. **Content Fleksibel**: Bekerja langsung dengan objek yang diberikan, cocok untuk objek yang bukan bagian dari dictionary hasil build. Hasilnya di-memoize berdasarkan `key` dictionary dan locale, sehingga mengubah `content` saja tidak menghitungnya ulang.
