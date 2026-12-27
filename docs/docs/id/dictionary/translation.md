---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Konten terjemahan: fungsi t()"
description: "Deklarasikan terjemahan per locale dengan fungsi t() Intlayer, dengan pemeriksaan tipe yang menandai locale yang hilang saat build."
keywords:
  - Terjemahan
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$t`, yang menggantikan `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Terjemahan

## Mendefinisikan Terjemahan

`t` mendeklarasikan konten dalam beberapa bahasa. TypeScript memberikan error jika ada terjemahan yang hilang.

Contoh:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$t` mendeklarasikan terjemahan, seperti `t()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

## Konfigurasi untuk Lokal

Tetapkan bahasa yang didukung di `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Menggunakan Terjemahan dalam Komponen React

<Tabs group="framework">
  <Tab label="React" value="react">

Di komponen React, dengan `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

Komponen merender terjemahan untuk locale saat ini.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Dengan `next-intlayer`, di React Server Components atau Client Components. Contoh Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Di komponen Vue, dengan `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Hook mengembalikan Svelte store. Di komponen Svelte, dengan `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Di komponen Preact, dengan `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Di komponen SolidJS, dengan `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Di komponen Angular, dengan `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Dengan `vanilla-intlayer`, berlangganan perubahan konten:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa yang terjadi jika terjemahan untuk suatu locale tidak ada di Intlayer?">

TypeScript melaporkan error untuk setiap locale wajib yang tidak ada. Secara default, semua locale di `locales` bersifat wajib, dan Anda bisa mempersempit daftarnya dengan `requiredLocales` atau melonggarkan pemeriksaan dengan `strictMode`. Saat runtime, Intlayer memakai fallback ke default locale, sehingga user tetap melihat konten. Lihat [referensi konfigurasi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/configuration.md).

</Question>

<Question title="Bisakah fungsi `t()` Intlayer menerjemahkan objek dan array, bukan hanya string?">

Bisa. Setiap locale pada node `t()` bisa berisi string, objek, array, atau content node lain seperti `plural()` atau `gender()`. Pertahankan bentuk yang sama di setiap locale agar nilai yang Anda baca di komponen tetap bertipe. Untuk objek yang diterjemahkan sebagian, Intlayer mengisi key yang kurang dari fallback locale.

</Question>

<Question title="Bagaimana cara menangani varian regional seperti `en-GB` atau `fr-CA` di Intlayer?">

Deklarasikan locale regional di `locales`, lalu tambahkan key-nya ke `t()`. Intlayer mencari locale persis dulu (`en-GB`), lalu bahasa dasarnya (`en`), lalu default locale. Dengan konten objek, entri regional cukup mencantumkan key yang berbeda, sisanya berasal dari `en`. Jika varian tersebut locale wajib, TypeScript tetap mengharapkan key-nya.

</Question>

</FAQ>
