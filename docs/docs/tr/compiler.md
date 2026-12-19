---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Intlayer Compiler | i18n için Otomatik İçerik Çıkarımı
description: "Intlayer derleyicisiyle bileşenlerinizden içeriği otomatik çıkarın; Vite, Next.js ve daha fazlasında i18n'i hızlandırın."
keywords:
  - Intlayer
  - Compiler
  - Uluslararasılaştırma
  - i18n
  - Otomasyon
  - Çıkarım
  - Hız
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Angular şablonları ve Vue Pug şablonları çıkarılır, `translate="no"` atlanır, Flow dosyaları ayrıştırılır, `intlayer extract --check` eklendi'
  - version: 9.11.0
    date: 2026-12-09
    changes: "`intlayer init --interactive` ile derleyici kurulum ipucu düzeltildi"
  - version: 9.9.7
    date: 2026-12-02
    changes: "`description` varsayılan olarak çıkarılır, `extractAttributes`, `extractComponentProps` ve `cache` eklendi, dil değişiminden sonra modül düzeyindeki dizeler belgelendi"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Derleyici seçeneklerini güncelle, FilePathPattern desteği ekle"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Derleyici seçeneklerini güncelle"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Compiler Yayınlandı"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: i18n için Otomatik İçerik Çıkarımı

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer Compiler Nedir?

**Intlayer Compiler**, uygulamalarınızda uluslararasılaştırma (i18n) sürecini otomatikleştirmek için tasarlanmış güçlü bir araçtır. Kaynak kodunuzu (JSX, TSX, Vue, Svelte) içerik bildirimleri için tarar, bunları çıkarır ve gerekli sözlük dosyalarını otomatik olarak oluşturur. Bu sayede içeriğinizi bileşenlerinizle birlikte tutabilirken, Intlayer sözlüklerinizin yönetimi ve senkronizasyonunu üstlenir.

## Neden Intlayer Compiler Kullanmalısınız?

- **Otomasyon**: Sözlüklere içerik el ile kopyalayıp yapıştırma işlemini ortadan kaldırır.

- **Hız**: Optimize edilmiş içerik çıkarma, yapı işleminizin hızlı kalmasını sağlar.

- **Developer Experience**: İçerik deklarasyonlarını kullanıldıkları yerde tutun, bakımı iyileştirin.

- **Otomasyon**: İçeriğin sözlüklere manuel olarak kopyalanıp yapıştırılmasını ortadan kaldırır.
- **Hız**: Derleme sürecinizin hızlı kalmasını sağlayan optimize edilmiş içerik çıkarımı.
- **Geliştirici Deneyimi**: İçerik bildirimlerini kullanıldıkları yerde tutarak bakım kolaylığı sağlar.
- **Canlı Güncellemeler**: Geliştirme sırasında anlık geri bildirim için Hot Module Replacement (HMR) desteği sağlar.

Daha derin bir karşılaştırma için [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md) blog yazısına bakabilirsiniz.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

## Neden Intlayer Compiler Kullanmamalısınız?

Derleyici mükemmel bir "hemen çalışır" deneyimi sunarken, aynı zamanda farkında olmanız gereken bazı ödünleşmeler de getirir:

- **Sezgisel belirsizlik**: Derleyici, kullanıcıya yönelik içerik ile uygulama mantığı arasındaki farkı tahmin etmek zorundadır (örneğin, `className="active"`, durum kodları, ürün kimlikleri). Karmaşık kod tabanlarında, bu manuel açıklamalar ve istisnalar gerektiren yanlış pozitifler veya kaçırılan dizelerle sonuçlanabilir.
- **Yalnızca statik çıkarım**: Derleyici tabanlı çıkarım statik analize dayanır. Yalnızca çalışma zamanında var olan dizeler (API hata kodları, CMS alanları vb.) derleyici tarafından tek başına keşfedilemez veya çevrilemez, bu nedenle hala tamamlayıcı bir çalışma zamanı i18n stratejisine ihtiyacınız vardır.

- **Sadece statik çıkarma**: Derleyici tabanlı çıkarma, statik analize dayanır. Yalnızca çalışma zamanında var olan dizeler (API hata kodları, CMS alanları, vb.) derleyici tarafından tek başına keşfedilemez veya çevrilemez, bu nedenle yine de tamamlayıcı bir çalışma zamanı i18n stratejisine ihtiyacınız vardır.

Daha derin bir mimari karşılaştırma için [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md) blog yazısına bakın.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

Alternatif olarak, içeriğiniz üzerinde tam kontrolü korurken i18n sürecinizi otomatikleştirmek için, Intlayer ayrıca otomatik çıkarım komutu `intlayer extract` (bkz. [CLI dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)) veya Intlayer VS Code uzantısının `Intlayer: extract content to Dictionary` komutunu (bkz. [VS Code uzantı dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)) sağlar.

- [CLI dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)
- [VS Code uzantı dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

## Kullanım

> Derleyiciyi bağlamanın en hızlı yolu `npx intlayer init --interactive` komutudur: içeriğinizi nasıl tanımladığınızı sorduğunda `.content` dosyalı bir düzen (çok dilli veya locale başına) seçin, `compiler.output` ayarını sizin için yapar. [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın. Next.js ve Vite'ta derleyici, `compiler.enabled` ayarlanıp bir `compiler.output` yolu yapılandırıldığında otomatik olarak etkinleşir.

<Tabs>
 <Tab value='vite'>

### Vite

Vite tabanlı uygulamalar (React, Vue, Svelte, vb.) için derleyiciyi kullanmanın en kolay yolu `vite-intlayer` eklentisidir.

#### Kurulum

```bash
npm install vite-intlayer
```

#### Konfigürasyon

`vite.config.ts` dosyanızı `intlayerCompiler` eklentisini içerecek şekilde güncelleyin:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Bağımsız `intlayerCompiler()` eklentisi, gelişmiş kurulumlar için hala dışa aktarılmaktadır. `intlayer()` ile birlikte kaydetmek güvenlidir, derleyici kendisini çoğaltmaz ve yalnızca bir kez çalışır.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)

#### Framework Desteği

Vite eklentisi farklı dosya türlerini otomatik olarak algılar ve işler:

- **React / JSX / TSX**: Yerel olarak desteklenir.

- **Vue**: `vue-intlayer` içinde yer alan `vue-intlayer/compiler` tarafından işlenir.

- **Svelte**: `svelte-intlayer` içinde yer alan `svelte-intlayer/compiler` tarafından işlenir.

- **Pug ile Vue** (`<template lang="pug">`): projenizin derlemek için zaten kurduğu `pug` paketi üzerinden okunur.

Ek bir pakete gerek yoktur: Vue ve Svelte çıkarıcıları, projenizde zaten kurulu olan `vue-intlayer` ve `svelte-intlayer` ile birlikte gelir.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js'te derleyici bir paketleyici yükleyici (bundler loader) olan `next-intlayer/extractor-loader` olarak çalışır. `withIntlayer` bunu hem Turbopack hem de webpack üzerinde sizin için kaydeder, yazılacak bir `babel.config.js` yoktur.

#### Kurulum

```bash
npm install @intlayer/babel
```

#### Konfigürasyon

Yapılandırılacak bir şey yok. `next.config.ts` dosyanız `withIntlayer` kullandığı sürece, `@intlayer/babel` yüklemek loader'ın kaydedilmesi için yeterlidir:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader, `next-swc-loader` öncesinde `.tsx` ve `.jsx` dosyalarında çalışır, bu nedenle orijinal JSX'inizi okur. Bileşenlerinizde bildirilen içerik `.content` dosyalarına çıkarılır ve dosya derlenirken `.intlayer` içine dahil edilir.

</Tab>

 <Tab value="Babel">

### Babel

Next.js veya Babel kullanan diğer Webpack tabanlı uygulamalar için, derleyiciyi `@intlayer/babel` eklentisi ile yapılandırabilirsiniz.

#### Kurulum

```bash
npm install @intlayer/babel
```

#### Konfigürasyon

`babel.config.js` (veya `babel.config.json`) dosyanızı, extraction (çıkarma) eklentisini içerecek şekilde güncelleyin. Intlayer yapılandırmanızı otomatik olarak yüklemek için bir yardımcı `getExtractPluginOptions` sağlıyoruz.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Bileşenlerden içeriği sözlüklere çıkarın
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // useIntlayer'ı doğrudan sözlük içe aktarmalarıyla değiştirerek içe aktarmaları optimize edin
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Bu yapılandırma, bileşenlerinizde beyan edilen içeriğin otomatik olarak çıkarılmasını ve derleme süreciniz sırasında sözlüklerin oluşturulmasında kullanılmasını sağlar.

 </Tab>
</Tabs>

### Özel yapılandırma

Derleyici davranışını özelleştirmek için projenizin kök dizinindeki `intlayer.config.ts` dosyasını güncelleyebilirsiniz.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Derleyicinin etkinleştirilip etkinleştirilmeyeceğini belirtir.
     * Geliştirme sırasında derleyiciyi atlamak ve başlangıç sürelerini hızlandırmak için 'build-only' olarak ayarlayın.
     */
    enabled: true,

    /**
     * Çıktı dosyalarının yolunu tanımlar. `outputDir` yerine geçer.
     *
     * - `./` ile başlayan yollar bileşen dizinine göre çözümlenir.
     * - `/` ile başlayan yollar projenin kök dizinine (`baseDir`) göre çözümlenir.
     *
     * - Yola `{{locale}}` değişkenini dahil etmek, dile göre ayrılmış sözlüklerin oluşturulmasını etkinleştirir.
     *
     * Örnekler:
     * ```ts
     * {
     *   // Bileşenin yanına çok dilli .content.ts dosyaları oluşturun
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Şablon dizesi kullanarak eşdeğer kullanım
     * }
     * ```
     *
     * ```ts
     * {
     *   // Proje kökünde dile göre merkezileştirilmiş JSON dosyaları oluşturun
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Şablon dizesi kullanarak eşdeğer kullanım
     * }
     * ```
     *
     * Değişken listesi:
     *   - `fileName`: Dosya adı.
     *   - `key`: İçerik anahtarı.
     *   - `locale`: İçerik dili.
     *   - `extension`: Dosya uzantısı.
     *   - `componentFileName`: Bileşen dosya adı.
     *   - `componentExtension`: Bileşen dosya uzantısı.
     *   - `format`: Sözlük formatı.
     *   - `componentFormat`: Bileşen sözlük formatı.
     *   - `componentDirPath`: Bileşen dizin yolu.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Bileşenlerin dönüştürüldükten sonra kaydedilip kaydedilmeyeceğini belirtir.
     * Bu şekilde, derleyici uygulamayı dönüştürmek için yalnızca bir kez çalıştırılabilir ve ardından kaldırılabilir.
     */
    saveComponents: false,

    /**
     * Oluşturulan dosyaya yalnızca içeriği yerleştirin. Dil başına i18next JSON çıktısı veya ICU MessageFormat için kullanışlıdır.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Sözlük anahtar öneki
     */
    dictionaryKeyPrefix: "", // Ayıklanan sözlük anahtarları için isteğe bağlı bir önek ekleyin

    /**
     * Yerleşik `title`, `description`, `placeholder`, `alt`, `aria-label` ve `label`
     * özniteliklerine ek olarak her öğede çıkarılan öznitelikler.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Bileşenlerin düzyazı benzeri dize prop'larını da çıkarır
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Değişmeyen bileşenlerin çıkarımını build'ler arasında yeniden kullan.
     */
    cache: true,
  },
};
````

### Derleyici Yapılandırma Referansı

Aşağıdaki özellikler `intlayer.config.ts` dosyanızın `compiler` bloğunda yapılandırılabilir:

- **enabled**:
  - _Tip_: `boolean | 'build-only'`
  - _Varsayılan_: `true`
  - _Açıklama_: Derleyicinin etkinleştirilip etkinleştirilmeyeceğini belirtir.

- **dictionaryKeyPrefix**:
  - _Tip_: `string`
  - _Varsayılan_: `''`
  - _Açıklama_: Ayıklanan sözlük anahtarları için önek.

- **transformPattern**:
  - _Tip_: `string | string[]`
  - _Varsayılan_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Açıklama_: (Kullanımdan kaldırıldı: bunun yerine `build.traversePattern` kullanın) Optimize edilecek kodu taramak için desenler.

- **excludePattern**:
  - _Tip_: `string | string[]`
  - _Varsayılan_: `['**/node_modules/**']`
  - _Açıklama_: (Kullanımdan kaldırıldı: bunun yerine `build.traversePattern` kullanın) Optimizasyondan hariç tutulacak desenler.

- **output**:
  - _Tip_: `FilePathPattern`
  - _Varsayılan_: `({ key }) => 'compiler/${key}.content.json'`
  - _Açıklama_: Çıktı dosyalarının yolunu tanımlar. `outputDir` yerine geçer. `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, ve `{{componentFormat}}` gibi dinamik değişkenleri işler. `'my/{{var}}/path'` formatı kullanılarak bir dize olarak veya bir fonksiyon olarak ayarlanabilir.
  - _Not_: `./**/*` yolları bileşene göre çözümlenir. `/**/*` yolları Intlayer `baseDir`'e göre çözümlenir.
  - _Not_: Yolda dil tanımlanmışsa, sözlükler dil başına oluşturulacaktır.
  - _Örnek_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Tip_: `boolean`
  - _Varsayılan_: `false`
  - _Açıklama_: Meta verilerin dosyaya kaydedilip kaydedilmeyeceğini belirtir. Doğruysa, derleyici sözlüklerin meta verilerini (anahtar, içerik sarmalayıcı) kaydetmez. Dil başına i18next veya ICU MessageFormat JSON çıktıları için kullanışlıdır.
  - _Not_: `loadJSON` eklentisi ile kullanıldığında kullanışlıdır.
  - _Örnek_:
    Eğer `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Eğer `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Tip_: `boolean`
  - _Varsayılan_: `false`
  - _Açıklama_: Bileşenlerin dönüştürüldükten sonra kaydedilip kaydedilmeyeceğini belirtir.

- **extractAttributes**:
  - _Tip_: `string[]`
  - _Varsayılan_: `undefined`
  - _Açıklama_: Yerleşik `title`, `description`, `placeholder`, `alt`, `aria-label` ve `label` özniteliklerine ek olarak her öğede çıkarılan öznitelikler. React, Vue ve Svelte bileşenleri için geçerlidir.
  - _Örnek_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tip_: `boolean`
  - _Varsayılan_: `false`
  - _Açıklama_: Bileşenlerin düzyazı benzeri dize prop'larını da çıkarır; örneğin `<SettingsRow hint="Shown in the sidebar" />`.
  - _Not_: Yalnızca büyük harfle başlayan öğelere (`SettingsRow`, `Menu.Item`) ve iki veya daha fazla kelimeden oluşan değerlere uygulanır. Tanımlayıcı ve stil prop'ları asla çıkarılmaz: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tip_: `boolean`
  - _Varsayılan_: `true`
  - _Açıklama_: Kaynak kodu, derleyici yapılandırması ve içerik bildirimi son build'den bu yana değişmemiş bir bileşenin çıkarımını yeniden kullanır; böylece ikinci bir build aynı bileşenleri yeniden çıkarmaz. Sonuçlar `.intlayer/cache/compiler` içinde saklanır.
  - _Not_: Bir bileşeni veya çıkarıldığı içerik dosyasını düzenlemek yalnızca o bileşeni yeniden çıkarır. Her build'de tüm bileşenleri çıkarmak için `false` olarak ayarlayın.

### Çıkarılan öznitelikler

JSX, Vue ve Svelte şablonlarında derleyici, her öğedeki şu özniteliklerin dize değerini çıkarır: `title`, `description`, `placeholder`, `alt`, `aria-label` ve `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Daha fazla öznitelik eklemek için `compiler.extractAttributes` kullanın veya derleyicinin bileşenlerinizin düzyazı benzeri prop'larını seçmesi için `compiler.extractComponentProps` seçeneğini kullanın. Tek bir değeri sözlüğün dışında tutmak için onu `intlayer-ignore-next-line` ile işaretleyin (aşağıya bakın).

### Modül düzeyinde tanımlanan dizeler

Bir bileşenin dışında tanımlanan dizeler (bir sabit, bir yapılandırma dizisi) modül yüklendiğinde okunur. Derleyici bunun yerine sözlüklerini her erişimde okur, böylece dil değişimini takip ederler:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Derlenmiş hali:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Nesne özellikleri getter'a dönüşür ve fonksiyonlar sözlüğü çağrıldıklarında okur. `const LABEL = "Theme"` veya bir dizi içindeki bir dize gibi modül düzeyinde bir kez hesaplanan bir değer, o anki dili korur. Build bu dizeleri bir uyarıda listeler. Dili takip etmeleri için onları bir bileşene, bir fonksiyona veya bir nesne özelliğine taşıyın.

### Metinleri çıkarma işleminden hariç tutma

Derleyici, kullanıcıya görünen metin gibi duran her dizeyi çıkarır; `Save`, `Settings` veya `Counter` gibi tek kelimeler de buna dahildir. Bir etiketi özel isimden veya marka adından ayıramaz, bu yüzden bunları bir yorum direktifiyle işaretleyin:

- `intlayer-ignore-next-line`: sonraki satırdaki dizeleri atlar. Bir JSX, Vue veya Svelte öğesinin üstüne konduğunda öğenin metnini ve özniteliklerini de atlar.
- `intlayer-ignore-line`: kendi satırındaki dizeleri atlar.
- `intlayer-ignore-file`: tüm dosyayı atlar. Dosyanın en üstüne yerleştirin.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Vue, Svelte ve Angular şablonlarında bir HTML yorumu kullanın: `<!-- intlayer-ignore-next-line -->`. Pug şablonunda `//- intlayer-ignore-next-line` kullanın.

[VS Code uzantısı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) bu yorumları sizin yerinize yazar: kodun içine yazılmış metin içeren her satır, React, Vue, Svelte ve Angular dosyalarında `Extract · Ignore` ile biter.

- [VS Code uzantısı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

`translate="no"` ile işaretlenen bir öğe, JSX, Vue, Svelte ve Angular şablonlarında metnini ve niteliklerini olduğu gibi korur:

```html
<span translate="no">Intlayer</span>
```

`intlayer/no-raw-text` ESLint kuralı aynı direktifleri okur, bu nedenle atlanan dizeler raporlanmaz.

### Eksik çevirileri doldur

Intlayer, eksik çevirileri doldurmanıza yardımcı olacak bir CLI aracı sağlar. Kodunuzdaki eksik çevirileri test etmek ve doldurmak için `intlayer` komutunu kullanabilirsiniz.

```bash packageManager="npm"
npx intlayer test         # Eksik çeviri olup olmadığını test et
```

```bash packageManager="yarn"
yarn intlayer test         # Eksik çeviri olup olmadığını test et
```

```bash packageManager="pnpm"
pnpm intlayer test         # Eksik çeviri olup olmadığını test et
```

```bash packageManager="bun"
bun x intlayer test         # Eksik çeviri olup olmadığını test et
```

```bash packageManager="npm"
npx intlayer fill         # Eksik çevirileri doldur
```

```bash packageManager="yarn"
yarn intlayer fill         # Eksik çevirileri doldur
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Eksik çevirileri doldur
```

```bash packageManager="bun"
bun x intlayer fill         # Eksik çevirileri doldur
```

### Çıkarma

Intlayer, kodunuzdan içerik çıkarmak için bir CLI aracı sağlar. Kodunuzdaki içeriği çıkarmak için `intlayer extract` komutunu kullanabilirsiniz.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Bir Angular projesinde `intlayer extract`, her bileşeni şablonuyla birlikte yeniden yazar; şablon satır içi (`template`) ya da `templateUrl` dosyasında olabilir. Sınıf içeriğini bir signal alanı üzerinden okur, `content = useIntlayer('key')`: şablonda `content().title`, metotlarda `this.content().title.value`. Bir metin alanı, dili izlemesi için getter olur; kodun yeniden atadığı bir alan, oluşturulduğu dilin metnini korur.

### CI'da kontrol

`intlayer extract --check` tüm bileşenleri bellekte çıkarır ve hiçbir şey yazmaz. Bir metin sözlüğünde eksikse (build sırasında çıkarma) veya bir bileşen hâlâ çıkarılacak metin içeriyorsa (`compiler.saveComponents`) 1 koduyla sonlanır.

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Daha fazla ayrıntı için [CLI belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) bakın.

- [CLI belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
