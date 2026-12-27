---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Konten kondisional di Intlayer"
description: "Tampilkan konten berbeda berdasarkan kondisi boolean dengan node cond() Intlayer, dideklarasikan sekali dan di-resolve saat render."
keywords:
  - Konten Kondisional
  - Rendering Dinamis
  - Dokumentasi
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$cond`, yang menggantikan `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Konten Kondisional / Kondisi di Intlayer

## Cara Kerja Kondisi

Fungsi `cond()` memetakan kondisi (biasanya boolean) ke konten. Dengan React Intlayer atau Next Intlayer, nilai yang Anda berikan saat runtime menentukan konten yang cocok.

## Menyiapkan Konten Kondisional

Deklarasikan kondisi dalam file konten:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "konten saya ketika kondisinya benar",
      false: "konten saya ketika kondisinya salah",
      fallback: "konten saya ketika kondisi gagal", // Opsional
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "konten saya ketika kondisinya benar",
        "false": "konten saya ketika kondisinya salah",
        "fallback": "konten saya ketika kondisi gagal", // Opsional
      },
    },
  },
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$cond` mendeklarasikan kondisi, seperti `cond()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

> Tanpa `fallback`, key terakhir yang dideklarasikan dipakai saat kondisi tidak cocok.

## Menggunakan Konten Kondisional dengan React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Panggil node yang dikembalikan `useIntlayer` (dari `react-intlayer`) dengan sebuah kondisi:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Di Client Component, baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Baca dengan `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Baca dengan `useIntlayer`, dan akses store dengan `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Baca dengan `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Dengan `vanilla-intlayer`, baca dengan `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menerjemahkan pesan kondisional, seperti sudah login atau belum, di React?">

Gunakan `t()` di dalam setiap cabang `cond()`, lalu teruskan boolean dari komponen Anda:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` mengembalikan teks yang sesuai dalam locale saat ini.

</Question>

<Question title="Apa perbedaan antara `cond()`, `enu()`, dan `select()` di Intlayer?">

Perbedaannya ada pada nilai yang Anda teruskan. `cond()` menerima boolean, `enu()` menerima angka dan mencocokkan nilai persis atau rentang, dan `select()` menerima string seperti status atau role. Untuk varian laki-laki dan perempuan ada juga `gender()`. Lihat [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/enumeration.md) dan [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md).

</Question>

<Question title="Bisakah saya meneruskan objek atau variabel user ke `cond()`?">

`cond()` mengharapkan boolean, jadi konversi dulu nilainya: `myCondition(Boolean(user))` atau `myCondition(items.length > 0)`. Dengan begitu pengujian tetap berada di kode aplikasi dan kedua teks di content file. Jika ada lebih dari dua state, seperti loading, kosong, dan siap, `select()` lebih cocok daripada kondisi bertingkat.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
