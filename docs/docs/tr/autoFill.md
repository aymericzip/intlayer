---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: eksik içeriği otomatik çevirin"
description: "Intlayer auto fill ile kaynak locale'den eksik çevirileri oluşturun ve doğru içerik dosyalarına yazın."
keywords:
  - Otomatik Doldurma
  - İçerik Otomasyonu
  - Dinamik İçerik
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill`, içerik kurallarının `fill` alanıyla değiştirildi. Mesaj dosyaları (next-intl, i18next…) da doldurulur"
  - version: 7.0.0
    date: 2025-10-23
    changes: "`autoFill` adını `fill` olarak değiştirme ve davranışı güncelleme"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Küresel yapılandırma eklendi. `{{fileName}}` değişkeni eklendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# İçerik Bildirim Dosyası Çevirilerini Doldur

Geliştirmeyi hızlandırmak için içerik bildirim dosyalarınızı CI'nizde otomatik doldurun.

![Bir başlığı İngilizce, Fransızca ve İspanyolcaya çeviren npx intlayer fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Davranışı Anlamak

`fill` komutunun `--mode` ile seçilen iki modu vardır:

- **Complete** (varsayılan): her locale'in yalnızca eksik içeriğini, geçerli dosyada veya belirttiğiniz dosyada doldurur. Mevcut çeviriler atlanır.
- **Review**: her locale'in **tüm** içeriğini, geçerli dosyada veya belirttiğiniz dosyada doldurur.

`fill` komutu yerel içerik bildirim dosyalarınızı işler; çevirilerini kendisi yöneten Studio'nun uzak içeriğini işlemez.
[İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile okunan mesaj dosyaları (next-intl, i18next, vue-i18n, react-intl, Lingui…) da kendi formatlarında doldurulur.

Bir içerik bildiriminin yanında oluşturulan dosyalar, sözlük metaverisinde `filled` taşır. Intlayer böyle bir dosyayı tekrar çevirmez.

Intlayer otomatik doldurma talimatını şu sırayla okur:

- `.content.{ts|js|json}` dosyanızdan → `fill` talimatı
- `intlayer.config.ts` yapılandırma dosyanızdan → dosyanın içerik kuralının `fill` alanı
- Aksi takdirde varsayılan olarak `true` olarak ayarlanır

Locale başına bir içerik bildirim dosyası için diğer her locale yanına yazılır: `example.en.content.ts`, `example.fr.content.json`, `example.es.content.json`… dosyalarını üretir.

## Varsayılan Davranış

`fill` varsayılan olarak `true`'dur: içerik kuralı çevirileri başka bir yere göndermedikçe `intlayer fill` onları içerik dosyasının kendisine yazar. Bunu değiştirebilirsiniz:

### Genel Yapılandırma Seçenekleri

1. **`fill: true` (default)** - Tüm locales'i otomatik olarak doldur ve mevcut dosyayı düzenle
2. **`fill: false`** - Bu content dosyası için auto-fill'i devre dışı bırak
3. **`fill: "./relative/path/to/file"`** - Bu dosyaya yazar; yol, değiştirilmeyen geçerli dosyaya göre çözümlenir
4. **`fill: "/absolute/path/to/file"`** - Bu dosyaya yazar; yol proje kök dizinine göre çözümlenir (`intlayer.config.ts` içindeki `baseDir`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - İşletim sisteminizin bu mutlak yoluna, proje içinde kalmak şartıyla yazar
6. **`fill: { [key in Locales]?: string }`** - Her locale için belirtilen dosyayı oluştur/güncelle

### v7 Davranış Değişiklikleri

v7'de `autoFill`, `fill` olarak yeniden adlandırıldı ve davranışı değişti:

- **`fill: true`** - Geçerli dosyayı tüm diller için doldurulmuş içerikle yeniden yazar
- **`fill: "path/to/file"`** - Belirtilen dosyayı geçerli dosyayı değiştirmeden doldurur
- **`fill: false`** - Otomatik doldurmayı tamamen devre dışı bırakır

Bir yol kullanıldığında içerik bildirim dosyaları _ana-köle_ ilişkisi kurar: ana (master) dosya gerçeğin kaynağıdır. Onu güncelledikten sonra değişiklikleri türetilmiş (doldurulmuş) dosyalara uygulamak için `intlayer fill` çalıştırın.

### Locale Başına Özelleştirme

Bir nesne kullanarak her locale için davranışı özelleştirebilirsiniz:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Önerilir: t() üzerinde "Property 'pl' is missing" tip hatasını önler
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // İngilizce için mevcut dosyayı doldur ve düzenle
      fr: "./translations/fr.json", // Fransızca için ayrı dosya oluştur
      pl: false, // Lehçe için fill'i devre dışı bırak
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

Yukarıdaki dosya, `fill` talimatını kullanan bir [locale başına içerik bildirim dosyasıdır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md).

- [locale başına içerik bildirim dosyası](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

Çalıştırın:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer, `src/components/example/example.content.json` adresinde türetilmiş bildirim dosyasını otomatik olarak oluşturacak ve ana dosyada zaten bildirilmemiş olan tüm locale'leri dolduracaktır.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Bundan sonra, her iki bildirim dosyası da standart `useIntlayer("example")` hook'u (react) / composable (vue) kullanılarak erişilebilen tek bir sözlükte birleştirilecektir.

## Genel Konfigürasyon

Çevirilerin nereye gideceği, `intlayer.config.ts` içindeki [içerik kurallarının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) `fill` alanıyla ayarlanır. `fill: true` varsayılandır ve `fill: false` fill'i devre dışı bırakır.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Tüm .content dosyaları: çeviriler başka bir dosyaya yazılır
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Bir kütüphanenin mesaj dosyaları: locale başına bir dosya
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Salt okunur kaynak, çeviriler başka bir klasörde
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // İspanyolca hariç
      },
    },
  ],
};

export default config;
```

Çeviriler şu sırayla yazılır: içerik dosyasının `fill` alanı, kuralının `fill` alanı, `{{locale}}`'e bağlıysa kuralın `content` alanı, aksi halde aynı dosya.

## Otomatik Doldurulmuş Dosya Formatı

Önerilen otomatik doldurulmuş beyan dosyalarının formatı, biçimlendirme kısıtlamalarından kaçınmaya yardımcı olan **JSON** formatıdır. Ancak, Intlayer `.ts`, `.js`, `.mjs`, `.cjs` ve diğer formatları da destekler.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // İçeriğiniz
  },
};
```

Bu, şu dosyayı oluşturacaktır:

```
src/components/example/example.filled.content.ts
```

> `.js`, `.ts` ve benzeri dosyaların oluşturulması şu şekilde çalışır:
>
> - Dosya zaten mevcutsa, Intlayer her alanı bulmak ve eksik çevirileri eklemek için AST (Soyut Sözdizimi Ağacı) kullanarak dosyayı ayrıştırır.
> - Dosya mevcut değilse, Intlayer varsayılan içerik beyan dosyası şablonunu kullanarak dosyayı oluşturur.

## Mutlak Yollar

`fill` alanı, proje kök dizinine (`baseDir`) göre çözümlenen mutlak yolları da destekler.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // İçeriğiniz
  },
};
```

Bu, şu dosyayı oluşturacaktır:

```
/messages/example.content.json
```

## Yerel Bazlı İçerik Beyan Dosyalarının Otomatik Oluşturulması

`fill` alanı ayrıca **yerel bazlı** içerik beyan dosyalarının oluşturulmasını da destekler.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // İçeriğiniz
  },
};
```

Bu, iki ayrı dosya oluşturacaktır:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> Bu durumda, nesne tüm yerelleri içermiyorsa, Intlayer kalan yerellerin oluşturulmasını atlar.

## Belirli Yerel Otodoldurmayı Filtreleme

`fill` alanı için bir nesne kullanmak, filtre uygulamanıza ve yalnızca belirli yerel dosyalarını oluşturmanıza olanak tanır.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // İçeriğiniz
  },
};
```

Bu sadece Fransızca çeviri dosyasını oluşturacaktır.

## Yol Değişkenleri

`fill` yolu içinde değişkenler kullanarak oluşturulan dosyaların hedef yollarını dinamik olarak çözebilirsiniz.

**Kullanılabilir değişkenler:**

- `{{locale}}` – Yerel kodu (örneğin `fr`, `es`)
- `{{fileName}}` – Dosya adı (örneğin `index`)
- `{{key}}` – Sözlük anahtarı (örneğin `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // İçeriğiniz
  },
};
```

Bu, aşağıdaki dosyaları oluşturacaktır:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // İçeriğiniz
  },
};
```

Bu, aşağıdaki dosyaları oluşturacaktır:

- `./index.fr.content.json`
- `./index.es.content.json`

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer, next-intl veya i18next JSON dosyalarını AI ile otomatik çevirebilir mi?">

Evet. Dosyaları bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile bildirin, ardından `npx intlayer fill` komutunu çalıştırın. Komut, eksik çevirileri kütüphanenin formatında yazar ve mevcut olanları korur.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill mevcut çevirilerimin üzerine yazar mı?">

Varsayılan olarak hayır. `complete` modu her locale'de yalnızca eksik olanları doldurur ve mevcut çevirileri atlar. AI'ın her locale'deki tüm içeriği yeniden gözden geçirmesini istiyorsanız `--mode review` kullanın. Bir dosyayı tamamen korumak için content declaration'ında veya dosyayı kapsayan content rule'da `fill: false` ayarlayın.

</Question>

<Question title="intlayer fill content dosyalarımdan birini neden atlıyor?">

Üç şeyi kontrol edin. Dosyada veya content rule'unda `fill: false` ayarlanmış olabilir. Önceki bir run'ın ürettiği dosyanın metadata'sında `filled: true` bulunur ve Intlayer bu dosyayı tekrar çevirmez, bu yüzden kaynak dosyayı düzenleyin. Son olarak, komut yalnızca yerel declaration dosyalarını okur: Studio'da yönetilen içeriğin kendi çeviri workflow'u vardır.

</Question>

</FAQ>
