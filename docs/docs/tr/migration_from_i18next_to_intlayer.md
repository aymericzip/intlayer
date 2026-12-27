---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "i18next'ten Intlayer'a geçiş"
description: "Bir JavaScript veya TypeScript uygulamasını adım adım i18next'ten Intlayer'a taşıyın; hiçbir şeyi bozmamak için @intlayer/i18next adaptörüyle başlayın."
keywords:
  - i18next
  - intlayer
  - geçiş
  - migration
  - uluslararasılaştırma
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# i18next'ten Intlayer'a Geçiş

## Neden i18next'ten Intlayer'a geçmelisiniz?

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle Size)">

JSON dosyalarının tamamını değil, yalnızca her sayfanın ihtiyaç duyduğu içeriği yükleyin. Intlayer, **paket ve sayfa boyutunuzu %50'ye kadar azaltmanıza** yardımcı olur.

</Accordion>
<Accordion header="Sürdürülebilirlik">

Kapsamlandırılmış içerik büyük uygulamalarda **bakımı kolaylaştırır**: tüm içerik codebase'inizi gözden geçirmeden bir özellik klasörünü kopyalayın veya silin. Intlayer ayrıca **tamamen tiplidir**, böylece içeriğiniz doğru kalır.

Intlayer ayrıca i18n ekosistemindeki **en aktif geliştirmeye** sahiptir: hızlı fix'ler, düzenli olarak yeni framework adaptörleri ve production geri bildirimleriyle iyileştirilen bir core API.

</Accordion>
<Accordion header="Yapay Zeka (AI) Ajanları">

İçeriğin bileşenin yanında tutulması, LLM'lerin ihtiyaç duyduğu **bağlamı azaltır**. Eksik çevirileri test eden bir **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)** de AI ajanlarıyla geliştirici deneyimini iyileştirir.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

Seçtiğiniz bir LLM'yi kullanarak, CI/CD süreçlerinizdeki çevirileri kendi AI sağlayıcınızın maliyeti üzerinden otomatikleştirin. Intlayer ayrıca içerik çıkarma işlemini otomatikleştiren bir **derleyici** ve **arka planda çeviriye** yardımcı olmak için bir [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) sunar.

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Büyük JSON dosyalarını bileşenlere bağlamak, performans ve reaktivite sorunlarına yol açabilir. Intlayer, derleme (build) zamanında içeriğin yüklenmesini optimize eder.

</Accordion>
<Accordion header="Geliştirici Olmayanlarla Ölçeklenebilirlik">

**Self-hosted bir [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)**, çevirmenlerin, metin yazarlarının ve ekip arkadaşlarının çok dilli içeriği **gerçek zamanlı** yönetmesini sağlar. İçerik yerelde, uzakta veya her ikisinde saklanabilir.

- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Geçiş Stratejileri

`i18next`'ten Intlayer'a geçiş yapmak için birbirini tamamlayan iki strateji vardır:

1. **Uyumluluk Adaptörü (Mevcut uygulamalar için önerilir)**: `@intlayer/i18next` paketini kurun. Bu paket, arka planda tüm çeviri işini Intlayer'a devrederek `i18next` ile **tamamen aynı API'yi** sunar. Mevcut `i18next.t()`, `i18next.changeLanguage()` ve `createInstance()` çağrılarınız dokunulmadan kalır; değişen tek şey içe aktarma yolu ve başlatma (initialization) ayarlarıdır.

2. **Tam Geçiş**: `i18next` API'lerini kademeli olarak Intlayer'ın yerel (native) araçlarıyla değiştirin ve içeriğinizi bileşenlerinizin yanındaki `.content.ts` dosyalarında tutun (colocate).

Bu kılavuz, öncelikle **Strateji 1'i** (doğrudan eklenebilir uyumluluk adaptörü) kapsar ve ardından isteğe bağlı tam geçişten bahseder.

## İçindekiler

<TOC/>

## Hızlı Geçiş

Aşağıdaki adımlar, mevcut `i18next` uygulamanızı herhangi bir kod değişikliği yapmadan Intlayer üzerinde çalıştırmak için gereken minimum işlemlerdir.

<Steps>
<Step number={1} title="`intlayer init` ile hızlı kurulum">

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

Komut `i18next` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/i18next` adaptörünü kurar
- `i18next` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `i18nextVitePlugin` öğesini `vite.config.ts` dosyasına ekler
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: hızlı geçişi bitirmek için oluşturulan dosyaları kontrol edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Temel Intlayer paketi ile uyumluluk adaptörünü kurun:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> `i18next` paketini kurulu bırakın: adaptör onu peer dependency olarak listeler ve tiplerini kullanır (`devDependencies` yeterlidir).

</Step>
<Step number={3} title="Intlayer'ı Yapılandırın">

`intlayer init` komutu başlangıç bir `intlayer.config.ts` oluşturur. Mevcut locale'lerinize uyacak şekilde güncelleyin ve bir içerik kuralını mesaj dosyalarınıza yönlendirin:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Mevcut diğer dillerinizi (locales) buraya ekleyin
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // i18next yer tutucu sentaksıyla eşleşir: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`**, bir locale'i proje kökünden JSON dosyasının yoluna eşler. Intlayer geliştirme sırasında bu dosyaları izler. `format: 'i18next'` seçeneği `{{name}}` gibi yer tutucuların doğru ayrıştırılmasını sağlar.

</Step>
<Step number={4} title="Paketleyici (Bundler) Alias'ını Güncelleyin (Opsiyonel)">

Bir bundler (Vite, Webpack, esbuild) kullanıyorsanız, `import ... from 'i18next'` komutunun otomatik olarak `@intlayer/i18next` adresine çözümlenmesini sağlayan bir modül takma adı (alias) enjekte edebilirsiniz. Bu, kod tabanınızdaki içe aktarma yollarını manuel olarak değiştirme zorunluluğunu ortadan kaldırır.

**Vite İçin:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()`, `vite-intlayer` altındaki normal `intlayer()` eklentisini sarmalar ve `i18next` → `@intlayer/i18next` alias'ını otomatik olarak ekler. Düzenli `intlayer()` `vite-intlayer` eklentisini kullanmak sözlükleri derler ancak alias **eklemez**; bu durumda içe aktarmaları manuel olarak `@intlayer/i18next` olarak yeniden adlandırmanız gerekir (sonraki adıma bakın).

</Step>

</Steps>

Hızlı geçiş bu kadar. Uygulamanız artık `i18next` içe aktarmalarınız ve API'nizi olduğu gibi koruyarak Intlayer üzerinde çalışmaktadır.

## Tam Geçiş

Aşağıdaki adımlar isteğe bağlıdır ve kademeli olarak yapılabilir. Bunlar, görsel editör, Intlayer Studio, türetilmiş (typed) içerik dosyaları, AI çeviri otomasyonu gibi Intlayer özelliklerinin tam kapsamlı kullanımını sağlar.

<Steps>
<Step number={5} title="İçe Aktarmaları Açıkça Yeniden Adlandırın (İsteğe Bağlı)" isOptional={true}>

Bağımlılığı kaynak dosyalarınızda açık tutmayı veya içe aktarma alias'ı oluşturan bir bundler eklentisi kullanmamayı tercih ederseniz, içe aktarma yollarını manuel olarak yeniden adlandırabilirsiniz:

| Öncesi                                     | Sonrası                                              |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Bunlar **doğrudan değişimlerdir**; fonksiyon çağırma şeklinizde, parametrelerde veya dönüş türlerinde değişiklik gerekmez.

</Step>
<Step number={6} title="AI Çeviri Otomasyonunu Etkinleştirin" isOptional={true}>

Intlayer yapılandırıldığında, eksik çevirileri otomatik olarak doldurmak için CLI'yı kullanabilirsiniz:

```bash packageManager="npm"
# Eksik çevirileri test et (CI'a ekleyin)
npx intlayer test

# Eksik çevirileri AI kullanarak doldur
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

AI yapılandırmanızı `intlayer.config.ts` dosyasına ekleyin:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Mevcut tüm seçenekleri incelemek için [Intlayer CLI Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) göz atın.

- [Intlayer CLI Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

</Step>

</Steps>

## Geçişten Sonra Silinebilecekler

Uyumluluk adaptörü kullanılmaya başlandığında, aşağıdaki standart `i18next` tekrarlayan kodları (boilerplate) kaldırılabilir:

| Dosya / Desen                         | Neden artık gerekli değil?                                                                                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `i18next.init()` çağrıları            | Intlayer her şeyi otomatik olarak başlatır; çalışma zamanında (runtime) bir yükleme adımı yoktur. `defaultNS` veya `interpolation` gibi seçenekler ayarlayan çağrıyı koruyun: adaptör bunları uygular. |
| `i18next.use(...)`                    | Intlayer, i18next eklentilerini, arka uçlarını veya dil tespit edicilerini kullanmaz.                                                                                                                  |
| JSON dil paketleri (`locales/*.json`) | JSON paketlerine yalnızca içerik kuralı onları okuduğu sürece ihtiyacınız vardır. `.content.ts` dosyalarına geçtikten sonra JSON klasörünü silebilirsiniz.                                             |

Ayrıca Intlayer, codebase'inizdeki **tüm `.content.ts` ve `.content.json` dosyalarını bulur** (`node_modules` ve build çıktıları dışında projenin her yerinde). `my-component.content.ts` dosyasını `my-component.ts` yanına koyun, build sırasında algılanır: yapılandırma, import, kayıt veya merkezi index gerekmez.

## TypeScript Kurulumu

Intlayer, çeviri anahtarlarınız için kapsamlı TypeScript IntelliSense'i (otomatik tamamlama) sağlamak için modül genişletme (module augmentation) özelliğini kullanır. `tsconfig.json` dosyanızın otomatik oluşturulan türleri içerdiğinden emin olun:

```json5 fileName="tsconfig.json"
{
  // ... Mevcut TypeScript yapılandırmalarınız
  "include": [
    // ... Mevcut TypeScript yapılandırmalarınız
    ".intlayer/**/*.ts", // Otomatik oluşturulan türleri içeriğe dahil edin
  ],
}
```

## Git Yapılandırması

Intlayer tarafından oluşturulan dizini `.gitignore` dosyanıza ekleyin:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları yoksay
.intlayer
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Migration'dan sonra i18next-browser-languagedetector ve i18next-http-backend'in yerini ne alır?">

HTTP üzerinden hiçbir şey yüklenmesi gerekmez: Intlayer dictionary'lerinizi build zamanında derler. Dil algılama farklıdır. `@intlayer/i18next` instance'ı `lng` ile veya `defaultLocale`'inizle başlar ve bir algılayıcı çalıştırmaz. Ziyaretçinin locale'ini kendiniz okuyup `i18next.changeLanguage()`'e verin.

</Question>

<Question title="Migration'dan sonra i18next.init()'e verilen resources neden yok sayılıyor?">

Adapter mesajları derlenmiş Intlayer dictionary'lerinden okur, bu yüzden `init()` veya `createInstance()`'a verilen `resources` yok sayılır ve bir uyarı yazdırılır. `resources`'ı besleyen JSON dosyalarını bir content rule ile gösterin, sonra seçeneği kaldırın. `init()` çağrısının `defaultNS` veya `interpolation` gibi geri kalanını koruyun.

</Question>

<Question title="i18next namespace'leri Intlayer dictionary'lerine nasıl karşılık gelir?">

Bir namespace bir dictionary olur, yani `t('common:title')`, `common` dictionary'sinin `title` alanını okur. Namespace başına tek dosyada `./src/locales/{{locale}}/{{key}}.json` gibi bir yol kullanın. Tüm namespace'ler locale başına tek bir dosyanın ilk seviye key'leriyse `splitKeys: true`'yu koruyun. [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) sayfasına bakın.

</Question>

<Question title="Node.js backend'ini bundler olmadan i18next'ten migrate edebilir miyim?">

Evet. Import'ları alias'layacak bir bundler yoktur, bu yüzden server dosyalarınızda `from 'i18next'`'i `from '@intlayer/i18next'` olarak yeniden adlandırın ve dictionary'ler var olsun diye sunucuyu başlatmadan önce `npx intlayer build` çalıştırın. İstek handler'larında `i18next.getFixedT(locale)` dili tek bir isteğe sınırlı tutar.

</Question>

</FAQ>

## Daha Fazlasını Keşfedin

- [Intlayer Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
