---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer'da cinsiyete göre içerik"
description: "Intlayer'ın gender() düğümüyle mesajları okuyucunun cinsiyetine uyarlayın: erkek, kadın ve varsayılan varyantlar tek yerde."
keywords:
  - Cinsiyete Dayalı İçerik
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON örnekleri, `nodeType` yerine geçen `$gender` anahtarını kullanıyor"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Cinsiyete dayalı içerik tanıtıldı"
author: aymericzip
---

# Cinsiyete Dayalı İçerik / Intlayer'da Cinsiyet

## Cinsiyet Nasıl Çalışır

`gender()` fonksiyonu cinsiyet değerlerini (`male`, `female`) içerikle eşler. React Intlayer veya Next Intlayer ile çalışma zamanında verdiğiniz cinsiyet, eşleşen içeriği seçer.

## Cinsiyete Dayalı İçeriği Ayarlama

Cinsiyet varyantlarını bir içerik dosyasında tanımlayın:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "erkek kullanıcılar için içeriğim",
      female: "kadın kullanıcılar için içeriğim",
      fallback: "cinsiyet belirtilmediğinde içeriğim", // İsteğe bağlı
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
        "male": "erkek kullanıcılar için içeriğim",
        "female": "kadın kullanıcılar için içeriğim",
        "fallback": "cinsiyet belirtilmediğinde içeriğim", // İsteğe bağlı
      },
    },
  },
}
```

> `.content.json` ve `.content.yaml` dosyalarında `$gender` anahtarı, TypeScript'teki `gender()` fonksiyonu gibi bir cinsiyet düğümü bildirir. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

> `fallback` yoksa, cinsiyet eksik veya bilinmiyorsa en son tanımlanan anahtar kullanılır.

## React Intlayer ile Cinsiyete Dayalı İçeriği Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`'ın (`react-intlayer`) döndürdüğü düğümü bir cinsiyetle çağırın:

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

Client Component içinde `useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun ve store'a `$` ile erişin:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`useIntlayer` ile okuyun:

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

`vanilla-intlayer` ile `useIntlayer` kullanarak okuyun:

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da ikili olmayan veya bilinmeyen cinsiyet nasıl yönetilir?">

`gender()` node'u `male`, `female` ve `fallback` değerlerini tanır. `fallback` içine cinsiyetten bağımsız bir cümle yazın; cinsiyet eksik veya bilinmiyorsa o kullanılır. Ürününüz daha fazla değer saklıyorsa ve her birinin kendi metni gerekiyorsa, herhangi bir string case'i kabul eden bir [`select()` node'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/select.md) kullanın.

</Question>

<Question title="Cinsiyete göre değişen mesajlar Fransızca, İspanyolca ve diğer dillere nasıl çevrilir?">

Her cinsiyet case'inin içine `t()` koyun. Cümleyi çekimlemeyen diller aynı metni tekrarlar:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Cinsiyet ile kullanıcı adı gibi bir değişkeni birleştirebilir miyim?">

Evet. Her case'i [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md) ile bildirin, örneğin `female: insert("{{name}} updated her profile")`. Bileşeninizde önce cinsiyeti seçin, sonra değerleri verin: `profileUpdate("female")({ name: "Alice" })`. Her case'i çevirmek için `t()`'yi `insert()` içine de sarabilirsiniz.

</Question>

</FAQ>

## Ek Kaynaklar

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
