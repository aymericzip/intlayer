---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Konten jamak: aturan jamak CLDR"
description: "Deklarasikan bentuk jamak sesuai locale di Intlayer dengan kategori CLDR (zero, one, two, few, many, other), di-resolve dari sebuah angka."
keywords:
  - Jamak
  - Pluralisasi
  - CLDR
  - Internasionalisasi
  - Dokumentasi
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$plural`, yang menggantikan `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Konten Jamak / Jamak di Intlayer

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cara Kerja Jamak

Fungsi `plural` memetakan kategori CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) ke konten. Intlayer memilih kategori dari locale aktif dan sebuah jumlah, menggunakan [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

Berbeda dengan [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md), yang memilih konten berdasarkan rentang numerik yang Anda tentukan sendiri, `plural` mendelegasikan pemilihan ke aturan CLDR. Inilah yang membuatnya skalabel untuk bahasa dengan aturan pluralisasi yang kompleks, seperti Rusia, Polandia, Arab, atau Welsh, tanpa harus menulis logika modulo secara manual.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md)

## Kapan Menggunakan `plural` vs `enu`

| Kasus penggunaan                                                          | Pembantu |
| ------------------------------------------------------------------------- | -------- |
| Bentuk jamak tata bahasa yang peka terhadap locale (satu apel / dua apel) | `plural` |
| Rentang angka kustom (`<5`, `>=10`) atau kategori non-CLDR                | `enu`    |

Jika Anda hanya menargetkan bahasa Inggris (yang hanya memiliki `one` / `other`), keduanya berfungsi. Untuk bahasa apa pun dengan perbedaan `few` / `many` / `two`, lebih disukai `plural`.

## Menyiapkan Konten Jamak

Deklarasikan kategori dengan `plural`. `other` wajib ada: menjadi fallback untuk kategori yang tidak Anda tulis.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      id: plural({
        other: "{{count}} lowongan",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "id": {
          "$plural": {
            "other": "{{count}} lowongan"
          }
        }
      }
    }
  }
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$plural` mendeklarasikan node plural, seperti `plural()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

> Kategori yang didukung adalah `zero`, `one`, `two`, `few`, `many`, `other`. Anda hanya perlu mendeklarasikan kategori yang digunakan bahasa target Anda, Intlayer kembali ke `other` ketika tidak ada kategori spesifik yang cocok.
>
> Placeholder `{{count}}` secara otomatis diganti dengan hitungan yang Anda berikan saat runtime. Anda juga dapat menyertakan placeholder lain (lihat [Placeholder khusus](#custom-placeholders) di bawah).

## Menggunakan Konten Jamak dengan React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Store diakses dengan `$`. Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* Dalam bahasa Inggris:                               */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah jumlah:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Anda dapat memanggil fungsi yang dikembalikan dengan dua cara yang setara:

```tsx
totalOpenings(21); // singkatan: hanya hitungan
totalOpenings({ count: 21 }); // bentuk eksplisit
```

  </Tab>
</Tabs>

## Placeholder khusus

String jamak dapat menyertakan placeholder selain `{{count}}`. Lewatkan dalam bentuk objek bersama `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      other: "{{name}}, Anda memiliki {{count}} pesan baru",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, Anda memiliki 1 pesan baru"

summary({ count: 7, name: "Alice" });
// → "Alice, Anda memiliki 7 pesan baru"
```

## Sekilas Kategori CLDR

Bahasa yang berbeda menggunakan subset kategori CLDR yang berbeda. Beberapa kasus umum:

| Bahasa                        | Kategori yang digunakan                      |
| ----------------------------- | -------------------------------------------- |
| Inggris (`en`)                | `one`, `other`                               |
| Prancis (`fr`)                | `one`, `many`, `other`                       |
| Rusia (`ru`)                  | `one`, `few`, `many`, `other`                |
| Polandia (`pl`)               | `one`, `few`, `many`, `other`                |
| Arab (`ar`)                   | `zero`, `one`, `two`, `few`, `many`, `other` |
| Jepang / Mandarin / Indonesia | `other` saja                                 |

Anda tidak perlu menghafal ini, deklarasikan kategori yang Anda miliki terjemahannya, dan Intlayer akan kembali ke `other` jika diperlukan.

## Batasan

`plural` belum bisa membungkus node lain: letakkan `t()` di luar `plural()`, bukan di dalamnya.

Valid:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Tidak Valid:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menampilkan pesan 'No items' ketika count bernilai nol dengan `plural()`?">

Tambahkan key count persis, `'=0'`. Intlayer memeriksa count persis sebelum kategori CLDR, sehingga berfungsi di semua bahasa:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

Kategori `zero` berbeda: hanya berlaku di bahasa yang aturan CLDR-nya mendefinisikannya, seperti bahasa Arab. Dalam bahasa Inggris, 0 masuk ke `other`.

</Question>

<Question title="Apakah `plural()` Intlayer menangani ordinal seperti 1st, 2nd, dan 3rd?">

Tidak. `plural()` memakai aturan cardinal, yang menjawab "berapa banyak". Untuk ordinal, ambil kategorinya dari `new Intl.PluralRules(locale, { type: "ordinal" })` milik JavaScript lalu teruskan ke [node `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md) dengan case `one`, `two`, `few`, dan `other`. Dalam bahasa Inggris, cara ini juga benar untuk 11th, 12th, dan 13th.

</Question>

<Question title="Apakah saya perlu mendeklarasikan semua kategori plural CLDR untuk setiap bahasa?">

Tidak. Hanya `other` yang diwajibkan oleh type `plural()`. Tambahkan kategori yang dipakai tata bahasa setiap locale, misalnya `one` dan `other` dalam bahasa Inggris, atau `one`, `few`, `many`, dan `other` dalam bahasa Polandia. Kategori yang tidak ada memakai fallback `other`, jadi periksa bahasa dengan banyak bentuk: teks fallback bisa salah secara tata bahasa di sana.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Dokumentasi Enumerasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md)
- [Dokumentasi Inseri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md)
- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
