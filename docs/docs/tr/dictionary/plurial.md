---
createdAt: 2026-05-04
updatedAt: 2026-12-22
priority: 8
title: "Çoğul içerik: CLDR çoğul kuralları"
description: "Intlayer'da CLDR kategorileriyle (zero, one, two, few, many, other) locale'e uygun çoğul biçimleri tanımlayın, bir sayıdan çözümlensin."
keywords:
  - Çoğul
  - Çoğullaştırma
  - CLDR
  - Uluslararasılaştırma
  - Belgeler
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON örnekleri, `nodeType` yerine geçen `$plural` anahtarını kullanıyor"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Çoğul İçerik / Intlayer'da Çoğul

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Çoğul Nasıl Çalışır?

Intlayer'da çoğul içerik, CLDR çoğul kategorilerini (`zero`, `one`, `two`, `few`, `many`, `other`) ilgili içerikleriyle eşleştiren `plural` işlevi aracılığıyla elde edilir. Doğru kategori, platformun yerleşik [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) API'si kullanılarak aktif yerele ve bir sayı değerine göre otomatik olarak seçilir.

Kendi tanımladığınız sayısal aralıklara göre içerik seçen [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md) işlevinden farklı olarak, `plural` seçimi CLDR kurallarına devreder. Rusça, Lehçe, Arapça veya Galce gibi karmaşık çoğullaştırma kurallarına sahip diller için, elle modülo mantığı yazmak zorunda kalmadan ölçeklenebilir olmasını sağlayan şey budur.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)

## `plural` ve `enu` Ne Zaman Kullanılır

| Kullanım senaryosu                                               | Yardımcı |
| ---------------------------------------------------------------- | -------- |
| Dile duyarlı dilbilgisel çoğul formları (bir elma / iki elma)    | `plural` |
| Özel sayısal aralıklar (`<5`, `>=10`) veya CLDR dışı kategoriler | `enu`    |

Yalnızca İngilizceyi hedefliyorsanız (yalnızca `one` / `other` bulunur), her ikisi de çalışır. `few` / `many` / `two` ayrımlarına sahip diller için `plural` tercih edin.

## Çoğul İçeriği Ayarlama

Intlayer projenizde çoğul içeriği ayarlamak için `plural` yardımcısını kullanan bir içerik modülü oluşturun. `other` kategorisi zorunludur ve bir yerel daha spesifik bir kategori tanımlamadığında yedek olarak kullanılır.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      tr: plural({
        one: "{{count}} açık pozisyon",
        other: "{{count}} açık pozisyon",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "tr": {
          "$plural": {
            "one": "{{count}} açık pozisyon",
            "other": "{{count}} açık pozisyon"
          }
        }
      }
    }
  }
}
```

> `.content.json` ve `.content.yaml` dosyalarında `$plural` anahtarı, TypeScript'teki `plural()` fonksiyonu gibi bir çoğul düğümü bildirir. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

> Desteklenen kategoriler `zero`, `one`, `two`, `few`, `many`, `other`'dır. Sadece hedef dilinizin kullandığı kategorileri beyan etmeniz yeterlidir, Intlayer, belirli bir kategori eşleşmediğinde `other` kategorisine geri döner.
>
> `{{count}}` yer tutucusu, çalışma zamanında ilettiğiniz sayıyla otomatik olarak değiştirilir. Diğer yer tutucuları da dahil edebilirsiniz (aşağıdaki [Özel yer tutucular](#custom-placeholders) bölümüne bakın).

## React Intlayer ile Çoğul İçeriği Kullanma

<Tabs group="framework">
  <Tab label="React" value="react">

React bileşeni içinde çoğul içeriği kullanmak için, `useIntlayer` kancası aracılığıyla içeriği alın ve bir sayıyla çağırın. Aktif yerel ve sayı, eşleşen CLDR kategorisini seçmek için birleştirilir.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Next.js Client Components'te çoğul içeriği kullanmak için, `useIntlayer` hook'u aracılığıyla alın ve bir sayı ile çağırın. İşte bir örnek:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Vue bileşenlerinde çoğul içeriği kullanmak için, `useIntlayer` hook'u aracılığıyla alın ve bir sayma değeri ile çağırın. İşte bir örnek:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Svelte bileşenlerinde çoğul içeriği kullanmak için, `useIntlayer` hook'u aracılığıyla bunu alın ve bir sayaç ile çağırın. Store'a `$` ile erişilir. İşte bir örnek:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Preact bileşenlerinde çoğul içeriği kullanmak için, `useIntlayer` hook'u aracılığıyla alın ve bir count ile çağırın. İşte bir örnek:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* İngilizcede:                                 */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

SolidJS bileşenlerinde çoğul içerik kullanmak için, `useIntlayer` hook'u aracılığıyla bunu alın ve bir sayı ile çağırın. İşte bir örnek:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Angular bileşenlerinde çoğul içerik kullanmak için, bunu `useIntlayer` hook'u aracılığıyla alın ve bir sayı ile çağırın. İşte bir örnek:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

Döndürülen işlevi iki eşdeğer şekilde çağırabilirsiniz:

`vanilla-intlayer` ile çoğul içeriği kullanmak için, `useIntlayer` hook'u aracılığıyla içeriği alın ve bir sayı ile çağırın. İşte bir örnek:

```tsx
totalOpenings(21); // kısa yol: sadece sayı
totalOpenings({ count: 21 }); // açık form
```

  </Tab>
</Tabs>

## Özel yer tutucular

Çoğul dizeler `{{count}}` dışındaki yer tutucuları içerebilir. Bunları `count` ile birlikte nesne formunda iletin:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, {{count}} yeni mesajınız var",
      other: "{{name}}, {{count}} yeni mesajınız var",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, 1 yeni mesajınız var"

summary({ count: 7, name: "Alice" });
// → "Alice, 7 yeni mesajınız var"
```

## Bir Bakışta CLDR Kategorileri

Farklı diller CLDR kategorilerinin farklı alt kümelerini kullanır. Birkaç yaygın durum:

| Dil              | Kullanılan kategoriler                       |
| ---------------- | -------------------------------------------- |
| İngilizce (`en`) | `one`, `other`                               |
| Fransızca (`fr`) | `one`, `many`, `other`                       |
| Rusça (`ru`)     | `one`, `few`, `many`, `other`                |
| Lehçe (`pl`)     | `one`, `few`, `many`, `other`                |
| Arapça (`ar`)    | `zero`, `one`, `two`, `few`, `many`, `other` |
| Japonca / Çince  | sadece `other`                               |

Bunu ezberlemenize gerek yok, çevirilerinizin olduğu kategorileri beyan edin, Intlayer gerektiğinde `other` kategorisine geri dönecektir.

## Sınırlama

Diğer düğümlere kıyasla, `plural` henüz alt düğümlerle iç içe geçemez.

Örnek:

Geçerli:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Geçersiz:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Ek Kaynaklar

Yapılandırma ve kullanım hakkında daha ayrıntılı bilgi için aşağıdaki kaynaklara bakın:

- [Enumeration Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)
- [Insertion Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Intlayer CLI Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)

Bu kaynaklar, Intlayer'ın çeşitli ortamlarda ve çerçevelerde kurulumu ve kullanımı hakkında daha fazla bilgi sunar.
