---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint Eklentisi | Intlayer için Lint Kuralları
description: "eslint-plugin-intlayer ile sabit metinleri, Intlayer derleyicisinin optimize edemediği dinamik çağrıları ve kullanılmayan içeriği yakalayın; ESLint ve oxlint için."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Uluslararasılaştırma
  - no-raw-text
  - Sabit kodlanmış metinler
  - Kullanılmayan çeviriler
  - Ölü içerik
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access iç içe alanları bildirir ve select() önerir. no-direct-database-import kuralı eklendi"
  - version: 9.8.5
    date: 2026-11-22
    changes: "no-node-as-string kuralı eklendi"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Başlangıç geçmişi"
author: aymericzip
---

# ESLint x OXLint Eklentisi

`eslint-plugin-intlayer`, TypeScript'in yakalayamadığı i18n hatalarını tespit eder:

1. Bir sözlüğe hiç eklenmemiş **sabit kodlanmış metinler (hardcoded text)**.
2. Tip kontrolünden geçen ve çalışan ancak Intlayer derleyicisinin optimize edemediği **dinamik çağrılar**.
3. **String olarak kullanılan içerik**: `.value` olmadan, görsel editör etkinleştirildiğinde tipleri bozar.
4. **Ölü içerik (Dead content)**: projedeki hiçbir yerin okumadığı sözlükler ve alanlar (isteğe bağlı).

Bilinmeyen sözlük anahtarları, bilinmeyen alan yolları ve eksik yerel ayarlar zaten derleme hataları olduğundan, eklenti bunları tekrar bildirmez.

## Kurulum

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

ESLint 9 veya üzerini gerektirir (flat config). ESLint 10 desteklenir. `bun lint` için Bun 1.5 veya üzeri gerekir.

## Kullanım

Eklenti ESLint, [oxlint](https://oxc.rs) ve [`bun lint`](https://bun.com/docs/lint) üzerinde aynı kurallar ve aynı seçeneklerle çalışır.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Veya bir yapılandırmayı yayın ve önem düzeylerini kendiniz belirleyin:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

İki uyarı: oxlint'in JS eklenti desteği henüz alfa aşamasındadır ve oxlint özel ayrıştırıcıları (custom parsers) desteklemez, bu nedenle `.vue`, `.svelte`, `.astro` ve Angular şablonları orada denetlenmez. JS/TS/JSX dosyalarınız için oxlint'i çalıştırın ve geri kalanı için ESLint'i kullanın.

`no-unused-content` yukarıda kasıtlı olarak hariç tutulmuştur: kural bağlamından çalışma dizinine ve denetlenen dosya yoluna ihtiyaç duyar; alfa JS eklenti köprüsü bunu garanti etmez. ESLint veya `bun lint` altında çalıştırın.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint`, oxlint ile aynı `.oxlintrc.json` dosyasını okur. `no-unused-content` dahil tüm kurallar orada çalışır:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Projenizde zaten bir `eslint.config.mjs` varsa `bun lint` onu olduğu gibi, parser'larıyla birlikte çalıştırır; böylece özel bir parser'ın okuduğu dosyalar (`vue-eslint-parser` ile `.vue` gibi) da lint edilir. [Çerçeveler (Frameworks)](#cerceveler-%28frameworks%29) bölümüne bakın. İki dosya da varsa `--flavor=eslint` veya `--flavor=oxlint` ile birini seçin.

`package.json` içinde bir `lint` script'i varsa `bun lint` bunun yerine o script'i çalıştırır. Script'i `bun lint` olarak değiştirin veya `--no-script` verin.

  </Tab>
</Tabs>

### Yapılandırmalar (Configs)

| Yapılandırma    | `no-raw-text`              | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | -------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                       | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ JSX dışı dizeler) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                        | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended`, `no-raw-text` kuralını kasıtlı olarak `warn` seviyesinde tutar: bunu mevcut bir kod tabanına yöneltmek tüm çevrilmemiş dizeleri aynı anda ortaya çıkarır ve bu durum derlemenizi ilk günden bozmamalıdır.

`enforce-adapter-import` varsayılan olarak kapalıdır, istiyorsanız açıkça etkinleştirin.

`no-unused-content`, `strict` dahil tüm yapılandırmalarda kapalıdır. Intlayer yapılandırmanızı okuyan ve kaynak dosyalarınızı diskten tarayan tek kuraldır; bu nedenle açılması, bir ön ayarın sizin yerinize yapmasından ziyade bilinçli bir seçim olmalıdır.

## Kurallar

### `no-raw-text`

Bir sözlükte bildirilmemiş kullanıcıya yönelik metinleri bildirir. `intlayer extract` ile aynı algılamayı kullanır; bu nedenle marka adları, CSS sınıfları ve teknik tanımlayıcılar yoksayılır.

```jsx
// ✗ Bildirildi
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Sorunsuz
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

İçerik bildirim dosyaları (`*.content.ts`, …) atlanır.

Tüm bir dosyayı tek seferde düzeltmek için `npx intlayer extract` komutunu çalıştırın ve derleyicinin dizeleri sizin için bir sözlüğe taşımasına izin verin.

**Seçenekler**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Değeri kullanıcıya yönelik metin olan öznitelikler.
      // Varsayılan: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // İçeriği asla kullanıcıya yönelik metin olmayan öğeler.
      // Varsayılan: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Asla bildirilmeyecek metinler için düzenli ifadeler.
      ignorePatterns: ["^Powered by"],

      // Biçimlendirme dışındaki dize sabitlerini de bildirin. Varsayılan: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Sözlük anahtarının bir dize sabiti olmasını gerektirir.

Derleyici, bir sözlüğü yalnızca çağrı noktasında anahtarı doğrudan okuyabildiğinde önceden yükleyebilir. Hesaplanmış bir anahtarla optimizasyonu sessizce atlar ve bunun yerine her sözlüğü paketler.

```typescript
// ✗ Bildirildi
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Değişken hala bir dize sabiti değildir
const key = "home";
useIntlayer(key);

// ✓ Sorunsuz
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Bu durum `useIntlayer`, `getIntlayer` ve tüm uyumluluk bağdaştırıcıları (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …) için geçerlidir.

### `no-dynamic-field-access`

Bir sözlükten okuduğunuz alanın statik olarak bilinmesini gerektirir.

Derleyici, hesaplanmış bir erişimin hangi anahtarı okuduğunu bilemez; bu nedenle tüm dalı bundle içinde tutar ve anahtarlarını minify etmez. Erişim, hangi derinlikte olursa olsun bildirilir.

```typescript
// ✗ Bildirildi
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Sorunsuz
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions`, select() ile tanımlandı
t("hero.title");
```

İçeriği bir runtime değerine göre okumak için alanı [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/select.md) ile tanımlayın ve çağırın:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

İçerik string olarak kullanıldığında `.value` gerektirir. Otomatik düzeltilebilir.

`editor.enabled: true` ile `useIntlayer` / `getIntlayer` tarafından döndürülen her alan string değil, render edilebilir bir node'dur (`ReactNode`, `JSX.Element`, `VNode`…); bu yüzden aşağıdaki kullanımlar tip kontrolünden geçmez. `.value` her iki modda da string'i içerir.

```tsx
const content = useIntlayer("home");

// ✗ Bildirildi
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Sorunsuz
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // node olarak render edilir
<Card title={content.title} />; // bileşen prop'ları node kabul edebilir
html`<h1>${content.title}</h1>`; // tagged template'ler (Lit) node'u alır
```

Ayrıca bir JSX child'ından `.value` kaldırılır: `<h1>{content.title.value}</h1>`, `<h1>{content.title}</h1>` olur; böylece görsel editör metni seçebilir. React, Next.js, Preact, Solid ve React Native için geçerlidir.

React, Next.js, Preact, Solid, React Native, Vue (script ve `:attr` binding'leri), Svelte (script ve markup'taki `$content` okumaları), Angular (`content().title`), Lit, vanilla ve Astro desteklenir. `intlayer` paketinin `getIntlayer` fonksiyonu ve sunucu adaptörleri düz string döndürür, kontrol edilmez.

### `no-direct-database-import`

Bir query veya mutation'ın kendi `.db` dosyasından import edilmesini bildirir. İstemci bundle'ında bu import `SERVER_ONLY` hatası verir ve sunucu kodunu istemciye taşıyabilir. Fonksiyonu sunucuda da `@intlayer/db`'den import edilen `key` üzerinden çağırın. Tip import'larına izin verilir.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Orijinal paket yerine `@intlayer/*` uyumluluk bağdaştırıcısını tercih eder. Orijinal paket yalnızca paketleyici takma adı yapılandırıldığında Intlayer'a çözümlenir; bağdaştırıcı her zaman çözümlenir. `--fix` ile otomatik düzeltilebilir.

```typescript
// ✗ Bildirildi
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Sorunsuz
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Varsayılan olarak kapalıdır.** Projenizdeki hiçbir yerin okumadığı içeriği ve birden fazla yerde bildirilen sözlük anahtarlarını bildirir.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Projede hiçbir çağıran "home" istemediğinde bildirilir
  content: {
    title: t({ tr: "Başlık", en: "Title" }),

    // ✗ `hero` alanını hiçbir şey okumadığında bildirilir
    hero: {
      subtitle: t({ tr: "Alt Başlık", en: "Subtitle" }),
    },
  },
};
```

Diğer kuralların aksine, bu kural yalnızca önündeki dosyadan karar veremez: bir alan yalnızca projenin tamamına göre kullanılmıyor olabilir. Bir lint çalıştırmasındaki ilk içerik bildiriminde Intlayer yapılandırmanızı yükler, bu yapılandırmanın tanımladığı kaynak dosyaları (`build.traversePattern`, içerik kurallarının `code` glob'ları) glob ile toplar ve `@intlayer/lsp` ile VS Code uzantısındaki "unused" üstü çizili gösterimini çalıştıran aynı kullanım analizörünü çalıştırır. Sonuç `cacheTtl` milisaniye boyunca önbelleğe alınır, bu yüzden tarama dosya başına değil, çalıştırma başına bir kez yapılır.

**Seçenekler**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Hiçbir şeyin başvurmadığı sözlük anahtarlarını bildirin. Varsayılan: true
      reportUnusedDictionaries: true,

      // Hiçbir şeyin okumadığı içerik alanlarını bildirin. Varsayılan: true
      reportUnusedFields: true,

      // Birden fazla yerde bildirilen anahtarları bildirin. Varsayılan: true
      reportDuplicateKeys: true,

      // Asla bildirilmeyecek alan yolları için düzenli ifadeler.
      ignoreFields: ["^meta"],

      // Taramanın başlayacağı proje kökü. Varsayılan: ESLint çalışma dizini
      baseDir: process.cwd(),

      // Bir proje taramasının yeniden kullanılma süresi (ms). Varsayılan: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Uzun süre çalışan bir düzenleyici sunucusundan lint işlemi yaparken ve düzenlemelerinizin daha erken yansımasını istediğinizde `cacheTtl` değerini düşürün; tek bir lint çalıştırması bir monorepodaki birkaç Intlayer projesini kapsadığında `baseDir` değerini ayarlayın.

> **Sessiz kalmaya meyillidir.** Buradaki yanlış bir pozitif sonuç bir çeviriyi silebilir; bu nedenle sözlük analizin izleyemeyeceği bir şekilde kullanıldığında hiçbir şey bildirilmez: içerik nesnesinin bir bütün olarak aktarılması, ondan bağlanan bir çevirici işlevi (`const t = useTranslations("home")`), doğrudan içe aktarma yoluyla ulaşılan bir bildirim (`useDictionary(myDictionary)`), başka bir sözlükten bir `nest()` veya bir yayma (spread) operatörü ile kapsamlı olmaktan çıkarılan bir alan listesi. Tek dosyalı bileşenler (`.vue`, `.svelte`, `.astro`), komut dosyası blokları burada ayrıştırılmadığı için bahsettikleri sözlüklerin her alanını kullanıyor sayılır.

`reportDuplicateKeys`, derlemenin `.intlayer/` altına yazdığı birleştirilmemiş sözlükleri okur, bu nedenle proje en az bir kez derlenene kadar sessiz kalır. Bir anahtarı paylaşan iki bildirim birleştirilir ve bu meşru bir kalıptır, bu raporlama mekanizması, her iki tarafta tanımlanan bir alanın sessizce iki değerden yalnızca birini koruması nedeniyle mevcuttur.

Çözümleyici, ESM olarak dağıtılan `@intlayer/lsp` paketinden yüklenir. Bu nedenle kural, bir ES modülünü `require()` edebilen bir Node sürümüne ihtiyaç duyar, Node 20.19+ veya 22.12+. Daha eski sürümlerde lint çalıştırmasını başarısız kılmak yerine hiçbir şey bildirmez.

## Çerçeveler (Frameworks)

Her kural, Vue, Svelte ve Angular şablonları dahil olmak üzere tüm Intlayer entegrasyonlarında çalışır. ESLint'e yalnızca her dosya türünü hangi ayrıştırıcının okuyacağını belirtmeniz gerekir.

| Çerçeve                   | Dosyalar          | Ayrıştırıcı (Parser)              |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular Şablonları        | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Yalnızca projenizin ihtiyaç duyduğu ayrıştırıcıları yükleyin.

> **Bilinen sınırlama.** Vue ve Angular şablonlarında `{{ content[key] }}` gibi bir ifade `no-dynamic-field-access` tarafından kontrol edilmez. Script bloğunda yazılan dinamik okumalar normal şekilde yakalanır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="ESLint ile React veya Vue'daki hardcoded string'ler nasıl tespit edilir?">

`eslint-plugin-intlayer`'ı kurun ve önerilen flat config'ini spread edin. `intlayer/no-raw-text` kuralı bundan sonra markup'a doğrudan yazılan metni ve `placeholder` veya `alt` gibi attribute'lardaki metni bildirir:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

`.vue` dosyaları için [Frameworks](#cerceveler-%28frameworks%29) bölümünde gösterildiği gibi `vue-eslint-parser`'ı da ayarlayın.

</Question>

<Question title="ESLint ile kullanılmayan çeviri key'leri nasıl bulunur?">

Hiçbir preset'in etkinleştirmediği `intlayer/no-unused-content` kuralını açın:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Projenizdeki hiçbir dosyanın okumadığı dictionary'leri ve alanları bildirir. Bir şey silmeden önce her raporu kontrol edin, özellikle kodunuz key üretiyor veya içeriği static taramanın izleyemeyeceği şekilde okuyorsa.

</Question>

<Question title="`intlayer/no-unused-content` neden hiçbir şey bildirmiyor?">

Önce Node.js sürümünüzü kontrol edin: kural 20.19+ veya 22.12+ gerektirir ve eskilerde sessiz kalır. Ayrıca kullanımını izleyemediği dictionary'yi atlar, örneğin tüm content nesnesini başka bir fonksiyona verdiğinizde. Yinelenen key'ler yalnızca projeyi bir kez build ettikten sonra görünür.

</Question>

</FAQ>
