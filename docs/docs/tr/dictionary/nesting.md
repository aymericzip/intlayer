---
createdAt: 2025-09-07
updatedAt: 2026-12-25
priority: 8
title: "İç içe yerleştirme: sözlükler arası içerik paylaşımı"
description: "Intlayer'ın nest() düğümüyle bir sözlükten diğerine başvurun; çevirileri çoğaltmadan ortak içeriği yeniden kullanın."
keywords:
  - İç İçe Yerleştirme
  - İçerik Yeniden Kullanılabilirliği
  - Dokümantasyon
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
    changes: "JSON örnekleri, `nodeType` yerine geçen `$nest` anahtarını kullanıyor"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# İç İçe Yerleştirme / Alt İçerik Referansı

## İç İçe Yerleştirme Nasıl Çalışır

`nest()` fonksiyonu başka bir sözlüğün içeriğine anahtarıyla başvurur, böylece içeriği çoğaltmazsınız.

## İç İçe Geçirmeyi Kurma

Yeniden kullanılacak içeriği tanımlayın, ardından `nest()` ile başka bir içerik dosyasına aktarın.

### Temel Sözlük

Yeniden kullanılacak sözlük:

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

### Nest ile Referanslama

Başka bir içerik dosyasından tamamına veya tek bir değere başvurun:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Tüm sözlüğe referans verir:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Belirli bir iç içe değere referans verir:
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

> `.content.json` ve `.content.yaml` dosyalarında `$nest` referans verilen sözlüğün anahtarını, isteğe bağlı `$path` niteliği ise değerin yolunu tutar. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

İkinci argüman, başvurulan içerikteki bir değere giden isteğe bağlı yoldur. Verilmezse sözlüğün tüm içeriğini alırsınız.

## İç İçe Yerleştirmeyi Ayarlama

<Tabs group="framework">
  <Tab label="React" value="react">

`react-intlayer` paketindeki `useIntlayer` ile okuyun:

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

Client Component içinde `useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun ve store'a `$` ile erişin:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`vanilla-intlayer` ile `useIntlayer` kullanarak okuyun:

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

## Ek Kaynaklar

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
