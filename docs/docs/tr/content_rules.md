---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "İçerik kuralları: Intlayer çevirilerinizi nerede okur ve yazar"
description: "İçeriğin nerede olduğunu içerik kurallarıyla yapılandırın: .content dosyaları, next-intl, i18next, vue-i18n, react-intl veya Lingui mesaj dosyaları, çıkarma hedefleri ve AI fill hedefleri."
keywords:
  - İçerik kuralları
  - Yapılandırma
  - Mesaj dosyaları
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Bir kuralın `content` alanı `.content` uzantısını, örneğin `.i18n.ts` olarak değiştirebilir. Kurallara `system.excludedPath` yerine geçen `exclude` eklendi; nelerin dışarıda kalacağına en kesin kural karar verir. `code`, proje dışındaki veya bir paketteki kodu belirtir ve `system.codeDir` yerine geçer. `content.contentDir`, `compiler.output`, `dictionary.fill` ve sync eklentilerinin yerini alan içerik kuralları eklendi"
author: aymericzip
---

# İçerik kuralları

`intlayer.config.ts` içindeki `content` alanı Intlayer'a içeriğinizin nerede olduğunu söyler. v9'daki `content.contentDir`, `compiler.output`, `dictionary.fill` ve `syncJSON` / `syncPO` eklentilerinin yerini alır.

Her kural en fazla üç soruyu yanıtlar:

- **`code`**: [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) veya `intlayer extract` string'leri çıkardığında hangi bileşenlere uygulanır?
- **`content`**: bu bileşenlerin içeriği nerede veya hangi dosyalar okunmalı?
- **`fill`**: AI çevirileri nereye gider?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="i18n JSON dosyalarınız, yapay zeka ile denetlenip dolduruldu" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## İçindekiler

<TOC/>

## Hiç kurala ihtiyacınız olmayabilir

`content` olmadan Intlayer projedeki tüm `.content.*` dosyalarını (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) okur ve compiler her bileşenin yanına `./{{fileName}}.content.ts` yazar (TypeScript olmayan bir projede `.content.js`).

`.content.*` dosyaları, kurallardan biri [uzantılarını değiştirmediği](#uzantıyı-degistirme) veya [arandıkları yeri sınırlamadığı](#tarifler) sürece hangi kuralları eklerseniz ekleyin okunur. `node_modules`, build çıktıları (`dist`, `build`, `.next`…) ve test dosyaları varsayılan olarak hariç tutulur.

## Bir design system ekleme

Projenin dışında bulunan bir design system'in bileşenlerini kullanmak için kodunu belirten bir kural ekleyin. Projenin geri kalanı için varsayılan davranış korunur.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Design system bileşenlerinin yanındaki `.content` dosyaları da okunur ve compiler bunların içeriğini yanlarına çıkarır. Kurulu bir paket de aynı şekilde çalışır: `{ code: "@my-org/design-system/dist/**" }`. `dist` veya `node_modules` içine derlenmiş `.content` dosyaları okunmaz, böylece hiçbir sözlük iki kez tanımlanmaz.

## Uzantıyı değiştirme

Tüm projeyi kapsayan bir kuralla content dosyalarınızı `.content.ts` yerine `.i18n.ts` olarak adlandırın:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Kural varsayılan davranışın yerini alır: tüm `.i18n.*` dosyaları okunur (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), compiler `.i18n.ts` dosyaları yazar ve `.content.*` dosyaları artık okunmaz. Kuralı eklediğinizde mevcut dosyaları yeniden adlandırın.

`src/shop/**` gibi daha dar bir `code` ile, o klasördeki `.i18n.*` dosyaları projenin `.content.*` dosyalarına ek olarak okunur.

Yolu `.json` veya `.po` ile biten bir kural, uzantıdan önce ne gelirse gelsin mesaj dosyalarını tanımlar; content dosyası olarak kalan `.content.json` bunun dışındadır: `./{{key}}.i18n.json` yalnızca mesaj içerir. Formatı açık bırakmak için `./{{fileName}}.i18n.{{format}}` yazın.

## Dosyaları hariç tutma

`exclude`, bir kuralın kodu ve içeriği için dışarıda bıraktığı yolları listeler. Verilmezse varsayılan liste geçerlidir.

```ts fileName="intlayer.config.ts"
content: [
  // Projenin geri kalanı
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system varsayılan listeyi korur
  { code: "../../packages/design-system/src/**" },
],
```

- `exclude` ayarlamak, o kural için varsayılan listenin yerini alır.
- `code` içermeyen kurallar, projenin geri kalanının dışarıda bıraktıklarını belirler.
- Bir `.gitignore` gibi, bir ad (`generated`) herhangi bir derinlikte, bir yol (`src/legacy/**`) proje kökünden itibaren geçerlidir.
- Bir `code` veya `content` glob'unun başladığı klasör, hariç tutulan bir klasörün içinde olsa bile okunur (`node_modules/@my-org/ui`). Hariç tutmalar onun altında geçerlidir.
- Birden fazla kural bir dosyayla eşleşirse en kesin olanı uygulanır ve onun `exclude` alanı karar verir. Daha geniş bir kural veya projenin geri kalanı, dışarıda bıraktığı bir dosyayı asla geri almaz.
- Bir klasörü ayrı ele almak için ona kendi kuralını verin: `{ code: "src/**", exclude: ["src/admin"] }` varken `{ code: "src/admin/public/**" }` eklemek bu klasörü geri getirir.
- `code` `!` kalıplarını kabul etmez: bu yolları `exclude` içinde listeleyin.

## Kabul edilen biçimler

| Yazdığınız                | Intlayer'ın okuduğu             |
| ------------------------- | ------------------------------- |
| hiçbir şey                | varsayılan davranış             |
| `{ format: 'next-intl' }` | tek bir kural                   |
| `[{ … }, { … }]`          | birden fazla kural              |
| `[]`                      | yalnızca `.content.*` dosyaları |

Bir projenin `content` alanı, [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) içindekinin yerini alır. Genişletmek için preset'i import edin ve dizisini spread edin.

## Kural alanları

| Alan        | Açıklama                                                                                                                   | Varsayılan                         |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `code`      | Çıkarılan içeriği bu kurala uyan bileşenlerin glob'u (veya glob listesi). Proje dışında veya bir paketin içinde olabilir.  | yok: kural yalnızca okunur         |
| `content`   | İçeriğin yolu veya glob'u.                                                                                                 | `format` kuralı                    |
| `fill`      | AI çevirilerinin gittiği yer. `false`, kural veya tek bir locale için fill'i devre dışı bırakır.                           | `content` veya aynı dosya          |
| `key`       | Sözlük anahtarı, örneğin `` ({ key }) => `shop-${key}` `` veya `'common'`.                                                 | bileşen adına göre                 |
| `format`    | Dosyaların yazıldığı kütüphane: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.       | `intlayer`                         |
| `locale`    | Yolu `{{locale}}` içermeyen bir dosyanın locale'i.                                                                         | `defaultLocale`                    |
| `readOnly`  | Bu dosyaları asla yeniden yazma. Bu durumda çevirilerin bir `fill` yoluna ihtiyacı vardır.                                 | `false`                            |
| `priority`  | Birden fazla kaynak aynı anahtarı tanımladığında birleştirme sırası.                                                       | `0`                                |
| `name`      | Loglarda ve Studio'te kaynağın adı.                                                                                        | `content source 1`: konumu         |
| `splitKeys` | Dosyanın her üst düzey anahtarının ayrı bir sözlük olup olmadığı. `'key-prefix'` Lingui id'lerini ilk segmente göre böler. | `format` kuralı                    |
| `exclude`   | Kuralın kodundan ve içeriğinden hariç tutulan yollar. Ayarlanırsa varsayılan listenin yerini alır.                         | `node_modules`, build'ler, testler |

## Yollar ve değişkenler

Bir yol, bir fonksiyon veya `{{variable}}` şablonudur. İkisi eşdeğerdir. TypeScript'te fonksiyonu tercih edin: değişkenler tiplidir.

<Tabs>
  <Tab label="Fonksiyon (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Şablon (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

`src/pages/home/HeroBanner.tsx` için değerler:

| Değişken             | Değer            | `key` içinde |
| -------------------- | ---------------- | ------------ |
| `componentName`      | `HeroBanner`     | evet         |
| `fileName`           | `heroBanner`     | evet         |
| `key`                | `hero-banner`    | evet         |
| `componentDirPath`   | `src/pages/home` | evet         |
| `componentFileName`  | `HeroBanner`     | evet         |
| `componentExtension` | `.tsx`           | evet         |
| `componentFormat`    | `ts`             | evet         |
| `locale`             | `fr`             | hayır        |
| `extension`          | `.content.ts`    | hayır        |
| `format`             | `ts`             | hayır        |

`format: 'i18next'` ile şablonlar `{{lng}}` ve `{{ns}}` değerlerini de kabul eder.

Bir yolun başladığı yer:

| Yol şununla başlar  | `code` içeren kural | `code` içermeyen kural |
| ------------------- | ------------------- | ---------------------- |
| `./`, `../`         | bileşenin klasörü   | proje kökü             |
| `/` veya hiçbir şey | proje kökü          | proje kökü             |

Bir mesaj dosyası yol fonksiyonu yalnızca değişkenlerini interpolasyonla eklemelidir: Intlayer anahtarı dosya yolundan geri okur.

## Kurallar çakıştığında

Kuralların sırası önemli değildir: en kesin olan uygulanır. Intlayer sırasıyla literal segment sayısını, literal karakter sayısını, ardından en az `**` ve joker karakter sayısını karşılaştırır.

| Dosya                     | Kurallar                                              | Uygulanan                 |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

İki kural tam olarak aynı kesinlikte olduğunda sonuncusu uygulanır ve Intlayer bir uyarı gösterir. Bir dosyaya hangi kuralın neden uygulandığını görmek için:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formatlar

`format`, mesaj sözdizimini, dosyaların sözlüklere nasıl bölündüğünü ve varsayılan yolu belirler:

| `format`                  | Sözdizimi        | Bir sözlük şudur                                                                    | `content` varsayılanı                  |
| ------------------------- | ---------------- | ----------------------------------------------------------------------------------- | -------------------------------------- |
| yok, `.content.*`         | intlayer         | bir dosya                                                                           | `./{{fileName}}.content.ts`            |
| `next-intl` (ve use-intl) | ICU              | bir üst düzey anahtar                                                               | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU              | id'nin ilk segmenti                                                                 | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next          | bir dosya (namespace)                                                               | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (ve Nuxt)      | vue-i18n         | `{{key}}` ile bir dosya, aksi halde bir üst düzey anahtar                           | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU veya gettext | katalogun tamamı                                                                    | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext     | `{{key}}` ile bir dosya, aksi halde bir üst düzey anahtar (`icu`) veya dosya (`po`) | yok: `content` ayarlayın               |

Bir kütüphanenin adını taşıyan format bir sözleşmedir: kütüphane, Intlayer'ın yazdığı dosyaları Intlayer olmadan okur, eksik bir çeviri kütüphanenin fallback'i uygulansın diye eksik kalır ve hiçbir Intlayer metadata'sı eklenmez.

Mesaj dosyaları TypeScript veya JavaScript ile de yazılabilir; varsayılan export ya da tek bir export edilen nesne olarak:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer dosyada yazılı mesajları düzenler ve kodun geri kalanını korur: import'lar, tipler, `as const`, yorumlar. Yol locale'i içermeli ya da kural `locale` değerini belirlemelidir. Dosyanın import ettiği veya hesapladığı mesajlar okunur, ancak bunları değiştirmek hatadır: kuralı mesajları barındıran dosyalara yönlendirin, örneğin `/messages/${locale}/${key}.ts`; burada her `index.ts` atlanır.

Kütüphanenin okuyamadığı içerik hata verir ve asla yaklaşık olarak yazılmaz. Intlayer sözlüğü, alanı ve bir alternatifi belirtir. Her kütüphanenin kendisiyle doğrulanmıştır:

| İçerik                                 | ICU (next-intl, react-intl) | Lingui                     | vue-i18n | i18next |
| -------------------------------------- | --------------------------- | -------------------------- | -------- | ------- |
| metin, `insert()`, `md()`              | evet                        | evet                       | evet     | evet    |
| etiketli `html()`                      | evet (rich text)            | evet (ham, `<Trans>` için) | evet     | evet    |
| öznitelikli `html()`                   | hayır                       | evet                       | evet     | evet    |
| `count` üzerinde `plural()`            | evet                        | evet                       | evet     | evet    |
| literal `#` içeren `plural()`          | evet                        | hayır                      | evet     | evet    |
| başka bir değişken üzerinde `plural()` | evet                        | evet                       | evet     | hayır   |
| kesin sayılarla `enu()`                | evet                        | evet                       | evet     | hayır   |
| aralıklarla (`<=3`) `enu()`, `cond()`  | hayır                       | hayır                      | hayır    | hayır   |
| `gender()`, `select()`                 | evet                        | evet                       | hayır    | evet    |
| bir alanın `nest()`'i                  | hayır                       | hayır                      | hayır    | evet    |
| `plural()` etrafındaki metin (dizi)    | evet                        | evet                       | hayır    | hayır   |
| sayılar, boolean'lar                   | hayır                       | hayır                      | hayır    | evet    |

Çıkarılan metin hedef sözdizimi için escape edilir (ICU'da `{`, `}`, `'`, `<`, vue-i18n'de `{`, `}`, `@`, `|`). i18next'te `{{` ve `$t(` için escape yoktur: çıkarma orada durur ve bir `intlayer-ignore-next-line` yorumu önerir.

## Tarifler

<Tabs>
  <Tab label="Mevcut kütüphane">

Kütüphanenizin mesaj dosyalarını olduğu gibi bırakın. Formatın varsayılan yolu uygulanır:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Özel yol">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next `loadPath` bir URL'dir: `/locales/…` genellikle `/public/locales/…` dosyasıdır.

  </Tab>
  <Tab label="Kademeli migration">

Mevcut dosyalar kalır, yeni kod `.content` dosyalarına geçer:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="next-intl'e çıkarma">

Compiler her bileşeni `messages/{{locale}}.json` içinde bir anahtar olarak yazar:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Diğer durumlar:

```ts
// Bölüm başına bir JSON, bundle'da yine bileşen başına bir sözlük
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Çıkarma ile Lingui, id'nin ilk segmentine göre bölünmüş
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Her bileşenin yanında locale başına bir JSON
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Salt okunur kaynak, çeviriler başka bir yere yazılır
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// .content dosyalarının arandığı yeri sınırlama (v9'daki `contentDir`)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## İçeriğin yazıldığı yer

Yazan her araç (compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, görsel düzenleyici ve VS Code uzantısı) aynı kurallara uyar:

- mevcut bir anahtar, onu tanımlayan dosyaya geri yazılır;
- bir bileşenden çıkarılan yeni bir anahtar, en kesin kuralının `content` alanına gider;
- çeviriler `.content` dosyasının `fill` alanına, ardından kuralın `fill` alanına, ardından `{{locale}}`'e bağlıysa `content`'e, aksi halde aynı dosyaya gider.

Dosyalar anahtar sıralarını, düz veya iç içe yapılarını, girintilerini, `$schema` değerlerini ve yorumlarını korur. Paylaşılan bir dosyada yalnızca değişen anahtarlar yeniden yazılır.

## v9'dan migration

Paketleri yükseltin ve TypeScript, JavaScript veya JSON yapılandırmasını tek komutla taşıyın:

```bash
npx intlayer@latest upgrade
```

Paketleriniz zaten v10'daysa `npx intlayer config migrate` yalnızca yapılandırmayı taşır. `content` içermeyen bir yapılandırmanın kurala ihtiyacı yoktur: varsayılan olarak tüm `.content.*` dosyaları okunur.

| v9                               | v10                                                     |
| -------------------------------- | ------------------------------------------------------- |
| `content.contentDir`             | `code` içermeyen, glob içeren kural                     |
| `content.fileExtensions`         | kaldırıldı: tüm uzantılar okunur                        |
| `content.codeDir`                | `code` içeren kural, örneğin `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | kuralların `exclude` alanı                              |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                    |
| `compiler.output`                | `{ code: '**/*', content }`                             |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                 |
| `compiler.noMetadata`            | kaldırıldı: mesaj dosyaları metadata taşımaz            |
| `dictionary.fill`                | kuralın `fill` alanı                                    |
| `syncJSON({ source, format })`   | `{ content, format }`                                   |
| `syncPO({ source })`             | `.po` yolu ile `{ content }`                            |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                           |
| eklentinin `location` alanı      | `name`                                                  |

Sync eklentileri v10'da bir uyarıyla hâlâ çalışır ve gelecekteki bir sürümde silinecek. [v10 sürüm notlarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v10.md) bakın.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer compiler çıkarılan string'leri next-intl veya i18next JSON dosyalarına yazabilir mi?">

Evet. `content: { code: "src/**/*.tsx", format: "next-intl" }` gibi, `code` glob'u ve kütüphanenin `format`'ını içeren bir content rule ekleyin. Compiler ve `intlayer extract` bundan sonra bu bileşenlerin string'lerini o kütüphanenin mesaj dosyalarına yazar; kütüphane bunları Intlayer olmadan da okuyabilir. `code` glob'u olmadan bu dosyalara hiçbir şey çıkarılmaz.

</Question>

<Question title="Intlayer'ın story'leri veya legacy bir klasörü taraması nasıl engellenir?">

Onları bir kuralın `exclude` alanında listeleyin. `exclude` ayarlamak varsayılan listenin yerini alır, bu yüzden `node_modules`, build klasörleri ve test dosyaları gibi hâlâ ihtiyaç duyduğunuz varsayılanları tekrar yazın:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Bir content rule ekledikten sonra .content.ts dosyalarım neden yok sayılıyor?">

Tüm projeyi kapsayan ve `code: "**/*"` ile `./${componentName}.i18n.ts` gibi başka bir uzantı belirten bir kural varsayılan davranışın yerini alır, böylece `.content.*` dosyaları artık okunmaz. Onları yeniden adlandırın veya `code` glob'unu tek bir klasöre daraltın. Kurallarınızın `exclude` alanını da kontrol edin ve hangi kuralın uygulandığını görmek için `npx intlayer config explain <file>` çalıştırın.

</Question>

</FAQ>

## İlgili

- [Yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/autoFill.md)
- [Uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat)
