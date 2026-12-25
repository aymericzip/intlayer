---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "Penyisipan: variabel dalam konten terjemahan"
description: "Sisipkan nilai dinamis ke teks terjemahan dengan node insert() Intlayer dan {{placeholder}}, bertipe dari deklarasi konten Anda."
keywords:
  - Penyisipan
  - Konten Dinamis
  - Placeholder
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Contoh JSON menggunakan kunci `$insert`, yang menggantikan `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Dekorasi otomatis konten penyisipan"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Konten Penyisipan / Penyisipan di Intlayer

## Cara Kerja Penyisipan

Fungsi `insert` menandai placeholder dalam string, seperti `{{name}}` atau `{{age}}`, yang diisi aplikasi Anda saat runtime.

Dengan React Intlayer atau Next Intlayer, berikan objek berisi nilai untuk tiap placeholder. Intlayer merender string dengan nilai tersebut.

## Menyiapkan Konten Penyisipan

Deklarasikan insertion dalam modul konten.

<Tabs>
  <Tab label="Pembungkusan Manual" value="manual-wrapping">
    Deklarasikan insertion dengan fungsi `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "Halo, nama saya {{name}} dan saya berumur {{age}} tahun!"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Halo, nama saya {{name}} dan saya berumur {{age}} tahun!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Deteksi Otomatis" value="automatic-detection">
    Intlayer otomatis mengubah string yang berisi penanda insertion seperti `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Halo, nama saya {{name}} dan saya berumur {{age}} tahun!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Halo, nama saya {{name}} dan saya berumur {{age}} tahun!",
      },
    }
    ```

  </Tab>
</Tabs>

> Di file `.content.json` dan `.content.yaml`, kunci `$insert` mendeklarasikan insertion, seperti `insert()` di TypeScript. Nilainya berupa string atau node yang menghasilkan string, seperti `{ "$insert": { "$t": { … } } }`. Lihat [Node konten di JSON dan YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/content_file.md#node-konten-di-json-dan-yaml).

## Menggunakan Konten Insertion dengan React Intlayer

Di komponen React, baca key dengan `useIntlayer` dari `react-intlayer`, lalu panggil insertion dengan objek yang memetakan tiap placeholder ke nilainya.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: "Halo, nama saya John dan saya berumur 30 tahun!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Anda dapat menggunakan kembali insertion yang sama dengan nilai yang berbeda */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Sumber Daya Tambahan

Dokumentasi terkait:

- [Dokumentasi Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/cli/index.md)
- [Dokumentasi React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_create_react_app.md)
- [Dokumentasi Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/intlayer_with_nextjs_15.md)
