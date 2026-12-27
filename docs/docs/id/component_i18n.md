---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Membuat komponen React atau Next.js multibahasa"
description: Pelajari cara mendeklarasikan dan mengambil konten yang dilokalkan untuk membangun komponen React atau Next.js multibahasa dengan Intlayer.
keywords:
  - i18n
  - komponen
  - react
  - multibahasa
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Cara membuat komponen multibahasa (i18n) dengan Intlayer

Panduan ini menunjukkan langkah minimal untuk membuat komponen UI multibahasa dalam dua pengaturan umum:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Deklarasikan konten Anda (dibagikan untuk React dan Next.js)

Buat file deklarasi konten di dekat komponen Anda. Ini menjaga terjemahan tetap dekat dengan tempat mereka digunakan dan memungkinkan keamanan tipe.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

JSON juga didukung jika Anda lebih suka menggunakan file konfigurasi.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Ambil konten Anda

### Kasus A. Aplikasi React (Vite/SPA)

Pendekatan default: gunakan `useIntlayer` untuk mengambil berdasarkan key.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Rendering sisi server atau di luar provider: gunakan `react-intlayer/server` dan berikan `locale` secara eksplisit saat diperlukan.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Alternatif: `useDictionary` dapat membaca seluruh objek yang dideklarasikan jika Anda lebih suka menempatkan struktur di lokasi pemanggilan.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Kasus B. Next.js (App Router)

Utamakan komponen server untuk keamanan data dan performa. Gunakan `useIntlayer` dari `next-intlayer/server` di file server, dan `useIntlayer` dari `next-intlayer` di komponen klien.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Tip: Untuk metadata halaman dan SEO, Anda juga dapat mengambil konten menggunakan `getIntlayer` dan menghasilkan URL multibahasa melalui `getMultilingualUrls`.

## Mengapa pendekatan komponen Intlayer adalah yang terbaik

- **Kolokasi**: Deklarasi konten berada dekat dengan komponen, mengurangi pergeseran dan meningkatkan penggunaan ulang di seluruh sistem desain.
- **Keamanan tipe**: Kunci dan struktur memiliki tipe yang kuat; terjemahan yang hilang muncul saat build-time, bukan saat runtime.
- **Server-first**: Bekerja secara native di komponen server untuk keamanan dan performa yang lebih baik.
- **Tree-shaking**: Hanya konten yang digunakan oleh komponen yang dibundel, menjaga ukuran payload tetap kecil pada aplikasi besar.
- **DX & tooling**: Middleware bawaan, helper SEO, dan terjemahan Visual Editor/AI opsional mempermudah pekerjaan sehari-hari.

Lihat perbandingan dan pola dalam rangkuman yang berfokus pada Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menerjemahkan atribut alt, placeholder, atau aria-label di React?">

Baca `.value` dari field konten, yaitu string biasa yang diharapkan atribut HTML:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Gunakan field tanpa `.value` ketika Anda me-render-nya sebagai child, agar visual editor tetap bisa menargetkannya.

</Question>

<Question title="Bagaimana cara menambahkan variabel ke string terjemahan di React?">

Tulis placeholder `{{name}}` di setiap terjemahan dan bungkus dengan `insert`, misalnya `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. Field kemudian menjadi fungsi: panggil `content.greeting({ name: "Alice" })` di komponen Anda. Setiap bahasa bisa menempatkan variabel sesuai kebutuhan tata bahasanya. Lihat [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md).

</Question>

<Question title="Bagaimana cara menangani plural di komponen React atau Next.js multibahasa?">

Deklarasikan node `plural` di dalam setiap bahasa pada `t`, dengan kategori yang dipakai bahasa tersebut (`one`, `few`, `many`, `other`). Di komponen, panggil field dengan sebuah count, misalnya `content.openings({ count: 3 })`. Intlayer memilih kategori berdasarkan aturan locale saat ini dan mengganti `{{count}}`. Lihat [plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md).

</Question>

</FAQ>

## Panduan dan referensi terkait

- Setup React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_react_router_v7.md
- Mulai TanStack: https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_tanstack.md
- Setup Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_16.md
- Mengapa Intlayer dibandingkan dengan next-intl dan next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/next-i18next_vs_next-intl_vs_intlayer.md

Halaman-halaman ini mencakup setup menyeluruh, penyedia, routing, dan helper SEO.
