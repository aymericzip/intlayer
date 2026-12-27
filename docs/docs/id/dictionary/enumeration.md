---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Enumerasi: pesan berdasarkan jumlah"
description: "Gunakan enumerasi Intlayer untuk menampilkan konten berbeda berdasarkan angka atau rentang, dengan node enu() dan kondisi seperti '<-1' atau '>5'."
keywords:
  - Enumerasi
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$enu`, yang menggantikan `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Enumerasi / Plurialisasi

<iframe title="Semua tentang i18n: Panduan lengkap internasionalisasi web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cara Enumerasi Bekerja

Fungsi `enu` memetakan kunci (angka, rentang, atau pengenal kustom) ke konten. Intlayer memilih entri berdasarkan nilai yang Anda berikan.

## Menyiapkan Enumerasi

Deklarasikan kasus-kasusnya dalam file konten, di sini untuk jumlah mobil:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Kurang dari minus satu mobil",
      "-1": "Minus satu mobil",
      "0": "Tidak ada mobil",
      "1": "Satu mobil",
      ">19": "Banyak mobil",
      ">5": "Beberapa mobil",
      "fallback": "Nilai cadangan", // Opsional
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Kurang dari minus satu mobil",
        "-1": "Minus satu mobil",
        "0": "Tidak ada mobil",
        "1": "Satu mobil",
        ">19": "Banyak mobil",
        ">5": "Beberapa mobil",
        "fallback": "Nilai cadangan" // Opsional
      }
    }
  }
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$enu` mendeklarasikan enumerasi, seperti `enu()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

> Urutan deklarasi penting dalam enumerasi Intlayer. Deklarasi valid pertama adalah yang akan dipilih. Jika beberapa kondisi berlaku, pastikan mereka diurutkan dengan benar untuk menghindari perilaku yang tidak diinginkan.

> Jika tidak ada fallback yang dideklarasikan, fungsi akan mengembalikan `undefined` jika tidak ada kunci yang cocok.

## Menggunakan Enumerasi dengan React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Store diakses dengan `$`. Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Panggil node yang dikembalikan `useIntlayer` dengan sebuah angka:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Menggabungkan Enumerasi dengan Insert untuk Bilangan Urutan

Kasus umum adalah menampilkan bilangan urutan (1st, 2nd, 3rd, dst.). Gabungkan `enu` dengan `insert` untuk membuat konten urutan yang dinamis:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### Menggunakan Enumerasi Urutan

<Tabs group="framework">
  <Tab label="React" value="react">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Panggil enumerasi dengan digit terakhir untuk mendapatkan akhiran, lalu teruskan jumlah lengkap sebagai nilai sisipan:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apa perbedaan antara `enu()` dan `plural()` di Intlayer?">

`enu()` memilih konten dari angka dan rentang yang Anda tulis sendiri, seperti `0` atau `>5`, dan menerapkan aturan yang sama di setiap locale. `plural()` memilih kategori CLDR (`one`, `few`, `many`, ...) dari locale aktif. Gunakan `plural()` untuk bentuk gramatikal dan `enu()` untuk ambang bisnis. Lihat [konten plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/plurial.md).

</Question>

<Question title="Mengapa enumeration Intlayer saya mengembalikan entri yang salah?">

Entri diuji sesuai urutan key objek, dan kecocokan pertama yang menang. Letakkan rentang sempit sebelum yang lebar, misalnya `>19` sebelum `>5`. JavaScript juga memindahkan key bilangan bulat non-negatif seperti `"0"` atau `"2"` ke depan semua key lain, apa pun urutan penulisannya. Jadi dalam `{ "<4": ..., "2": ... }`, nilai 2 cocok dengan `"2"`.

</Question>

<Question title="Bagaimana cara menampilkan angka di dalam pesan enumeration?">

Tulis placeholder `{{count}}` di setiap case, dibungkus dengan `insert()`, dan panggil node dengan objek:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Nilai `count` memilih case sekaligus mengisi placeholder.

</Question>

<Question title="Bagaimana cara menerjemahkan enumeration ke beberapa bahasa?">

Bungkus satu `enu()` per bahasa di dalam `t()`, sehingga setiap locale bisa menentukan rentang dan kata-katanya sendiri:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Komponen Anda tetap memanggil `numberOfCar(count)`, dan Intlayer mengembalikan teks untuk locale saat ini.

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
