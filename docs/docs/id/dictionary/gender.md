---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Konten berbasis gender di Intlayer"
description: "Sesuaikan pesan dengan gender pembaca menggunakan node gender() Intlayer: varian laki-laki, perempuan, dan default di satu tempat."
keywords:
  - Konten Berdasarkan Gender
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$gender`, yang menggantikan `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Memperkenalkan konten berdasarkan gender"
author: aymericzip
---

# Konten Berdasarkan Gender / Gender di Intlayer

## Cara Kerja Gender

Fungsi `gender()` memetakan nilai gender (`male`, `female`) ke konten. Dengan React Intlayer atau Next Intlayer, gender yang Anda berikan saat runtime menentukan konten yang cocok.

## Menyiapkan Konten Berdasarkan Gender

Deklarasikan varian gender dalam file konten:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "konten saya untuk pengguna laki-laki",
      female: "konten saya untuk pengguna perempuan",
      fallback: "konten saya ketika gender tidak ditentukan", // Opsional
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "konten saya untuk pengguna laki-laki",
        "female": "konten saya untuk pengguna perempuan",
        "fallback": "konten saya ketika gender tidak ditentukan", // Opsional
      },
    },
  },
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$gender` mendeklarasikan node gender, seperti `gender()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

> Tanpa `fallback`, key terakhir yang dideklarasikan dipakai saat gender tidak ada atau tidak dikenal.

## Menggunakan Konten Berbasis Gender dengan React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Panggil node yang dikembalikan `useIntlayer` (dari `react-intlayer`) dengan sebuah gender:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Di Client Component, baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Baca dengan `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Baca dengan `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara menangani gender non-biner atau tidak diketahui di Intlayer?">

Node `gender()` mengenal `male`, `female`, dan `fallback`. Tulis kalimat netral gender di `fallback`, yang dipakai ketika gender tidak ada atau tidak diketahui. Jika produk Anda menyimpan lebih banyak nilai dan masing-masing perlu teks sendiri, gunakan [node `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/select.md), yang menerima case string apa pun.

</Question>

<Question title="Bagaimana cara menerjemahkan pesan bergender ke bahasa Prancis, Spanyol, dan bahasa lain?">

Masukkan `t()` di dalam setiap case gender. Bahasa yang tidak mengubah kalimat berdasarkan gender mengulang teks yang sama:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Bisakah saya menggabungkan gender dengan variabel seperti nama user?">

Bisa. Deklarasikan setiap case dengan [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/insertion.md), misalnya `female: insert("{{name}} updated her profile")`. Di komponen Anda, pilih gender dulu, lalu teruskan nilainya: `profileUpdate("female")({ name: "Alice" })`. Anda juga bisa membungkus `t()` di dalam `insert()` untuk menerjemahkan setiap case.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
