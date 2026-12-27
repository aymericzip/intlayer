---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Konten file: sematkan file eksternal"
description: "Sematkan file eksternal seperti markdown atau teks ke kamus Intlayer dengan fungsi file(), tetap sinkron dengan file sumber."
keywords:
  - File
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$file`, yang menggantikan `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Konten File / Menyematkan File di Intlayer

Fungsi `file()` menyematkan file eksternal ke dalam dictionary. Intlayer mengetahui file sumbernya, sehingga bekerja dengan Intlayer Visual Editor dan Studio.

## Mengapa menggunakan `file` daripada `import`, `require`, atau `fs`?

Berbeda dengan `import`, `require`, atau `fs`, `file` menautkan file ke dictionary. Intlayer melacaknya dan memperbarui konten saat Anda mengedit file, sehingga terintegrasi lebih baik dengan Visual Editor dan Studio.

## Menyiapkan Konten File

Panggil `file()` di file konten:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> Di file `.content.json` dan `.content.yaml`, kunci `$file` berisi path file, seperti `file()` di TypeScript. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

## Menggunakan Konten File di React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Baca dengan `useIntlayer` dari `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Di Client Component, baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Baca dengan `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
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
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Baca dengan `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Baca dengan `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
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
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Contoh Markdown Multibahasa

Gabungkan `file` dengan `t()` dan `md()` untuk mendeklarasikan satu file Markdown yang bisa diedit per bahasa:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Konten mengikuti bahasa pengguna. Visual Editor dan Studio mengenali bahwa konten berasal dari file Markdown ini dan menjaganya tetap bisa diedit.

## Jenis-jenis path yang berbeda

`file` menerima tiga jenis path:

- `file("./path/to/file.txt")` - Path relatif terhadap file saat ini
- `file("path/to/file.txt")` - Path relatif terhadap direktori root proyek
- `file("/users/username/path/to/file.txt")` - Path absolut

## Cara Intlayer Menangani Konten File

`file` membaca file dengan modul `fs` Node.js dan memasukkannya ke dictionary. Dengan Visual Editor atau Studio, Intlayer melacak hubungan keduanya, sehingga dapat:

- Mengenali bahwa konten berasal dari file tertentu.
- Secara otomatis memperbarui konten dictionary ketika file yang terhubung diedit.
- Memastikan sinkronisasi antara file dan kamus, menjaga integritas konten.

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Apakah fungsi `file()` Intlayer berfungsi di browser?">

Ya, karena browser tidak pernah membaca file tersebut. `file()` berjalan di Node.js saat Intlayer mem-build dictionary: ia membaca file sebagai teks UTF-8 dan menyimpan teks itu di dictionary. Komponen React, Vue, atau Svelte Anda menerima string, tanpa module `fs` atau loader bundler di client.

</Question>

<Question title="Apa yang terjadi jika file yang diteruskan ke `file()` tidak ada?">

Content declaration gagal dimuat dengan error `File not found` di output build, dan dictionary-nya tidak dibangun dari file tersebut. Periksa cara penulisan path: `./` dan `../` di-resolve dari content file, path tanpa keduanya di-resolve dari root proyek, dan path absolut hanya berfungsi di mesin dengan susunan folder yang sama.

</Question>

<Question title="Apakah file besar yang dimuat dengan `file()` memperbesar ukuran bundle?">

Ya, teks file menjadi bagian dari dictionary, sehingga artikel panjang beratnya sama seperti jika Anda menulisnya inline, sekali per bahasa. Untuk dokumen panjang, atur `importMode: 'dynamic'` pada dictionary agar dimuat sesuai permintaan dan hanya untuk locale saat ini. Lihat [optimasi bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/bundle_optimization.md).

</Question>

</FAQ>

## Sumber Daya Tambahan

- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
- [Dokumentasi Konten Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md)
- [Dokumentasi Konten Terjemahan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/translation.md)
