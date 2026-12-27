---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-i18next'ten Intlayer'a geçiş"
description: "Bir Next.js uygulamasını adım adım next-i18next'ten Intlayer'a taşıyın; hiçbir şeyi bozmamak için @intlayer/next-i18next adaptörüyle başlayın."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - geçiş
  - migration
  - uluslararasılaştırma
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-i18next'ten Intlayer'a Geçiş

## Neden next-i18next'ten Intlayer'a geçmelisiniz?

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle Size)">

JSON dosyalarının tamamını değil, yalnızca her sayfanın ihtiyaç duyduğu içeriği yükleyin. Statik bir Next.js build'inde `next-intlayer` kütüphanesi gzip ile **5,2 KiB**, `next-i18next` ise 21,3 KiB ağırlığındadır ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)).

![Statik bir Next.js build'inde gzip'li kütüphane boyutu: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

`next-i18next`, `react-i18next` ve `i18next` üzerine kurulu olduğundan, Intlayer'a geçiş için birbirini tamamlayan iki strateji vardır:

1. **Uyumluluk Adaptörü (Mevcut uygulamalar için önerilir)**: `@intlayer/next-i18next`, `@intlayer/react-i18next` ve `@intlayer/i18next` paketlerini kurun. Bu paketler arka planda tüm çeviri işlerini Intlayer'a devrederek eskisi ile **tam olarak aynı API'leri** sunar. Mevcut `useTranslation`, `appWithTranslation`, `serverSideTranslations` çağrılarınız ve Next.js Sayfa Yönlendirici (Pages Router) yapılarınız dokunulmadan kalır; değişen tek şey kurulum ve yapılandırma şeklidir.

2. **Tam Geçiş**: `next-i18next` API'lerini kademeli olarak Intlayer'ın yerel (native) kancalarıyla (`useIntlayer`) değiştirin ve içeriğinizi bileşenlerinizin yanındaki `.content.ts` dosyalarında tutun (colocate).

Bu kılavuz, öncelikle **Strateji 1'i** (doğrudan eklenebilir uyumluluk adaptörü) kapsar ve ardından isteğe bağlı tam geçişten bahseder.

## İçindekiler

<TOC/>

## Hızlı Geçiş

Aşağıdaki adımlar, mevcut Next.js (Pages Router) uygulamanızı hiçbir sayfa veya bileşen kodunu değiştirmeden Intlayer üzerinde çalıştırmak için gereken minimum işlemlerdir.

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

Komut `next-i18next` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/next-i18next`, `@intlayer/react-i18next` ve `@intlayer/i18next` adaptörlerini kurar
- `next-i18next` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `next.config.ts` dosyasını adaptör plugin'i ile sarar
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: hızlı geçişi bitirmek için oluşturulan dosyaları kontrol edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Temel Intlayer paketlerini ve uyumluluk adaptörlerini kurun:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> `next-i18next`, `react-i18next` ve `i18next` paketlerini kurulu bırakın: adaptörler onları peer dependency olarak listeler ve tiplerini kullanır (`devDependencies` yeterlidir).

</Step>
<Step number={3} title="Intlayer'ı Yapılandırın">

`intlayer init` komutu başlangıç bir `intlayer.config.ts` oluşturur. Mevcut locale'lerinize uyacak şekilde güncelleyin ve bir içerik kuralını `next-i18next` mesaj dosyalarınıza (genellikle `public/locales` içinde) yönlendirin:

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`**, bir locale'i ve bir namespace'i (`key`) proje kökünden JSON dosyalarının yoluna eşler. Intlayer geliştirme sırasında bu dosyaları izler. `format: 'i18next'` seçeneği `next-i18next` yer tutucularının doğru ayrıştırılmasını sağlar.

</Step>
<Step number={4} title="Next.js Yapılandırmanızı Güncelleyin">

Mevcut `next.config.ts` (veya `.js`) dosyanızı `@intlayer/next-i18next/plugin` tarafından sağlanan `createNextI18nPlugin` fonksiyonuyla sarın. Bu sarmalayıcı (wrapper) fonksiyon, `withIntlayer`ı uygular **ve eşzamanlı olarak** `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*` takma adlarını (alias) enjekte eder; böylece `import { useTranslation } from 'next-i18next'` şeklindeki çağrılarınız yapı (build) aşamasında şeffaf bir şekilde yeniden yönlendirilir. Kod tabanınızda hiçbir değişiklik yapmanız gerekmez.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: dilleri yönlendiren yerleşik i18n bloğunu koruyun
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **`next.config.ts`, `i18n` bloğunu içe aktardığı sürece `next-i18next.config.js` dosyasını tutun**: Pages Router dilleri onunla yönlendirir, plugin de dosyadan `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ve `interpolation.escapeValue` değerlerini okur. Sözlük yüklemesi için yapılandırma gerekmez: Intlayer tüm sözlükleri **derleme (build)** zamanında derler.
>
> `next-intlayer/server`'dan saf `withIntlayer` eklentisini mi tercih ediyorsunuz? Bu yöntemi kullanırsanız sözlükler derlenecektir ancak `next-i18next` / `react-i18next` / `i18next` takma adları (aliases) **eklenmeyecektir**; bu durumda içe aktarmaları `@intlayer/*` şeklinde manuel olarak yeniden adlandırmanız gerekecektir (Adım 5'e bakın).

</Step>

</Steps>

Hızlı geçiş bu kadar. Next.js uygulamanız artık, `useTranslation`, `serverSideTranslations` ve `appWithTranslation` çağrılarınızı olduğu gibi koruyarak Intlayer üzerinde çalışmaktadır.

> **Tipli çeviri anahtarları.** Sözlükleriniz derlendiğinde, içeriğinize göre tiplenmeleri için `useTranslation` öğesini `@intlayer/next-i18next` paketinden ve i18next örneğinizi (`getFixedT` için) `@intlayer/i18next` paketinden içe aktarın (bkz. 5. adım): IDE'niz anahtarları tamamlar, geçersiz yollar build sırasında TypeScript hatası verir. Değiştirilmeyen `next-i18next` / `react-i18next` / `i18next` import'ları orijinal kütüphanenin tiplerini korur. Başka bir kurulum gerekmez.
>
> ```tsx
> // Pages Router, 'about' kayıtlı bir sözlük isim alanıdır (namespace)
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ otomatik tamamlandı
> t("does.not.exist"); // ✗ TypeScript Hatası
>
> // getStaticProps / getServerSideProps (i18next örneği)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tür güvenli
> ```

## Tam Geçiş

Aşağıdaki adımlar isteğe bağlıdır ve kademeli olarak yapılabilir. Bunlar, görsel editör, Intlayer Studio, türetilmiş (typed) içerik dosyaları, AI çeviri otomasyonu gibi Intlayer özelliklerinin tam kapsamlı kullanımını sağlar.

<Steps>
<Step number={5} title="İçe Aktarmaları Açıkça Yeniden Adlandırın (İsteğe Bağlı)" isOptional={true}>

Intlayer eklentisi takma adlama (aliasing) işlemlerini bundler düzeyinde çoktan halleder. Bağımlılığı kaynak dosyalarınızda açık tutmayı tercih ederseniz, içe aktarma yollarını manuel olarak yeniden adlandırabilirsiniz:

| Öncesi                                                                         | Sonrası                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Bunlar **doğrudan değişimlerdir**; fonksiyon çağırma şeklinizde, argümanlarda veya dönüş türlerinde hiçbir değişiklik gerekmez.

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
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

Uyumluluk adaptörü kullanılmaya başlandığında, aşağıdaki standart `next-i18next` tekrarlayan kodları (boilerplate) kaldırılabilir:

| Dosya / Desen                                | Neden artık gerekli değil?                                                                                                                                 |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                     | Sözlük yüklemesi `intlayer.config.ts` dosyasına taşınır. Dosyayı `i18n` yönlendirme bloğu veya `fallbackNS` gibi runtime seçenekleri için tutun.           |
| `package.json` içerisindeki `next-i18next`   | `devDependencies` altına taşıyın: bundle'da yerini `@intlayer/next-i18next` alır, ancak onu hâlâ peer dependency olarak listeler.                          |
| JSON dil paketleri (`public/locales/*.json`) | JSON paketlerine yalnızca içerik kuralı onları okuduğu sürece ihtiyacınız vardır. `.content.ts` dosyalarına geçtikten sonra JSON klasörünü silebilirsiniz. |

Ayrıca Intlayer, codebase'inizdeki **tüm `.content.ts` ve `.content.json` dosyalarını bulur** (`node_modules` ve build çıktıları dışında projenin her yerinde). `my-component.content.ts` dosyasını `MyComponent.tsx` yanına koyun, build sırasında algılanır: yapılandırma, import, kayıt veya merkezi index gerekmez.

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

<Question title="App Router'a geçmeden next-i18next'ten migrate edebilir miyim?">

Evet. Pages Router'ı, `getStaticProps`'unuzu ve `appWithTranslation`'ı koruyun ve `next.config.ts`'i `createNextI18nPlugin()` ile sarın. Next.js'in yerleşik `i18n` bloğu yönlendirmeye devam ettiği için locale URL'leriniz aynı kalır. App Router migration'ı sonradan planlayabileceğiniz ayrı bir projedir.

</Question>

<Question title="next-i18next'ten geçtikten sonra serverSideTranslations hâlâ gerekli mi?">

Çağrıları yerinde bırakabilirsiniz. Adapter sürümü artık JSON dosyaları yüklemez: `appWithTranslation`'ın beklediği props yapısını döndürür ve verirseniz bir config override uygular. Geliştirme sırasında çağrının Intlayer'da bir işlevi olmadığını loglar. Yeni sayfaların dictionary'lerini almak için buna ihtiyacı yoktur.

</Question>

<Question title="Intlayer'a geçtikten sonra next-i18next.config.js hâlâ çalışır mı?">

Kısmen. Plugin bu dosyadan `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ve `interpolation.escapeValue` değerlerini okur, Pages Router da `i18n` bloğunu kullanmaya devam eder. Mesaj yükleme `intlayer.config.ts`'e taşınır, bu yüzden aynı locale'leri orada bildirin ve bir content rule ile `public/locales`'i gösterin.

</Question>

</FAQ>

## Daha Fazlasını Keşfedin

- [Intlayer Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [Next.js (Pages Router) ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_page_router.md)
