---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 9
title: "NestJS i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "NestJS'te Intlayer kurulumu: her istekte locale algılama, controller yanıtlarını ve doğrulama mesajlarını çevirme, tip güvenliği."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - NestJS
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - nest
author:
  name: AydinTheFirst
  github: AydinTheFirst
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init komutu ekle"
  - version: 5.8.0
    date: 2025-09-09
    changes: "İlk doküman"
---

# Intlayer Kullanarak Nest Backend Web Sitenizi Çevirme

`express-intlayer`, Express için bir uluslararasılaştırma (i18n) middleware'idir. Backend yanıtlarınızı istemcinin tercihlerine göre yerelleştirir. NestJS, Express üzerine kurulu olduğundan onu NestJS uygulamanızda kullanabilirsiniz.

Pratik Kullanım Senaryoları

- **Arka Uç Hatalarını Kullanıcının Dilinde Göstermek**: Kullanıcının ana dilindeki hata mesajları daha kolay anlaşılır ve daha az sinir bozucudur; özellikle front-end toast veya modal'larında gösterilen dinamik mesajlar.

- **Çok Dilli İçerik Alma**: Bir e-ticaret sitesinin veya CMS'in ürün açıklamaları ve makaleleri gibi veritabanı içeriklerini birden fazla dilde sunun.

- **Çok Dilli E-postalar Gönderme**: Alıcının dilinde gönderilen işlemsel e-postalar, pazarlama kampanyaları ve bildirimler etkileşimi ve etkinliği artırır.

- **Çok Dilli Push Bildirimleri**: Mobilde, kullanıcının tercih ettiği dildeki push bildirimleri daha alakalı ve harekete geçirici olur; bu da etkileşime ve elde tutmaya yardımcı olur.

- **Diğer İletişimler**: SMS'ler, sistem uyarıları ve arayüz güncellemeleri kullanıcının dilinde daha anlaşılırdır.

Backend'i uluslararasılaştırmak kültürel farklılıklara saygı gösterir ve hizmetlerinizin küresel pazarlara ölçeklenmesine yardımcı olur.

## Başlarken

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

Komut NestJS ve paket yöneticinizi algılar, ardından:

- Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- Intlayer middleware'ini `src/main.ts` dosyasına kaydeder (`app.use(intlayer())`)
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız aşağıdaki kurulum ve yapılandırma tamamlanmıştır: oluşturulan dosyaları kontrol edin ve locale'lerinizi `intlayer.config.ts` dosyasına ekleyin.

### Kurulum

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer express-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer express-intlayer
```

```bash packageManager="yarn"
yarn add intlayer express-intlayer
```

```bash packageManager="bun"
bun add intlayer express-intlayer
```

### tsconfig.json'u Yapılandırın

Intlayer'ı TypeScript ile kullanmak için `tsconfig.json` dosyanızda `module` ve `moduleResolution` değerlerini `nodenext` yaparak ES modüllerini etkinleştirin:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    module: "nodenext",
    moduleResolution: "nodenext",
    // ... diğer seçenekler
  },
}
```

### Kurulum

Proje kök dizininde bir `intlayer.config.ts` oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### İçeriğinizi Bildirin

Çevirileri saklamak için içeriğinizi bildirin:

```typescript fileName="src/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  content: {
    greet: t({
      en: "Hello World!",
      fr: "Bonjour le monde !",
      es: "¡Hola Mundo!",
    }),
  },
};

export default appContent;
```

> İçerik bildirimleriniz uygulamanızın herhangi bir yerinde tanımlanabilir: projedeki tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. Nerede aranacaklarını sınırlamak için [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın.

> Daha fazla detay için [içerik bildirim dokümantasyonuna](/doc/concept/content) bakın.

### Express Middleware Kurulumu

Uluslararasılaştırmayı yönetmek için `express-intlayer` middleware'ini NestJS uygulamanıza entegre edin:

```typescript fileName="src/app.module.ts" codeFormat="typescript"
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { intlayer } from "express-intlayer";

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(intlayer()).forRoutes("*"); // Tüm yollara uygula
  }
}
```

### Hizmetlerinizde veya Denetleyicilerinizde Çevirileri Kullanın

Artık hizmetlerinizde veya denetleyicilerinizde çevirilere erişmek için `getIntlayer` fonksiyonunu kullanabilirsiniz:

```typescript fileName="src/app.service.ts" codeFormat="typescript"
import { Injectable } from "@nestjs/common";
import { getIntlayer } from "express-intlayer";

@Injectable()
export class AppService {
  getHello(): string {
    return getIntlayer("app").greet;
  }
}
```

### Production ortamına dağıtım

Middleware, sunucu başlarken sözlükleri derler; henüz hiç sözlük yoksa ilk istekler derlemenin bitmesini bekler. İçerik bildirimi dosyalarınızı (`.content.*`) sunucuyla birlikte dağıtın.

> Güvenliği sıkılaştırılmış bir container gibi salt okunur dosya sistemlerinde sözlükler her başlangıçta bellekte derlenir. Bu adımı atlamak için image'ı oluştururken `npx intlayer build` komutunu çalıştırın ve `.intlayer` dizinini image'ın içine kopyalayın.

### Uyumluluk

`express-intlayer` tamamen uyumludur:

- [`react-intlayer`](/doc/packages/react-intlayer)
- [`next-intlayer`](/doc/packages/next-intlayer)
- [`vite-intlayer`](/doc/packages/vite-intlayer)

Tarayıcılarda ve API isteklerinde herhangi bir uluslararasılaştırma çözümüyle de çalışır. Middleware'in yerel ayarı algıladığı başlıkları veya çerezleri özelleştirebilirsiniz:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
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

Varsayılan olarak `express-intlayer`, önce `INTLAYER_LOCALE` çerezini, sonra `x-intlayer-locale` başlığını okur, ardından `Accept-Language` başlığına göre seçim yapar.

> Yapılandırma ve gelişmiş konular hakkında daha fazla bilgi için [dokümantasyonumuzu](/doc/concept/configuration) ziyaret edin.

### TypeScript'i Yapılandırın

TypeScript'in statik tiplemesi her çeviri anahtarının hesaba katılmasını sağlar; bu da eksik çevirileri azaltır ve bakımı kolaylaştırır.

<Columns>
  <Column>

![Editörde sözlük içeriğinin otomatik tamamlanması](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![home.content.ts içinde TypeScript hatası: en çevirisi eksik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Otomatik oluşturulan tiplerin (varsayılan olarak `.intlayer/types/` içinde) `tsconfig.json` dosyanıza dahil edildiğinden emin olun:

```json5 fileName="tsconfig.json"
{
  // ... Mevcut TypeScript yapılandırmalarınız
  include: [
    // ... Mevcut TypeScript yapılandırmalarınız
    ".intlayer/**/*.ts", // Otomatik oluşturulan türleri dahil et
  ],
}
```

### VS Code Uzantısı

Resmi **Intlayer VS Code Extension**'ı yükleyin:

- [VS Code Marketplace'ten yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu uzantı şunları sağlar:

- Çeviri anahtarları için **Otomatik tamamlama**.
- Eksik çeviriler için **Gerçek zamanlı hata algılama**.
- Çevrilmiş içeriğin **Satır içi önizlemeleri**.
- Çevirileri kolayca oluşturmak ve güncellemek için **Hızlı eylemler**.

- [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

### Git Yapılandırması

Intlayer'ın oluşturduğu dosyaları Git'e commit etmeyin. `.gitignore` dosyanıza şunu ekleyin:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları yok say
.intlayer
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="NestJS uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

- **`nestjs-i18n`**: popüler NestJS modülü, JSON ve YAML dosyaları kullanır.
- **`Intlayer`**: bağımlılık enjeksiyonu (DI) ve interceptor mimarisine tam uyumlu, derleme zamanında tiplenen, AI çevirili ve ön yüzle ortak sözlük paylaşan modern çözüm.

Arka ucu uluslararasılaştırmanın temel nedeni, bir kullanıcının okuduğu metinlerin büyük bir kısmının hiçbir zaman ön yüzden geçmemesidir: API hata mesajları, işlemsel e-postalar, anlık bildirimler, SMS ve PDF dışa aktarımları. Bunlar, oturum başına değil istek başına çözümlenen alıcının diline ihtiyaç duyar.

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)

</Question>
<Question title="i18n NestJS sunucu paket boyutuma ne kadar ekler?">

Geleneksel JSON kataloglarına kıyasla çok daha az. Intlayer derleyicisi derleme zamanında optimize eder ve sunucu tarafında her istek için tüm sözlükleri bellekten tekrar ayrıştırmaz, böylece bellek ayak izi ve soğuk başlatma süreleri minimumda kalır. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md).

- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

</Question>
<Question title="Handler'larımı yeniden yazmadan `i18next`'ten geçiş yapabilir miyim?">

Evet, ve iki yol var. İçeriği [i18next geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) ile kademeli olarak taşıyabilirsiniz. Ya da mevcut API'nizi tamamen koruyabilirsiniz: [compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) `i18next` ile birebir aynı API'yi sunar, ancak Intlayer sözlükleri tarafından beslenir; böylece yalnızca import'lar değişir, handler kodu değişmez.

- [i18next geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` komutunu çalıştırın; Intlayer kaynak dosyalarınızı okur, kullanıcıya dönük dizeleri çıkarır ve her birinin yanına bir `.content` dosyası yazar, böylece dizeleri tek tek kopyalamak yerine bir diff incelersiniz. Bkz. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Tam otomatik bir süreç için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) derleme sırasında aynı işlemi yapar ve sözlükleri her değişiklikte otomatik üretir.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir anahtardan onu tanımlayan içerik dosyasına atlayın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler.

</Question>
<Question title="Intlayer hangi dilde yanıt vereceğini nasıl bilir?">

`express-intlayer` önce `INTLAYER_LOCALE` çerezini veya `x-intlayer-locale` başlığını okur, ardından `Accept-Language` başlığını bildirdiğiniz yerel ayarlarla eşleştirir, gerekirse varsayılan yerel ayarınıza geri döner. Çerez ve başlık adlarını `routing.storage` ile değiştirebilirsiniz; böylece API, tarayıcının bildirdiği dil yerine kullanıcının seçtiği dilde yanıt verir. [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md).

- [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Question>
<Question title="Intlayer istek işlemeyi yavaşlatır mı?">

Hayır. Dil algılama hafif bir middleware içinde gerçekleştirilir (çerez, sorgu veya Accept-Language başlığı taranır). Sözlükler derleme zamanında derlenip bellekte hazır tutulduğundan, istek anında disk okuması veya şablon ayrıştırması yapılmaz.

</Question>
<Question title="Hata yanıtlarını, e-postaları ve push bildirimlerini nasıl yerelleştiririm?">

İstek bağlamındaki yerel dil bilgisine göre `getIntlayer` veya `t()` fonksiyonunu çağırarak. Kullanıcının tercih ettiği dil profilde veya veritabanında saklanıyorsa, istek dışı arka plan işlerinde de hedef yerel açıkça fonksiyona iletilebilir.

</Question>
<Question title="Intlayer NestJS bağımlılık enjeksiyonu (DI) ile nasıl çalışır?">

Intlayer servisleri veya interceptor'ları NestJS IoC konteynerine enjekte edilebilir, böylece denetleyicilerinizde (controllers) ve sağlayıcılarınızda (providers) yerel dili kolayca yönetebilirsiniz.

</Question>
<Question title="NestJS DTO doğrulama mesajlarını yerelleştirebilir miyim?">

Evet. `class-validator` özel dekoratörlerinde veya exception filter'larında Intlayer `t()` veya `getIntlayer()` işlevini çağırarak hata mesajlarını yerelleştirebilirsiniz.

</Question>
<Question title="Uygulamayı AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın. Eksik çevirileri seçtiğiniz LLM ile kendi sağlayıcınız ve API anahtarınızı kullanarak tamamlar ve `--git-diff` işlemi daldaki değişikliklerle sınırlar. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer çoğulları, cinsiyeti ve zengin metni (rich text) destekliyor mu?">

Evet: [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md) ve [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Intlayer'da Markdown içeriği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Sunucuda TypeScript otomatik tamamlama alır mıyım?">

Evet. Intlayer sözlüklerinizin tiplerini `.intlayer/types/intlayer.d.ts` içine üretir, bu nedenle var olmayan bir anahtar çalışma zamanında boş bir string yerine derleme hatası olur. Bildirilen bir dilde içerik eksik olduğunda build'i başarısız kılmak için CI'da `npx intlayer test` çalıştırın.

</Question>
<Question title="Frontend ve backend aynı içeriği paylaşabilir mi?">

Evet, ve olağan kurulum budur. `express-intlayer`, aynı bildirilmiş içerik üzerinde `react-intlayer`, `next-intlayer` ve `vite-intlayer` ile birlikte çalışır; böylece hem bir API yanıtında hem de bir sayfada kullanılan bir etiket yalnızca bir kez bildirilir. Bkz. [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md).

- [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md)

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altında. Barındırılan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md), [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) olarak da kurulabilen isteğe bağlı ücretli bir hizmettir.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
