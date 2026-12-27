---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "react-i18next'ten Intlayer'a geçiş"
description: "Bir React veya Next.js uygulamasını adım adım react-i18next'ten Intlayer'a taşıyın; hiçbir şeyi bozmamak için uyumluluk adaptörleriyle başlayın."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# react-i18next / i18next'ten Intlayer'a Geçiş

## Neden react-i18next / i18next'ten Intlayer'a geçmelisiniz?

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle Size)">

JSON dosyalarının tamamını değil, yalnızca her sayfanın ihtiyaç duyduğu içeriği yükleyin. Statik bir TanStack Start (React) build'inde `react-intlayer` kütüphanesi gzip ile **4,8 KiB**, `react-i18next` ise 20,0 KiB ağırlığındadır ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)).

![TanStack Start (React) üzerinde gzip ile kütüphane boyutu: react-intlayer 4,8 KiB, lingui 3,7, use-intl 13,0 ve react-i18next 20,0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

`react-i18next` / `i18next`'ten Intlayer'a geçiş yapmak için birbirini tamamlayan iki strateji vardır:

1. **Uyumluluk Adaptörü (Mevcut uygulamalar için önerilir)**: `@intlayer/react-i18next` (React bileşenleri için) ve/veya `@intlayer/i18next` (kök `i18n` örneği (instance) için) paketlerini kurun. Bu paketler arka planda tüm çeviri işlerini Intlayer'a devrederek `react-i18next` / `i18next` ile **tam olarak aynı API'yi** sunar. Mevcut `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` kullanımınız dokunulmadan kalır; değişen tek şey içe aktarma yoludur.

2. **Tam Geçiş**: `react-i18next` API'lerini kademeli olarak Intlayer'ın yerel (native) araçlarıyla (`useIntlayer`, `IntlayerProvider`) değiştirin ve içeriğinizi bileşenlerinizin yanındaki `.content.ts` dosyalarında tutun (colocate).

Bu kılavuz, öncelikle **Strateji 1'i** (doğrudan eklenebilir uyumluluk adaptörü) kapsar ve ardından isteğe bağlı tam geçişten bahseder.

## İçindekiler

<TOC/>

## Hızlı Geçiş

Aşağıdaki adımlar, mevcut `react-i18next` uygulamanızı hiçbir bileşen kodunu değiştirmeden Intlayer üzerinde çalıştırmak için gereken minimum işlemlerdir.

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

Komut `react-i18next` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/react-i18next` ile `@intlayer/i18next` adaptörlerini kurar
- `react-i18next` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- adaptör plugin'ini `vite.config.ts` veya `next.config.ts` dosyasına ekler
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: hızlı geçişi bitirmek için oluşturulan dosyaları kontrol edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Temel Intlayer paketlerini ve uyumluluk adaptörünü kurun:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> `react-i18next` ve `i18next` paketlerini kurulu bırakın: adaptörler onları peer dependency olarak listeler ve tiplerini kullanır (`devDependencies` yeterlidir).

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
      // react-i18next yer tutucu sentaksıyla eşleşir: {{name}}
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
<Step number={4} title="Intlayer Eklentilerini Paketleyiciye (Bundler) Ekleyin">

Mevcut bundler yapılandırmanızı uyumluluk eklentisiyle sarmalayın. Bu işlem, temel Intlayer eklentisini dâhil eder, içerik izlemeyi etkinleştirir ve en önemlisi **modül takma adları (alias) enjekte eder**. Böylece `import … from 'react-i18next'` (ve `'i18next'`) komutları derleme aşamasında şeffaf bir şekilde `@intlayer/react-i18next` / `@intlayer/i18next` adresine yönlendirilir. Kaynak kodunda hiçbir değişiklik yapmanıza gerek yoktur.

**Vite İçin:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()`, `vite-intlayer` altındaki normal `intlayer()` eklentisini sarmalar ve `react-i18next` / `i18next` takma adlarını (alias) otomatik olarak ekler. Düzenli `intlayer()` `vite-intlayer` eklentisini kullanmak sözlükleri derler ancak alias **eklemez**; bu durumda içe aktarmaları manuel olarak `@intlayer/*` olarak yeniden adlandırmanız gerekir (Adım 5'e bakın).

**Next.js İçin:**

Eğer `next-i18next` (Pages Router entegrasyonu) kullanıyorsanız, `@intlayer/next-i18next` ve `next-intlayer` kurun:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Sonra uyumluluk eklentisini `next.config.ts` dosyanıza ekleyin (bu, `next-i18next` / `react-i18next` / `i18next` için takma ad (alias) enjekte edecektir):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* diğer yapılandırma ayarlarınız */};

export default withIntlayer(nextConfig);
```

> **`i18next.init()` veya manuel provider çağrıları artık gerekli değildir.** Intlayer tüm sözlükleri **derleme (build)** zamanında derler ve çalışma zamanında (runtime) yükleme adımını ortadan kaldırır. Alias yönlendirmesiyle sarmalanmış Provider başlatma (initialization) işlemini kendi halleder.

</Step>

</Steps>

Hızlı geçiş bu kadar. Uygulamanız artık `react-i18next` içe aktarmalarınız ve API'niz olduğu gibi kalarak Intlayer üzerinde çalışmaktadır.

> **Tipli çeviri anahtarları.** Sözlükleriniz derlendiğinde, içeriğinize göre tiplenmeleri için `useTranslation` öğesini `@intlayer/react-i18next` paketinden ve i18next örneğinizi (`getFixedT` için) `@intlayer/i18next` paketinden içe aktarın (bkz. 5. adım): IDE'niz anahtarları tamamlar, geçersiz yollar build sırasında TypeScript hatası verir. Değiştirilmeyen `react-i18next` / `i18next` import'ları orijinal kütüphanenin tiplerini korur. Başka bir kurulum gerekmez.
>
> ```tsx
> // 'about' kayıtlı bir sözlüktür → t() sadece geçerli yolları kabul eder
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ otomatik tamamlandı
> t("does.not.exist"); // ✗ TypeScript Hatası
>
> // Sunucu (Server) Tarafı (i18next örneği)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tür güvenli (typed)
> ```

## Tam Geçiş

Aşağıdaki adımlar isteğe bağlıdır ve kademeli olarak yapılabilir. Bunlar, görsel editör, Intlayer Studio, türetilmiş (typed) içerik dosyaları, AI çeviri otomasyonu gibi Intlayer özelliklerinin tam kapsamlı kullanımını sağlar.

<Steps>
<Step number={5} title="İçe Aktarmaları Açıkça Yeniden Adlandırın (İsteğe Bağlı)" isOptional={true}>

Intlayer eklentisi takma adlama (aliasing) işlemlerini bundler düzeyinde çoktan halleder. Bağımlılığı kaynak dosyalarınızda açık tutmayı tercih ederseniz, içe aktarma yollarını manuel olarak yeniden adlandırabilirsiniz:

| Öncesi                                             | Sonrası                                                      |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Next.js (`next-i18next`) İçin:

| Öncesi                                                                         | Sonrası                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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

Uyumluluk adaptörü kullanılmaya başlandığında, aşağıdaki standart `react-i18next` / `i18next` tekrarlayan kodları (boilerplate) kaldırılabilir:

| Dosya / Desen                          | Neden artık gerekli değil?                                                                                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` çağrıları             | Intlayer Provider her şeyi otomatik olarak başlatır; çalışma zamanında (runtime) bir yükleme adımı yoktur.                                                 |
| `I18nextProvider` / `initReactI18next` | Intlayer eklentisi enjeksiyon (injection) ve başlatma (bootstrapping) adımlarını arka planda kendi halleder.                                               |
| JSON dil paketleri (`locales/*.json`)  | JSON paketlerine yalnızca içerik kuralı onları okuduğu sürece ihtiyacınız vardır. `.content.ts` dosyalarına geçtikten sonra JSON klasörünü silebilirsiniz. |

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

<Question title="react-i18next'ten geçtikten sonra çeviriler nasıl lazy load edilir?">

Artık `i18next-http-backend`'e ihtiyacınız yoktur ve adapter'da `loadNamespaces()` hiçbir şey yapmaz. Intlayer içeriği build zamanında dictionary'ye göre böler. Her locale'i talep üzerine yüklemek için `intlayer.config.ts` içinde `dictionary.importMode`'u `'dynamic'` yapın. Dynamic mod Suspense'e dayanır, bu yüzden çevrilmiş bileşenlerin etrafında bir `<Suspense>` sınırı tutun.

</Question>

<Question title="Aynı uygulamada useIntlayer ve react-i18next'in useTranslation'ını kullanabilir miyim?">

Evet. Adapter kurulduktan sonra iki hook da Intlayer dictionary'lerini okur, yani bileşenleri tek tek migrate edebilirsiniz. Mevcut bileşenler `useTranslation`'ı korur, yenileri ise bir `.content.ts` dosyası bildirir ve `react-intlayer`'dan `useIntlayer` çağırır. Bir namespace'i taşıdığınızda, her key tek bir kaynakta bildirilsin diye JSON kayıtlarını kaldırın.

</Question>

<Question title="AI çevirisi mevcut react-i18next JSON dosyalarımın üzerine yazar mı?">

`intlayer fill` varsayılan olarak `complete` modunda çalışır: eksik olanı ekler ve mevcut çevirileri olduğu gibi bırakır. JSON dosyalarınıza yazar ve key sırasını, iç içe yapısını ve girintisini korur. `--mode review` mevcut key'leri de yeniden gözden geçirir. [`fill` komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) bakın.

</Question>

</FAQ>

## Daha Fazlasını Keşfedin

- [Intlayer Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React İle Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [Next.js İle Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
