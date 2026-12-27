---
createdAt: 2026-05-04
updatedAt: 2026-12-26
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

`plural` fonksiyonu CLDR kategorilerini (`zero`, `one`, `two`, `few`, `many`, `other`) içeriğe eşler. Intlayer kategoriyi etkin yerel ayara ve sayıya göre [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) ile seçer.

Kendi tanımladığınız sayısal aralıklara göre içerik seçen [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md) işlevinden farklı olarak, `plural` seçimi CLDR kurallarına devreder. Rusça, Lehçe, Arapça veya Galce gibi karmaşık çoğullaştırma kurallarına sahip diller için, elle modülo mantığı yazmak zorunda kalmadan ölçeklenebilir olmasını sağlayan şey budur.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)

## `plural` ve `enu` Ne Zaman Kullanılır

| Kullanım senaryosu                                               | Yardımcı |
| ---------------------------------------------------------------- | -------- |
| Dile duyarlı dilbilgisel çoğul formları (bir elma / iki elma)    | `plural` |
| Özel sayısal aralıklar (`<5`, `>=10`) veya CLDR dışı kategoriler | `enu`    |

Yalnızca İngilizceyi hedefliyorsanız (yalnızca `one` / `other` bulunur), her ikisi de çalışır. `few` / `many` / `two` ayrımlarına sahip diller için `plural` tercih edin.

## Çoğul İçeriği Ayarlama

Kategorileri `plural` ile tanımlayın. `other` zorunludur: atladığınız her kategori için yedek olarak kullanılır.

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

Store'a `$` ile erişilir. `useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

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

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer` tarafından döndürülen düğümü bir sayıyla çağırın:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Döndürülen işlevi iki eşdeğer şekilde çağırabilirsiniz:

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

`plural` henüz başka düğümleri saramaz: `t()` ifadesini `plural()` içine değil, dışına koyun.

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="`plural()` ile sayı sıfır olduğunda 'Öğe yok' mesajı nasıl gösterilir?">

Tam sayı key'i `'=0'` ekleyin. Intlayer tam sayıları CLDR kategorisinden önce kontrol eder, yani her dilde çalışır:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

`zero` kategorisi farklıdır: yalnızca Arapça gibi CLDR kurallarında tanımlı olan dillerde uygulanır. İngilizcede 0, `other`'a düşer.

</Question>

<Question title="Intlayer'ın `plural()`'ı 1st, 2nd, 3rd gibi sıra sayılarını destekler mi?">

Hayır. `plural()`, "kaç tane" sorusunu yanıtlayan asıl sayı kurallarını kullanır. Sıra sayıları için kategoriyi JavaScript'in `new Intl.PluralRules(locale, { type: "ordinal" })` ifadesinden alın ve `one`, `two`, `few`, `other` case'leri olan bir [`select()` node'una](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/select.md) verin. İngilizcede bu 11th, 12th ve 13th'ü de doğru verir.

</Question>

<Question title="Her dil için her CLDR plural kategorisini bildirmem gerekir mi?">

Hayır. `plural()` tipi yalnızca `other`'ı zorunlu tutar. Her locale'in dil bilgisinin kullandığı kategorileri ekleyin, örneğin İngilizcede `one` ve `other`, Lehçede `one`, `few`, `many` ve `other`. Eksik kategori `other`'a geri döner; bu yüzden birden fazla biçimi olan dilleri kontrol edin: fallback metni orada dil bilgisi açısından yanlış olabilir.

</Question>

</FAQ>

## Ek Kaynaklar

- [Enumeration Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)
- [Insertion Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Intlayer CLI Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
