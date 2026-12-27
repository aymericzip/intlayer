---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-intl'den Intlayer'a geçiş"
description: "Bir Next.js uygulamasını adım adım next-intl'den Intlayer'a taşıyın; hiçbir şeyi bozmamak için @intlayer/next-intl adaptörüyle başlayın."
keywords:
  - next-intl
  - intlayer
  - geçiş
  - migration
  - uluslararasılaştırma
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# next-intl'den Intlayer'a Geçiş

## Neden next-intl'den Intlayer'a geçmelisiniz?

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle Size)">

JSON dosyalarının tamamını değil, yalnızca her sayfanın ihtiyaç duyduğu içeriği yükleyin. Statik bir Next.js build'inde `next-intlayer` kütüphanesi gzip ile **5,2 KiB**, `next-intl` ise 13,2 KiB ağırlığındadır ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)).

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

## Geçiş Stratejisi

Mevcut bir uygulama için **uyumluluk adaptörünü** kullanın. `@intlayer/next-intl`, `next-intl` ile **birebir aynı API'yi** sunar ve çeviri işini arka planda Intlayer yapar.

`useTranslations`, `getTranslations`, `NextIntlClientProvider` ve diğerlerini koruyun: **yalnızca import yolu değişir**; çağrı imzaları, props veya bileşen yapısı değişmez.

Daha sonra dosyaları tek tek Intlayer'ın daha zengin `.content.ts` formatına taşıyarak görsel editörü, Intlayer Studio'yu ve bileşen bazlı içeriği kullanabilirsiniz. Bu isteğe bağlıdır.

## İçindekiler

<TOC/>

## Hızlı Geçiş

Aşağıdaki adımlar, mevcut `next-intl` uygulamanızı herhangi bir kod değişikliği yapmadan Intlayer üzerinde çalıştırmak için gereken minimum işlemlerdir.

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

Komut `next-intl` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/next-intl` adaptörünü kurar
- `next-intl` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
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

Temel Intlayer paketlerini ve `@intlayer/next-intl` uyumluluk adaptörünü kurun:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> `next-intl` kurulu kalsın: adaptör onu peer dependency olarak bildirir ve tiplerini kullanır (`devDependencies` yeterlidir). Adaptör **URL yönlendirmesini** de üstlenir (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu', next-intl'nin ICU yer tutucu formatıyla eşleşir: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`**, bir locale'i proje kökünden itibaren JSON dosyasıyla eşleştirir. Intlayer geliştirme sırasında bu dosyaları izler. `format: 'next-intl'`, `{name}` ve `{count, plural, one {# item} other {# items}}` gibi ICU yer tutucularını ayrıştırır.

> Mevcut tüm seçeneklerin tam listesi için [Yapılandırma Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) göz atın.

- [Yapılandırma Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={4} title="Intlayer Eklentisini Next.js'e Entegre Edin">

Mevcut Next.js konfigürasyonunuzu `@intlayer/next-intl/plugin` paketindeki `createNextIntlPlugin` fonksiyonu ile sarmalayın. Bu eklenti `withIntlayer` kuralını uygular **ve eşzamanlı olarak** `next-intl` → `@intlayer/next-intl` takma ad (alias) enjeksiyonunu otomatik olarak kaydeder:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* Mevcut Next.js seçenekleriniz */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()`, `withIntlayer`'ı sarmalar: **Webpack** veya **Turbopack**'i algılar, içeriği izler, sözlükleri derler ve `/server`, `/routing`, `/navigation` ile `/middleware` dahil `import … from 'next-intl'` çağrılarınızı build sırasında `@intlayer/next-intl`'a yönlendiren **alias'lar ekler**. Kaynak kodda değişiklik gerekmez.
>
> `next-intlayer/server`'daki düz `withIntlayer` ile sözlükler derlenir ama `next-intl` alias'ları **eklenmez**: import'ları kendiniz yeniden adlandırın (Adım 5).

> **Artık `getRequestConfig` veya `loadMessages` gerekmez.** Intlayer tüm sözlükleri **build sırasında** derler; her istekte JSON bundle'larını yükleyen `src/i18n.ts` dosyasını silebilirsiniz (hâlâ `createNavigation` kullanıyorsanız yalnızca yönlendirme kısımlarını koruyun).

</Step>

</Steps>

Hızlı geçiş bu kadar. Uygulamanız artık `next-intl` içe aktarmalarınız ve API'niz olduğu gibi kalarak Intlayer üzerinde çalışmaktadır.

> **Tipli çeviri anahtarları.** Sözlükleriniz derlendiğinde, içeriğinize göre tiplenmeleri için `useTranslations` öğesini `@intlayer/next-intl` paketinden ve `getTranslations` öğesini `@intlayer/next-intl/server` paketinden içe aktarın (bkz. 5. adım): IDE'niz anahtarları tamamlar, geçersiz yollar build sırasında TypeScript hatası verir. Değiştirilmeyen `next-intl` import'ları orijinal kütüphanenin tiplerini korur. Başka bir kurulum gerekmez.
>
> ```tsx
> // İstemci bileşeni (Client component), 'about' kayıtlı bir sözlük anahtarıdır
> const t = useTranslations("about");
> t("counter.label"); // ✓ otomatik tamamlandı
> t("does.not.exist"); // ✗ TypeScript Hatası
>
> // Sunucu bileşeni (Server component)
> const t = await getTranslations("about");
> t("counter.label"); // ✓ tür güvenli (typed)
> ```

## Tam Geçiş

Aşağıdaki adımlar isteğe bağlıdır ve kademeli olarak yapılabilir. Bunlar, görsel editör, Intlayer Studio, türetilmiş (typed) içerik dosyaları, AI çeviri otomasyonu gibi Intlayer özelliklerinin tam kapsamlı kullanımını sağlar.

<Steps>
<Step number={5} title="İçe Aktarmaları Açıkça Yeniden Adlandırın (İsteğe Bağlı)" isOptional={true}>

`createNextIntlPlugin()` bundler'da `next-intl` → `@intlayer/next-intl` alias'ını zaten kurar. Bağımlılığı kaynak kodunuzda açık hale getirmek (ve düz `withIntlayer` plugin'ini kullanmak) için import'ları yeniden adlandırın:

| Öncesi                                                | Sonrası                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Yönlendirme import'larının da adaptör sürümleri vardır, aynı şekilde yeniden adlandırın. `createMiddleware` locale'leri `intlayer.config.ts`'den okur ve argümanını yok sayar:
>
> ```ts
> // next-intl yönlendirme import'larının adaptör sürümleri
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `@intlayer/next-intl/routing`'den `defineRouting`, `intlayer.config.ts` dosyanızdaki locale yapılandırmasını otomatik olarak birleştirir.

</Step>
<Step number={6} title="AI Çeviri Otomasyonunu Etkinleştirin" isOptional={true}>

Intlayer yapılandırıldığında, seçtiğiniz bir LLM modeliyle eksik çevirileri otomatik olarak doldurmak için CLI'yı kullanabilirsiniz:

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

`OPENAI_API_KEY` (veya desteklenen başka bir anahtar) değişkeninizi yerel `.env` dosyanıza ekleyin ve sonrasında `intlayer.config.ts` dosyanızı güncelleyin:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

`@intlayer/next-intl` kullanılmaya başlandığında, aşağıdaki standart `next-intl` tekrarlayan kodları (boilerplate) kaldırılabilir:

| Dosya / Desen                                                           | Neden artık gerekli değil?                                                                                                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` içindeki `getRequestConfig` dosyanız (Dışa aktarma dahil) | Intlayer, derleme (build) zamanında içeriği derler. İstek-başı (per-request) JSON yüklemesi tamamen ortadan kalkar. Sadece `createNavigation` ayarlamaları için saklayabilirsiniz. |
| Düzen (Layout) dosyalarınızdaki `getMessages()` çağrıları               | `@intlayer/next-intl` sağlayıcısından (provider) gelen `NextIntlClientProvider`, derlenmiş çıktıları otomatik okur; `messages` öğesi prop olarak zorunlu olmaktan çıkar.           |
| JSON paket yükleyicileri (`messages/*.json`)                            | JSON paketlerine yalnızca içerik kuralı onları okuduğu sürece ihtiyacınız vardır. `.content.ts` dosyalarına geçtikten sonra JSON klasörünü silebilirsiniz.                         |

Ayrıca Intlayer, codebase'inizdeki **tüm `.content.ts` ve `.content.json` dosyalarını bulur** (`node_modules` ve build çıktıları dışında projenin her yerinde). `about.content.ts` dosyasını `about/page.tsx` yanına koyun, build sırasında algılanır: yapılandırma, import, kayıt veya merkezi index gerekmez.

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

<Question title="next-intl'den Intlayer'a geçince URL'lerim değişir mi?">

Değişebilir. Adapter'ın middleware ve navigasyon API'leri `intlayer.config.ts`'teki `routing.mode`'u izler. Varsayılanı `'prefix-no-default'`, `localePrefix: 'as-needed'` ile eşleşir. next-intl'in varsayılanı `'always'`'tir, bu yüzden `/en/about`'u korumak için `mode: 'prefix-all'` ayarlayın. `'never'` için `'no-prefix'` kullanın.

</Question>

<Question title="intlayer init çalıştırdıktan sonra next-intl locale yönlendirmeleri neden durdu?">

Zaten bir i18n kütüphanesi olan uygulama için yeni bir config'de `intlayer init`, `routing.enableProxy: false` yazar. Adapter'ın `createMiddleware`'i Intlayer proxy'sini kullanır; proxy bu durumda her isteği olduğu gibi geçirir. Satırı kaldırın veya `true` yapın:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="next-intl'deki yerelleştirilmiş pathname'ler nasıl migrate edilir?">

Onları `routing.rewrite`'a taşıyın. Adapter API uyumluluğu için `pathnames`'i kabul eder ama uygulamaz. Her çevrilmiş yolu, desenlerinizde `[locale]` segmentini kullanarak `intlayer/routing`'den `nextjsRewrite` ile bildirin. [Özel URL rewrite'larına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md) bakın.

</Question>

<Question title="next-intl migration'ından sonra ziyaretçiler kayıtlı dillerini korur mu?">

Varsayılan olarak hayır. next-intl seçimi `NEXT_LOCALE` cookie'sinde saklar, Intlayer ise `INTLAYER_LOCALE`'i okur. Adapter'ın middleware'i `NEXT_LOCALE`'i yazmaya devam eder, ancak mevcut cookie'leri okumak için onu storage yapılandırmasında belirtin: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Daha Fazlasını Keşfedin

- [Intlayer Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [Next.js İle Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
