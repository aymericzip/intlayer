---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Numaralandırma: miktara göre mesajlar"
description: "Intlayer numaralandırmalarıyla bir sayıya veya aralığa göre farklı içerik gösterin; enu() düğümü ve '<-1' ya da '>5' gibi koşullarla."
keywords:
  - Numaralandırma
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON örnekleri, `nodeType` yerine geçen `$enu` anahtarını kullanıyor"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Numaralandırma / Çoğullaştırma

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Numaralandırma Nasıl Çalışır

`enu` fonksiyonu anahtarları (sayılar, aralıklar veya özel tanımlayıcılar) içeriğe eşler. Intlayer girdiyi ilettiğiniz değere göre seçer.

## Numaralandırmayı Ayarlama

Durumları bir içerik dosyasında tanımlayın; burada araba sayısı için:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Eksi bir arabadan az",
      "-1": "Eksi bir araba",
      "0": "Araba yok",
      "1": "Bir araba",
      ">19": "Çok araba",
      ">5": "Bazı arabalar",
      "fallback": "Fallback değeri", // İsteğe bağlı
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
        "<-1": "Eksi bir arabadan az",
        "-1": "Eksi bir araba",
        "0": "Araba yok",
        "1": "Bir araba",
        ">19": "Çok araba",
        ">5": "Bazı arabalar",
        "fallback": "Fallback değeri" // İsteğe bağlı
      }
    }
  }
}
```

> `.content.json` ve `.content.yaml` dosyalarında `$enu` anahtarı, TypeScript'teki `enu()` fonksiyonu gibi bir numaralandırma bildirir. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

> Bildirim sırası Intlayer numaralandırmalarında önemlidir. İlk geçerli bildirim alınacak olanıdır. Birden fazla koşul uygularsa, beklenmedik davranışlardan kaçınmak için doğru sıralandığından emin olun.

> Eğer hiçbir fallback bildirilmezse, hiçbir anahtar eşleşmezse fonksiyon `undefined` döndürür.

## React Intlayer ile Numaralandırmayı Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

Store'a `$` ile erişilir. `useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

## Sıra sayıları için numaralandırmayı Insert ile birleştirme

Yaygın bir kullanım sıra sayılarını (1st, 2nd, 3rd vb.) göstermektir. Dinamik sıra içeriği oluşturmak için `enu` ile `insert` birlikte kullanılabilir:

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

### Sıra numaralandırmasını kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

Son eki almak için numaralandırmayı son rakamla çağırın, ardından tam sayıyı ekleme değeri olarak iletin:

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da `enu()` ile `plural()` arasındaki fark nedir?">

`enu()` içeriği `0` veya `>5` gibi sizin yazdığınız sayı ve aralıklardan seçer ve her locale'de aynı kuralları uygular. `plural()` ise aktif locale'den bir CLDR kategorisi (`one`, `few`, `many`, ...) seçer. Dil bilgisi biçimleri için `plural()`, iş eşikleri için `enu()` kullanın. [Plural içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md) sayfasına bakın.

</Question>

<Question title="Intlayer enumeration'ım neden yanlış kaydı döndürüyor?">

Kayıtlar nesne key sırasına göre test edilir ve ilk eşleşen kazanır. `>19`'u `>5`'ten önce koymak gibi, dar aralıkları geniş olanlardan önce yazın. JavaScript ayrıca `"0"` veya `"2"` gibi negatif olmayan tamsayı key'leri, hangi sırayla yazmış olursanız olun, diğer tüm key'lerin önüne taşır. Yani `{ "<4": ..., "2": ... }` içinde 2 değeri `"2"` ile eşleşir.

</Question>

<Question title="Enumeration mesajının içinde sayı nasıl gösterilir?">

Case'lerde `insert()` ile sarılmış bir `{{count}}` placeholder'ı yazın ve node'u bir nesneyle çağırın:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

`count` değeri hem case'i seçer hem de placeholder'ı doldurur.

</Question>

<Question title="Bir enumeration birkaç dile nasıl çevrilir?">

Her dil için bir `enu()`'yu `t()` içine sarın, böylece her locale kendi aralıklarını ve ifadelerini tanımlayabilir:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Bileşeniniz `numberOfCar(count)` çağırmaya devam eder, Intlayer de geçerli locale'in metnini döndürür.

</Question>

</FAQ>

## Ek Kaynaklar

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
