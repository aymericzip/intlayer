---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Dosya içeriği: harici dosyaları gömün"
description: "Markdown veya metin gibi harici dosyaları file() fonksiyonuyla Intlayer sözlüklerine gömün; kaynak dosyayla senkron kalır."
keywords:
  - Dosya
  - Uluslararasılaştırma
  - Dokümantasyon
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
    changes: "JSON örnekleri, `nodeType` yerine geçen `$file` anahtarını kullanıyor"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Dosya İçeriği / Intlayer'da Dosyaları Gömme

`file()` fonksiyonu harici bir dosyayı sözlüğe gömer. Intlayer kaynak dosyayı bildiği için Intlayer Visual Editor ve Studio ile çalışır.

## Dosya Gömme Nasıl Çalışır

`import`, `require` veya `fs`'ten farklı olarak `file`, dosyayı sözlüğe bağlar. Intlayer dosyayı izler ve düzenlediğinizde içeriği günceller; bu da Visual Editor ve Studio ile daha iyi entegrasyon sağlar.

## Dosya İçeriğini Ayarlama

Bir içerik dosyasında `file()` çağırın:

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

> `.content.json` ve `.content.yaml` dosyalarında `$file` anahtarı, TypeScript'teki `file()` fonksiyonu gibi dosyanın yolunu tutar. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

## React Intlayer ile Dosya İçeriğini Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer` paketindeki `useIntlayer` ile okuyun:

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

Client Component içinde `useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun ve store'a `$` ile erişin:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`vanilla-intlayer` ile `useIntlayer` kullanarak okuyun:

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

## Çok Dilli Markdown Örneği

Her dil için düzenlenebilir bir Markdown dosyası tanımlamak üzere `file`'ı `t()` ve `md()` ile birleştirin:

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

İçerik kullanıcının diline göre gelir. Visual Editor ve Studio bunun bu Markdown dosyalarından geldiğini tanır ve dosyaları düzenlenebilir tutar.

## Farklı yol türleri

`file` üç tür yol kabul eder:

- `file("./path/to/file.txt")` - Geçerli dosyaya göre göreli yol
- `file("path/to/file.txt")` - Proje kök dizinine göre göreli yol
- `file("/users/username/path/to/file.txt")` - Mutlak yol

## Intlayer Dosya İçeriğini Nasıl Yönetir

`file`, dosyayı Node.js `fs` modülüyle okur ve sözlüğe ekler. Visual Editor veya Studio ile Intlayer ikisi arasındaki bağı izler, böylece şunları yapabilir:

- İçeriğin belirli bir dosyadan geldiğini tanımak.
- Bağlantılı dosya düzenlendiğinde sözlük içeriğini otomatik olarak güncellemek.
- Dosya ve sözlük arasında senkronizasyonu sağlamak ve içeriğin bütünlüğünü korumak.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer `file()` fonksiyonu tarayıcıda çalışır mı?">

Evet, çünkü tarayıcı dosyayı hiç okumaz. `file()`, Intlayer dictionary'lerinizi build ederken Node.js'te çalışır: dosyayı UTF-8 metin olarak okur ve bu metni dictionary'de saklar. React, Vue veya Svelte bileşeniniz client'ta `fs` modülü veya bundler loader'ı olmadan bir string alır.

</Question>

<Question title="`file()`'a verilen dosya yoksa ne olur?">

Content declaration, build çıktısında `File not found` hatasıyla yüklenemez ve dictionary'si o dosyadan oluşturulmaz. Yolun nasıl yazıldığını kontrol edin: `./` ve `../` content dosyasından çözülür, bunlar olmayan yol proje kökünden çözülür, mutlak yol ise yalnızca aynı klasör düzenine sahip makinelerde çalışır.

</Question>

<Question title="`file()` ile yüklenen büyük dosyalar bundle boyutumu artırır mı?">

Evet, dosyanın metni dictionary'nin parçası olur; uzun bir makale, dil başına bir kez, satır içine yazmışsınız gibi ağır basar. Uzun belgeler için dictionary'de `importMode: 'dynamic'` ayarlayarak onu talep üzerine ve yalnızca geçerli locale için yükleyin. [Bundle optimizasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) bakın.

</Question>

</FAQ>

## Ek Kaynaklar

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
- [Markdown İçerik Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [Çeviri İçerik Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/translation.md)
