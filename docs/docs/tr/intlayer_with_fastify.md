---
createdAt: 2025-12-30
updatedAt: 2026-12-23
priority: 9
title: "Fastify i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Fastify'da Intlayer kurulumu: eklentiyle her istekte locale algılama, API yanıtlarını ve hata mesajlarını çevirme, uçtan uca tip güvenliği."
keywords:
  - Uluslararasılaştırma
  - Belgeler
  - Intlayer
  - Fastify
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - fastify
applicationTemplate: https://github.com/aymericzip/intlayer-fastify-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 7.6.0
    date: 2025-12-31
    changes: "init komutu eklendi"
author: aymericzip
---

# Intlayer Kullanarak Fastify Backend Web Sitenizi Çevirin

`fastify-intlayer`, Fastify için bir uluslararasılaştırma (i18n) plugin'idir. Backend yanıtlarınızı istemcinin tercihlerine göre yerelleştirir.

> GitHub'daki [paket uygulamasını inceleyin](https://github.com/aymericzip/intlayer/tree/main/packages/fastify-intlayer).

## Pratik Kullanım Durumları

- **Backend Hatalarını Kullanıcının Dilinde Görüntüleme**: Kullanıcının ana dilindeki hata mesajları daha kolay anlaşılır ve daha az sinir bozucudur; özellikle front-end toast veya modal'larında gösterilen dinamik mesajlar.
- **Çok Dilli İçeriği Alma**: Bir e-ticaret sitesinin veya CMS'in ürün açıklamaları ve makaleleri gibi veritabanı içeriklerini birden fazla dilde sunun.
- **Çok Dilli E-postalar Gönderme**: Alıcının dilinde gönderilen işlemsel e-postalar, pazarlama kampanyaları ve bildirimler etkileşimi ve etkinliği artırır.
- **Çok Dilli Push Bildirimleri**: Mobilde, kullanıcının tercih ettiği dildeki push bildirimleri daha alakalı ve harekete geçirici olur; bu da etkileşime ve elde tutmaya yardımcı olur.
- **Diğer İletişimler**: SMS'ler, sistem uyarıları ve arayüz güncellemeleri kullanıcının dilinde daha anlaşılırdır.

Backend'i uluslararasılaştırmak kültürel farklılıklara saygı gösterir ve hizmetlerinizin küresel pazarlara ölçeklenmesine yardımcı olur.

## Başlarken

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-fastify-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı nasıl uluslararasılaştırırsınız?"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

GitHub'daki [Uygulama Şablonu](https://github.com/aymericzip/intlayer-fastify-template)'nu inceleyin.

### `intlayer init` ile hızlı kurulum

Projenizin kök dizininde `init` komutunu çalıştırın:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Komut Fastify ve paket yöneticinizi algılar, ardından:

- Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- Intlayer plugin'ini sunucunuzun giriş dosyasına kaydeder (`fastify.register(intlayer)`)
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız aşağıdaki kurulum ve yapılandırma tamamlanmıştır: oluşturulan dosyaları kontrol edin ve locale'lerinizi `intlayer.config.ts` dosyasına ekleyin.

### Kurulum

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer fastify-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer fastify-intlayer
```

```bash packageManager="yarn"
yarn add intlayer fastify-intlayer
```

```bash packageManager="bun"
bun add intlayer fastify-intlayer
```

### Kurulum

Proje kök dizininde bir `intlayer.config.ts` oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### İçeriğinizi Tanımlayın

Çevirileri saklamak için içeriğinizi bildirin:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> İçerik bildirimleriniz uygulamanızın herhangi bir yerinde tanımlanabilir: projedeki tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. Nerede aranacaklarını sınırlamak için [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın.

- [içerik bildirim belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

### Fastify Uygulama Kurulumu

Fastify uygulamanızı `fastify-intlayer` kullanacak şekilde kurun:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import Fastify from "fastify";
import { intlayer, t, getDictionary, getIntlayer } from "fastify-intlayer";
import dictionaryExample from "./index.content";

const fastify = Fastify({ logger: true });

// Uluslararasılaştırma eklentisini yükle
await fastify.register(intlayer);

// Rotalar
fastify.get("/t_example", async (_req, reply) => {
  return t({
    en: "Example of returned content in English",
    fr: "Exemple de contenu renvoyé en français",
    "es-ES": "Ejemplo de contenido devuelto en español (España)",
    "es-MX": "Ejemplo de contenido devuelto en español (México)",
  });
});

fastify.get("/getIntlayer_example", async (_req, reply) => {
  return getIntlayer("index").exampleOfContent;
});

fastify.get("/getDictionary_example", async (_req, reply) => {
  return getDictionary(dictionaryExample).exampleOfContent;
});

// Sunucuyu başlat
const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

### Production ortamına dağıtım

Plugin, sunucu başlarken sözlükleri derler; henüz hiç sözlük yoksa ilk istekler derlemenin bitmesini bekler. İçerik bildirimi dosyalarınızı (`.content.*`) sunucuyla birlikte dağıtın.

> Güvenliği sıkılaştırılmış bir container gibi salt okunur dosya sistemlerinde sözlükler her başlangıçta bellekte derlenir. Bu adımı atlamak için image'ı oluştururken `npx intlayer build` komutunu çalıştırın ve `.intlayer` dizinini image'ın içine kopyalayın.

### Uyumluluk

`fastify-intlayer`, şunlarla tam uyumludur:

- React uygulamaları için [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/exports.md)
- Next.js uygulamaları için [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/next-intlayer/exports.md)
- Vite uygulamaları için [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/vite-intlayer/exports.md)

Tarayıcılarda ve API isteklerinde herhangi bir uluslararasılaştırma çözümüyle de çalışır. Eklentinin yerel ayarı algıladığı başlıkları veya çerezleri özelleştirebilirsiniz:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Diğer yapılandırma seçenekleri
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

Varsayılan olarak `fastify-intlayer`, önce `INTLAYER_LOCALE` çerezini, sonra `x-intlayer-locale` başlığını okur, ardından `Accept-Language` başlığına göre seçim yapar.

- [Intlayer yapılandırması (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

### TypeScript'i Yapılandırma

TypeScript'in statik tiplemesi her çeviri anahtarının hesaba katılmasını sağlar; bu da eksik çevirileri azaltır ve bakımı kolaylaştırır.

Otomatik oluşturulan tiplerin (varsayılan olarak `.intlayer/types/` içinde) `tsconfig.json` dosyanıza dahil edildiğinden emin olun:

```json5 fileName="tsconfig.json"
{
  // ... Mevcut TypeScript yapılandırmalarınız
  "include": [
    // ... Mevcut TypeScript yapılandırmalarınız
    ".intlayer/**/*.ts", // Otomatik olarak oluşturulan türleri dahil et
  ],
}
```

![home.content.ts içinde TypeScript hatası: en çevirisi eksik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### VS Code Eklentisi

Resmi **Intlayer VS Code Extension**'ı yükleyin:

- [VS Code Marketplace'ten yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu eklenti şunları sağlar:

- Çeviri anahtarları için **otomatik tamamlama**.
- Eksik çeviriler için **gerçek zamanlı hata algılama**.
- Çevrilmiş içeriğin **satır içi önizlemeleri**.
- Çevirileri kolayca oluşturmak ve güncellemek için **hızlı eylemler**.

- [Intlayer VS Code Extension belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

### Git Yapılandırması

Intlayer'ın oluşturduğu dosyaları Git'e commit etmeyin. `.gitignore` dosyanıza şunu ekleyin:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları yoksay
.intlayer

```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Fastify uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

- **`i18next` Fastify eklentileri**: JSON ad alanlarına dayalı çalışma zamanı kütüphaneleri.
- **`Intlayer`**: Fastify yaşam döngüsü ile optimize edilmiş `fastify-intlayer` eklentisi, tam TypeScript tipleri, AI çeviri ve ön yüzle tek sözlük paylaşımı.

Arka ucu uluslararasılaştırmanın temel nedeni, bir kullanıcının okuduğu metinlerin büyük bir kısmının hiçbir zaman ön yüzden geçmemesidir: API hata mesajları, işlemsel e-postalar, anlık bildirimler, SMS ve PDF dışa aktarımları. Bunlar, oturum başına değil istek başına çözümlenen alıcının diline ihtiyaç duyar.

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)

</Question>
<Question title="i18n Fastify sunucu paket boyutuma ne kadar ekler?">

Çok az. Sözlükler önceden derlenir ve yalnızca bildirdiğiniz yerel ayarlar dahil edilir, bu nedenle açılışta katalog yüklemesi ve istek yolunda dosya okuması yoktur. Bu, paket boyutunun soğuk başlatma süresini belirlediği serverless ve edge dağıtımlarında en çok önem taşır. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md).

- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

</Question>
<Question title="`i18next`'ten handler'larımı yeniden yazmadan geçiş yapabilir miyim?">

Evet, ve iki yol vardır. İçeriği [i18next geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) ile aşamalı olarak taşıyabilirsiniz. Ya da mevcut API'nizi tamamen koruyabilirsiniz: [uyumluluk adaptörleri (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md), `i18next` ile birebir aynı API'yi sunar ancak Intlayer sözlükleriyle beslenir; böylece yalnızca import'lar değişir, handler kodu değişmez.

- [i18next geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [uyumluluk adaptörleri (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` komutunu çalıştırın; Intlayer kaynak dosyalarınızı okur, kullanıcıya dönük dizeleri çıkarır ve her birinin yanına bir `.content` dosyası yazar, böylece dizeleri bir kataloğa tek tek kopyalamak yerine bir diff incelersiniz. Bkz. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Aynı projenin ön uç tarafında [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) daha da ileri gider ve sözlükleri derleme zamanında JSX, TSX, Vue veya Svelte kaynağınızdan üretir; böylece uygulamanın iki yarısı, elle yönetilen hiçbir anahtar olmadan tek bir içerik katmanını paylaşır.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI ajan araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bir bileşenden içerik çıkarın ve komut paletinden veya özel bir Intlayer sekmesinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen her editörde aynı farkındalık: tanıma gitme, tüm referansları bulma, çevrilmiş değerin fareyle üzerine gelindiğinde önizlemesi, anahtar ve alanların otomatik tamamlanması ve bir anahtar hiçbir yerde tanımlanmadığında uyarı. Ayrıca `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer; bu da geçiş sırasında yardımcı olur.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar; böylece asistan tahmin etmek yerine güncel dokümantasyona dayanarak yanıt verir ve `intlayer fill` gibi komutları kendisi çalıştırabilir.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler ile her framework için bir beceri; ajana yönlendirme kurulumunuzu ve içerik düğümü türlerini öğretir.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` doğrudan kodlanmış metinleri işaretler; statik sözlük anahtarları ve kullanılmayan içerik için ek kurallar da vardır.

</Question>
<Question title="Intlayer hangi dilde yanıt vereceğini nasıl bilir?">

`fastify-intlayer` önce `INTLAYER_LOCALE` çerezini veya `x-intlayer-locale` başlığını okur, ardından `Accept-Language` başlığını bildirdiğiniz yerel ayarlarla eşleştirir, gerekirse varsayılan yerel ayarınıza geri döner. Çerez ve başlık adlarını `routing.storage` ile değiştirebilirsiniz; böylece API, tarayıcının bildirdiği dil yerine kullanıcının seçtiği dilde yanıt verir. [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md).

- [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Question>
<Question title="Yerel ayar her istek için izole mi?">

Evet. Eklenti etkin yerel ayarı isteğin kapsamıyla sınırlar, bu nedenle farklı dillerdeki iki eşzamanlı istek hiçbir zaman birbirinin yerel ayarını okumaz. `t()` ve `getIntlayer()` fonksiyonlarını, her fonksiyona bir yerel ayar argümanı geçirmeden bir servis içinden güvenle çağırabilmenizi sağlayan da budur.

</Question>
<Question title="İşlemsel e-postaları alıcının dilinde nasıl gönderirim?">

E-posta içeriğini diğer içerikler gibi bir içerik dosyasında bildirin, ardından istek yerel ayarı yerine alıcının kayıtlı yerel ayarı için `getIntlayer` ile çözümleyin. Bu, dilin kullanıcı kaydına ait olduğu ve başlık okunacak gelen bir isteğin bulunmadığı işler (jobs) ve kuyruklar için önemlidir.

</Question>
<Question title="API hata mesajlarını nasıl yerelleştiririm?">

Mesajı, hatanın oluşturulduğu noktada `t()` ile sarın. Etkin istek yerel ayarı onu çözümler; böylece istemci doğrudan gösterebileceği bir mesaj alır ve ön ucunuzun hata kodları için paralel bir kataloğa ihtiyacı kalmaz.

</Question>
<Question title="Fastify eklenti yaşam döngüsü ve kapsülleme (encapsulation) ile çalışır mı?">

Evet. `fastify-intlayer`, `fastify-plugin` ile sarmalanmıştır, bu nedenle kapsüllemeyi atlar: kaydettiğiniz kapsama ve onun alt kapsamlarına uygulanır. Kök dizinde veya ihtiyaç duyan kapsam içinde, içeriği okuyan rotalardan önce kaydedin.

</Question>
<Question title="Arka uç içeriğini AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın; eksik çevirileri kendi sağlayıcınız ve API anahtarınızla, seçtiğiniz LLM kullanarak tamamlar. Yalnızca dalda değişen içeriği çevirmek için `--git-diff` ekleyin. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer sunucu tarafında çoğulları, cinsiyeti ve enterpolasyonlu değerleri destekliyor mu?">

Evet: [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, enterpolasyonlu değerler için [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md), e-posta gövdeleri için [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) ve sayılar, tarihler ve para birimleri için [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Sunucu tarafında TypeScript otomatik tamamlama alır mıyım?">

Evet. Intlayer sözlüklerinizin tiplerini `.intlayer/types/intlayer.d.ts` içine üretir; bu nedenle var olmayan bir anahtar çalışma zamanında boş bir dize değil, bir derleme hatası olur. Bildirilen bir yerel ayarda içerik eksik olduğunda derlemeyi başarısız kılmak için CI'da `npx intlayer test` çalıştırın.

</Question>
<Question title="Ön uç ve arka uç aynı içeriği paylaşabilir mi?">

Evet, olağan kurulum da budur. `fastify-intlayer`, aynı bildirilen içerik üzerinde `react-intlayer`, `next-intlayer` ve `vite-intlayer` ile birlikte çalışır; böylece hem bir API yanıtında hem de bir sayfada kullanılan bir etiket yalnızca bir kez bildirilir. Bkz. [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md).

- [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md)

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altındadır. Barındırılan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) isteğe bağlı ücretli bir hizmettir ve ayrıca [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [kendi sunucunuzda barındırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
