---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer'da koşullu içerik"
description: "Intlayer'ın cond() düğümüyle bir boolean koşula göre farklı içerik gösterin; bir kez tanımlanır, render sırasında çözümlenir."
keywords:
  - Koşullu İçerik
  - Dinamik Oluşturma
  - Dokümantasyon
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
    changes: "JSON örnekleri, `nodeType` yerine geçen `$cond` anahtarını kullanıyor"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Koşullu İçerik / Intlayer'da Koşul

## Koşul Nasıl Çalışır

`cond()` fonksiyonu bir koşulu (genellikle boolean) içerikle eşler. React Intlayer veya Next Intlayer ile çalışma zamanında verdiğiniz değer, eşleşen içeriği seçer.

## Koşullu İçeriği Ayarlama

Koşulları bir içerik dosyasında tanımlayın:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "doğru olduğunda içeriğim",
      false: "yanlış olduğunda içeriğim",
      fallback: "koşul başarısız olduğunda içeriğim", // İsteğe bağlı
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
        "true": "doğru olduğunda içeriğim",
        "false": "yanlış olduğunda içeriğim",
        "fallback": "koşul başarısız olduğunda içeriğim", // İsteğe bağlı
      },
    },
  },
}
```

> `.content.json` ve `.content.yaml` dosyalarında `$cond` anahtarı, TypeScript'teki `cond()` fonksiyonu gibi bir koşul bildirir. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

> `fallback` yoksa, koşul eşleşmediğinde en son tanımlanan anahtar kullanılır.

## React Intlayer ile Koşullu İçeriği Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`'ın (`react-intlayer`) döndürdüğü düğümü bir koşulla çağırın:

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

Client Component içinde `useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun ve store'a `$` ile erişin:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`vanilla-intlayer` ile `useIntlayer` kullanarak okuyun:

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="React'te giriş yapıldı veya yapılmadı gibi koşullu bir mesaj nasıl çevrilir?">

`cond()`'un her dalında `t()` kullanın, ardından boolean'ı bileşeninizden verin:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` geçerli locale'deki eşleşen metni döndürür.

</Question>

<Question title="Intlayer'da `cond()`, `enu()` ve `select()` arasındaki fark nedir?">

Fark, verdiğiniz değerdedir. `cond()` boolean alır, `enu()` sayı alır ve tam değerlerle veya aralıklarla eşleşir, `select()` ise durum veya rol gibi bir string alır. Erkek ve kadın varyantları için `gender()` de vardır. [Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md) ve [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/select.md) sayfalarına bakın.

</Question>

<Question title="`cond()`'a bir nesne veya kullanıcı değişkeni verebilir miyim?">

`cond()` boolean bekler, bu yüzden önce değeri dönüştürün: `myCondition(Boolean(user))` veya `myCondition(items.length > 0)`. Böylece test uygulama kodunuzda, iki metin ise content dosyasında kalır. Yükleniyor, boş ve hazır gibi ikiden fazla durum olduğunda `select()` iç içe koşullardan daha uygundur.

</Question>

</FAQ>

## Ek Kaynaklar

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
