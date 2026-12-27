---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Locale başına içerik bildirim dosyaları"
description: Intlayer'da yerel ayar başına içerik bildiriminin nasıl yapılacağını keşfedin. Farklı formatları ve kullanım durumlarını anlamak için dokümantasyonu takip edin.
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Yerel Ayar Başına
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Intlayer'da `Yerel Ayar Başına` İçerik Bildirimi

Intlayer çok dilli içeriği bildirmek için iki yol destekler:

- Tüm çevirilerle tek dosya
- Yerel ayar başına bir dosya (yerel ayar başına format)

Bunun sağladıkları:

- Diğer i18n araçlarından kolay geçiş
- Otomatik çeviri iş akışları desteği
- Çevirilerin ayrı, yerel ayara özgü dosyalara net organizasyonu

## Tüm Çevirilerle Tek Dosya

Bu formatı şu durumlarda kullanın:

- Kodda hızlı yineleme.
- Studio ile sorunsuz entegrasyon.

Her dil için bir dosya yazmak üzere `locale` alanını ayarlayın:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.tr.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "tr", // Önemli
  "content": {
    "multilingualContent": "Bileşenimin Başlığı",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Önemli: `locale` alanı, dosyanın hangi dili temsil ettiğini Intlayer'a bildirir.

> Not: her iki formatta da dosya adı `*.content.{ts,tsx,js,jsx,mjs,cjs,json}` ile eşleşmelidir. `.[locale]` eki yalnızca isteğe bağlı bir adlandırma kuralıdır.

### Yerel Ayar Başına Dosyalar İçin Global Yapılandırma

Dile özel dosyaların varsayılan yerel ayarını `intlayer.config.ts` içinde belirleyin:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Böylece bu dosyalar, `extract` komutu ve derleyicinin ürettiği `.content` dosyaları dahil, varsayılan olarak İngilizce olur. (Bakınız [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

## Yerel Ayar Başına Format

Şunlar için idealdir:

- Çevirileri bağımsız olarak sürümlemek veya geçersiz kılmak istediğinizde.
- Makine veya insan çeviri iş akışlarını entegre ettiğinizde.

Çoğu durumda önerilir: tüm çeviriler tek yerde durur.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Önemli
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Önemli
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Önemli
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Intlayer görsel editörüyle veya çevirileri kodda yönetirken en uygunudur.

## Formatları Karıştırma

Aynı içerik anahtarı için iki formatı birleştirebilirsiniz. Örneğin:

- Temel içeriğinizi index.content.ts gibi bir dosyada statik olarak bildirin.
- Belirli çevirileri index.fr.content.ts veya index.content.json gibi ayrı dosyalarda ekleyin veya geçersiz kılın.

Şu durumlarda kullanışlıdır:

- İlk içerik yapısını kodda tanımlamak istediğinizde.
- Daha sonra CMS veya otomatik araçları kullanarak çevirileri zenginleştirmeyi veya tamamlamayı planladığınızda.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Örnek

Aynı anahtarı paylaşan tek dilli bir dosya ve çok dilli bir dosya:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Title of my component",
    projectName: "My project",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer çok dilli ve yerel ayar başına dosyaları otomatik olarak birleştirir.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Varsayılan yerel ayar ENGLISH, bu yüzden ENGLISH içeriği döndürecek

console.log(JSON.stringify(intlayer, null, 2));
// Sonuç:
// {
//  "multilingualContent": "Title of my component",
//  "projectName": "My project"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Sonuç:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "My project"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Sonuç:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "My project"
// }
```

### Otomatik Çeviri Oluşturma

Eksik çevirileri seçtiğiniz servisle doldurmak için [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) kullanın.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da bir dil dosyasında çeviri eksikse ne olur?">

Eksik alan `defaultLocale`'inizden okunur. `fr-CA` gibi bölgesel bir locale için Intlayer önce `fr`'yi dener. Fallback yerine eksik değerleri üretmek için `npx intlayer fill` çalıştırın. [fill komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) bakın.

</Question>

<Question title="İki content dosyası aynı key ve alanı bildirirse hangi dosya kazanır?">

Intlayer aynı key'i paylaşan tüm dictionary'leri birleştirir, yani farklı alanlar bir araya gelir. Aynı alan için `priority`'si yüksek dictionary kazanır ve elle yazılan dictionary'ler otomatik doldurulanları geçersiz kılar. Varsayılan olarak yerel dosyalar remote içeriği de geçersiz kılar. [Dictionary birleştirme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) sayfasına bakın.

</Question>

</FAQ>
