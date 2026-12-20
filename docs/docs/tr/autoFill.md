---
createdAt: 2025-03-13
updatedAt: 2026-12-20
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
  - version: 6.0.0
    date: 2025-09-20
    changes: "Küresel yapılandırma eklendi"
  - version: 6.0.0
    date: 2025-09-17
    changes: "`{{fileName}}` değişkeni eklendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# İçerik Bildirim Dosyası Çevirilerini Doldur

**İçerik bildirim dosyalarını otomatik doldur**, CI'nizde geliştirme iş akışınızı hızlandırmanın bir yoludur.

## Davranışı Anlamak

`fill` komutu iki moda sahiptir:

- **Complete**: Her yerel ayar için tüm eksik içeriği otomatik olarak doldurur ve geçerli dosyayı veya belirtilmişse başka bir dosyayı düzenler. Yani, complete modu, zaten çevrilen varsa mevcut içeriğin çevirisini atlar.
- **Review**: Her yerel ayar için **tüm** içeriği otomatik olarak doldurur ve belirli bir dosya için veya belirtilmişse başka bir dosya için oluşturur.

`fill` komutu tüm yerel ayar içeriği bildirimi dosyalarınızı işleyecektir. Yani, Studio'den uzak içeriğinizi işlemeyecektir. Studio'nin kendi çevirileri yönetimi vardır.
[İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile okunan mesaj dosyaları (next-intl, i18next, vue-i18n, react-intl, Lingui…) da kendi formatlarında doldurulur.

Yeni oluşturulan dosyalar, sözlük metaverisi olarak `filled` talimatını içerir. Bu talimat, Intlayer tarafından dosyanın otomatik olarak doldurulup doldurulmadığını bilmek için kullanılır ve varsa bu dosyayı tekrar çevirilmekten atlar.

Intlayer ayrıca otomatik doldurma için aşağıdaki talimatı dikkate alacaktır:

- `.content.{ts|js|json}` dosyanızdan → `fill` talimatı
- `intlayer.config.ts` yapılandırma dosyanızdan → dosyanın içerik kuralının `fill` alanı
- Aksi takdirde varsayılan olarak `true` olarak ayarlanır

Locale başına bir içerik bildirim dosyası için diğer her locale yanına yazılır: `example.en.content.ts`, `example.fr.content.json`, `example.es.content.json`… dosyalarını üretir.

## Varsayılan Davranış

Varsayılan olarak, `fill` global olarak `true` olarak ayarlanır, bu da Intlayer'ın tüm içerik dosyalarını otomatik olarak dolduracağı ve dosyanın kendisini düzenleyeceği anlamına gelir. Bu davranış çeşitli şekillerde özelleştirilebilir:

### Genel Yapılandırma Seçenekleri

1. **`fill: true` (default)** - Tüm locales'i otomatik olarak doldur ve mevcut dosyayı düzenle
2. **`fill: false`** - Bu content dosyası için auto-fill'i devre dışı bırak
3. **`fill: "./relative/path/to/file"`** - Mevcut dosyayı düzenlemeden belirtilen dosyayı oluştur/güncelle ve mevcut dosyanın konumuna göre çözümlenen göreli yola işaret et
4. **`fill: "/absolute/path/to/file"`** - Mevcut dosyayı düzenlemeden belirtilen dosyayı oluştur/güncelle ve `.intlayer.config.ts` yapılandırma dosyasındaki base directory konumuna (`baseDir` alanı) göre çözümlenen yola işaret et
5. **`fill: "C:\\absolute\path\to\file"`** - Mevcut dosyayı düzenlemeden belirtilen dosyayı oluştur/güncelle ve işletim sisteminize göre çözümlenen mutlak yola işaret et
6. **`fill: { [key in Locales]?: string }`** - Her locale için belirtilen dosyayı oluştur/güncelle

### v7 Davranış Değişiklikleri

v7'de, `fill` komutunun davranışı güncellenmiştir:

- **`fill: true`** - Geçerli dosyayı tüm diller için doldurulmuş içerikle yeniden yazar
- **`fill: "path/to/file"`** - Belirtilen dosyayı geçerli dosyayı değiştirmeden doldurur
- **`fill: false`** - Otomatik doldurmayı tamamen devre dışı bırakır

Başka bir dosyaya yazmak için bir yol seçeneği kullanırken, doldurma mekanizması içerik deklarasyon dosyaları arasında _ana-köle_ ilişkisi aracılığıyla çalışır. Ana (master) dosya gerçeğin kaynağı olarak hizmet eder ve güncellendiğinde, Intlayer bu değişiklikleri otomatik olarak yol tarafından belirtilen türetilmiş (doldurulmuş) deklarasyon dosyalarına uygular.

### Locale Başına Özelleştirme

Bir nesne kullanarak her locale için davranışı özelleştirebilirsiniz:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // İngilizce için mevcut dosyayı doldur ve düzenle, Fransızca için ayrı dosya oluştur, İspanyolca için doldurmayı devre dışı bırak önerilir - t fonksiyonunuzda '{ en: string; xxx }' türünde 'pl' özelliğinin eksik olmasını önlemek için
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
```

Bu, aynı proje içinde farklı locale'ler için farklı doldurma davranışlarına sahip olmanızı sağlar.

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

`fill` talimatını kullanan [locale başına içerik bildirim dosyası](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md).

- [locale başına içerik bildirim dosyası](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

Daha sonra, aşağıdaki komutu çalıştırdığınızda:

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
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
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
  autoFill: "./example.filled.content.ts",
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

`autoFill` alanı mutlak yolları da destekler.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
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

`autoFill` alanı ayrıca **yerel bazlı** içerik beyan dosyalarının oluşturulmasını da destekler.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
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

`autoFill` alanı için bir nesne kullanmak, filtre uygulamanıza ve yalnızca belirli yerel dosyalarını oluşturmanıza olanak tanır.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // İçeriğiniz
  },
};
```

Bu sadece Fransızca çeviri dosyasını oluşturacaktır.

## Yol Değişkenleri

`autoFill` yolu içinde değişkenler kullanarak oluşturulan dosyaların hedef yollarını dinamik olarak çözebilirsiniz.

**Kullanılabilir değişkenler:**

- `{{locale}}` – Yerel kodu (örneğin `fr`, `es`)
- `{{fileName}}` – Dosya adı (örneğin `index`)
- `{{key}}` – Sözlük anahtarı (örneğin `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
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
  autoFill: "./{{fileName}}.content.json",
  content: {
    // İçeriğiniz
  },
};
```

Bu, aşağıdaki dosyaları oluşturacaktır:

- `./index.content.json`
- `./index.content.json`
