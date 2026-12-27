---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Çeviri içeriği: t() fonksiyonu"
description: "Intlayer'ın t() fonksiyonuyla locale başına çevirileri tanımlayın; tip denetimi derleme sırasında eksik locale'leri bildirir."
keywords:
  - Çeviri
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON örnekleri, `nodeType` yerine geçen `$t` anahtarını kullanıyor"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Çeviri

## Çevirileri Tanımlama

`t`, içeriği birden fazla dilde bildirir. Bir çeviri eksikse TypeScript hata verir.

Örnek:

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

> `.content.json` ve `.content.yaml` dosyalarında `$t` anahtarı, TypeScript'teki `t()` fonksiyonu gibi bir çeviri bildirir. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

## Yerel Ayarlar için Yapılandırma

Desteklenen dilleri `intlayer.config.ts` içinde tanımlayın:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## React Bileşenlerinde Çevirileri Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

React bileşenlerinde, `react-intlayer` ile:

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

Bileşen, geçerli yerel ayarın çevirisini gösterir.

  </Tab>
  <Tab label="Next.js" value="nextjs">

`next-intlayer` ile, React Server Components veya Client Components içinde. Client Component örneği:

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

Vue bileşenlerinde, `vue-intlayer` ile:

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

Hook bir Svelte store döndürür. Svelte bileşenlerinde, `svelte-intlayer` ile:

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

Preact bileşenlerinde, `preact-intlayer` ile:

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

SolidJS bileşenlerinde, `solid-intlayer` ile:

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

Angular bileşenlerinde, `angular-intlayer` ile:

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

`vanilla-intlayer` ile içerik değişikliklerine abone olun:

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da bir locale için çeviri eksikse ne olur?">

TypeScript, eksik her zorunlu locale için hata bildirir. Varsayılan olarak `locales` içindeki her locale zorunludur; listeyi `requiredLocales` ile daraltabilir veya kontrolü `strictMode` ile gevşetebilirsiniz. Runtime'da Intlayer varsayılan locale'e geri döner, böylece kullanıcı yine içerik görür. [Yapılandırma referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

</Question>

<Question title="Intlayer'ın `t()` fonksiyonu yalnızca string değil, nesne ve dizi de çevirebilir mi?">

Evet. Bir `t()` node'unun her locale'i bir string, nesne, dizi veya `plural()`, `gender()` gibi başka bir content node tutabilir. Bileşeninizde okuduğunuz değer tipli kalsın diye her locale'de aynı yapıyı koruyun. Kısmen çevrilmiş nesnelerde Intlayer eksik key'leri fallback locale'den doldurur.

</Question>

<Question title="Intlayer'da `en-GB` veya `fr-CA` gibi bölgesel varyantlar nasıl yönetilir?">

Bölgesel locale'i `locales` içinde bildirin, sonra key'ini `t()`'ye ekleyin. Intlayer önce tam locale'i (`en-GB`), sonra temel dili (`en`), sonra varsayılan locale'i arar. Nesne içeriğinde bölgesel kayıt yalnızca farklı olan key'leri listeleyebilir, diğerleri `en`'den gelir. Varyant zorunlu bir locale ise TypeScript yine key'ini bekler.

</Question>

</FAQ>
