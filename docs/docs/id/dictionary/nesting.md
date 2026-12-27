---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Nesting: gunakan ulang konten antar kamus"
description: "Rujuk satu kamus dari kamus lain dengan node nest() Intlayer untuk menggunakan ulang konten bersama tanpa menduplikasi terjemahan."
keywords:
  - Penanaman
  - Penggunaan Kembali Konten
  - Dokumentasi
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$nest`, yang menggantikan `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Penanaman / Referensi Sub Konten

## Cara Kerja Penanaman

Fungsi `nest()` mereferensikan konten dari dictionary lain lewat key-nya, tanpa menduplikasinya.

## Menyiapkan Nesting

Definisikan konten yang akan dipakai ulang, lalu impor ke file konten lain dengan `nest()`.

### Kamus Dasar

Dictionary yang akan dipakai ulang:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Mereferensikan dengan Nest

Referensikan dari file konten lain, seluruhnya atau satu nilai saja:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Mereferensikan seluruh kamus:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Mereferensikan nilai nested tertentu:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> Di file `.content.json` dan `.content.yaml`, `$nest` berisi kunci kamus yang direferensikan dan atribut opsional `$path` berisi path nilainya. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

Argumen kedua adalah path opsional ke sebuah nilai di dalam konten yang direferensikan. Tanpa path, Anda mendapat seluruh konten dictionary.

## Menggunakan Nesting dengan React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Baca dengan `useIntlayer` dari `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Di Client Component, baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Baca dengan `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Baca dengan `useIntlayer`, dan akses store dengan `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Baca dengan `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Dengan `vanilla-intlayer`, baca dengan `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara memakai ulang terjemahan yang sama di beberapa dictionary?">

Deklarasikan sekali di dictionary bersama, seperti `common`, lalu referensikan dengan `nest("common", "buttons.save")` di mana pun Anda membutuhkannya. Anda cukup mengedit satu string dan semua dictionary yang me-nest-nya ikut berubah. Referensi ini juga berfungsi di file JSON dan YAML lewat `$nest`, sehingga tidak bergantung pada import TypeScript.

</Question>

<Question title="Apakah terjemahan yang di-nest mengikuti locale saat ini?">

Ya. Referensi `nest()` di-resolve ketika dictionary induk dibaca, dengan locale yang sama. Jika `common.buttons.save` dideklarasikan dengan `t()`, membaca induk dalam bahasa Prancis mengembalikan string Prancis, jadi Anda tidak perlu membungkus pemanggilan `nest()` dengan `t()` lagi.

</Question>

<Question title="Apa yang terjadi jika path yang diteruskan ke `nest()` tidak ada?">

Intlayer mengembalikan seluruh konten dictionary yang direferensikan sebagai pengganti nilai yang tidak ada, sehingga path usang tidak melempar error. Jika Anda melihat objek, atau `[object Object]`, padahal mengharapkan string, cocokkan argumen kedua dengan key di dictionary tujuan, dengan titik antar level seperti `subContent.contentNumber`.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
