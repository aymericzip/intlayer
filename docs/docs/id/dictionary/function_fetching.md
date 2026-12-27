---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: muat konten dari fungsi"
description: "Deklarasikan konten Intlayer dari fungsi sinkron atau asinkron, misalnya untuk mengambil terjemahan dari API saat build."
keywords:
  - Pengambilan Fungsi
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
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Pengambilan Fungsi

Field konten dapat berupa fungsi sinkron atau asinkron. Intlayer menjalankannya saat build dan menyimpan hasilnya, yang harus berupa objek JSON atau nilai sederhana seperti string atau angka.

> Peringatan: pengambilan fungsi saat ini tidak tersedia dalam deklarasi konten JSON dan file deklarasi konten jarak jauh.

## Deklarasi Fungsi

Fungsi sinkron:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Ini adalah konten yang dirender oleh sebuah fungsi"
  }
}
```

Fungsi `text` mengembalikan string. Render di React dengan paket interpreter seperti `react-intlayer`.

## Pengambilan Fungsi Asinkron

Fungsi asinkron dapat mengambil data dari sumber eksternal atau mengembalikan data tiruan.

Yang ini mensimulasikan fetch ke server:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Tunggu selama 200ms untuk mensimulasikan pengambilan dari server
  return await setTimeout(200).then(
    () => "Ini adalah konten yang diambil dari server"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Tidak ada cara untuk mengambil konten dari file JSON, gunakan file .ts atau .js sebagai gantinya
```

`fakeFetch` menunggu untuk meniru waktu respons server. Intlayer menjalankannya dan memakai hasilnya sebagai konten `text`.

## Mengambil Konten Jarak Jauh

Anda juga bisa memberikan promise ke field konten. Intlayer menunggunya saat membangun kamus dan menyisipkan nilai hasilnya:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Tidak ada cara untuk mengambil konten dari file JSON, gunakan file .ts atau .js sebagai gantinya
```

> Permintaan dijalankan pada waktu build, sehingga data yang diambil merupakan snapshot yang tertanam di dalam kamus. Bangun ulang kamus Anda untuk memperbaruinya.

## Menggunakan Konten Berbasis Fungsi dalam Komponen React

Di komponen React, panggil `useIntlayer` dari `react-intlayer` dengan ID konten:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Output: Ini adalah konten yang dirender oleh sebuah fungsi */}
      <p>{asyncFunctionContent.text}</p>
      {/* Output: Ini adalah konten yang diambil dari server */}
    </div>
  );
};

export default MyComponent;
```

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bagaimana cara memperbarui terjemahan yang di-fetch dari API?">

Build ulang dictionary, misalnya dengan `npx intlayer build`, atau lakukan redeploy. Fungsi tersebut berjalan saat build dan hasilnya adalah snapshot, sehingga perubahan di API Anda tidak sampai ke aplikasi yang sedang berjalan. Jika editor perlu mempublikasikan perubahan tanpa deploy, gunakan [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/live-sync.md) dengan Intlayer Studio.

</Question>

<Question title="Bisakah content function menerima locale saat ini?">

Tidak. Intlayer memanggilnya tanpa argumen, sekali untuk dictionary tersebut. Kembalikan node `t()` yang berisi semua bahasa, dan komponen pembaca akan memilih yang tepat.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Bisakah saya memakai API key di dalam content function?">

Bisa, baca dari `process.env`. Fungsi berjalan di Node.js pada mesin yang mem-build dictionary, dan hanya nilai kembaliannya yang disimpan, sehingga key tidak sampai ke client bundle kecuali Anda mengembalikannya. Pastikan variabel tersebut juga didefinisikan di environment build CI atau hosting Anda.

</Question>

<Question title="Apa yang terjadi jika request API gagal saat build?">

Jika fungsi melempar error atau promise di-reject, Intlayer mencatat error dan tidak menyertakan dictionary tersebut, termasuk field statisnya. Tangkap error di dalam fungsi dan kembalikan teks fallback jika konten harus selalu ada. Periksa juga status HTTP, karena `fetch` tidak me-reject pada 404 atau 500.

</Question>

</FAQ>
