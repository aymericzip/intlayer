---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "vue-i18n'den Intlayer'a geçiş"
description: "Bir Vue veya Nuxt uygulamasını adım adım vue-i18n'den Intlayer'a taşıyın; hiçbir şeyi bozmamak için @intlayer/vue-i18n adaptörüyle başlayın."
keywords:
  - vue-i18n
  - intlayer
  - geçiş
  - migration
  - uluslararasılaştırma
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# vue-i18n'den Intlayer'a Geçiş

## Neden vue-i18n'den Intlayer'a geçmelisiniz?

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle Size)">

JSON dosyalarının tamamını değil, yalnızca her sayfanın ihtiyaç duyduğu içeriği yükleyin. Yerel `vue-intlayer` kütüphanesi gzip ile **5,3 KiB**, `vue-i18n` ise 27,3 KiB ağırlığındadır ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)).

![Kütüphane boyutu (gzip): vue-intlayer için 5,3 KiB, vue-i18n için 27,3 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

`vue-i18n`'den Intlayer'a geçiş yapmak için birbirini tamamlayan iki strateji vardır:

1. **Uyumluluk Adaptörü (Mevcut uygulamalar için önerilir)**: `@intlayer/vue-i18n` paketini kurun (Vue bileşenleri için). Bu paket arka planda tüm çeviri işlerini Intlayer'a devrederek `vue-i18n` ile **tam olarak aynı API'yi** sunar. Mevcut `$t`, `useI18n()` ve `<i18n-t>` kullanımınız dokunulmadan kalır; değişen tek şey içe aktarma yolu ve başlatma (initialization) ayarlarıdır.

2. **Tam Geçiş**: `vue-i18n` API'lerini kademeli olarak Intlayer'ın yerel (native) kancasıyla (`useIntlayer`) değiştirin ve içeriğinizi bileşenlerinizin yanındaki `.content.ts` dosyalarında tutun (colocate).

Bu kılavuz, öncelikle **Strateji 1'i** (doğrudan eklenebilir uyumluluk adaptörü) kapsar ve ardından isteğe bağlı tam geçişten bahseder.

## İçindekiler

<TOC/>

## Hızlı Geçiş

Aşağıdaki adımlar, mevcut `vue-i18n` uygulamanızı hiçbir bileşen kodunu değiştirmeden Intlayer üzerinde çalıştırmak için gereken minimum işlemlerdir.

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

Komut `vue-i18n` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/vue-i18n` adaptörünü kurar
- `vue-i18n` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `vueI18nVitePlugin` öğesini `vite.config.ts` dosyasına ekler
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> `vue-i18n` kurulu kalsın: adaptör onu peer dependency olarak bildirir ve tiplerini kullanır (`devDependencies` yeterlidir).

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
      // vue-i18n yer tutucu sentaksıyla eşleşir: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`**, bir locale'i proje kökünden JSON dosyasının yoluna eşler. Intlayer geliştirme sırasında bu dosyaları izler. `format: 'vue-i18n'` seçeneği `vue-i18n` yer tutucularının doğru ayrıştırılmasını sağlar.

</Step>
<Step number={4} title="Intlayer Eklentilerini Paketleyiciye (Bundler) Ekleyin">

Bundler yapılandırmanızı uyumluluk plugin'iyle sarmalayın. Temel Intlayer plugin'ini birleştirir, içeriği izler ve `import … from 'vue-i18n'` çağrılarınızı build sırasında `@intlayer/vue-i18n`'e yönlendiren **bir modül alias'ı ekler**. Kaynak kodda değişiklik gerekmez.

**Vite İçin:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()`, `vite-intlayer`'ın `intlayer()` plugin'ini sarmalar ve `vue-i18n` alias'ını ekler. Düz `intlayer()` plugin'i sözlükleri derler ama alias'ı **eklemez**: bu durumda import'ları kendiniz yeniden adlandırın (5. adım).

**Nuxt İçin:**

`@nuxtjs/i18n` kullanıyorsanız, onu `nuxt-intlayer`'ı içeren [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md) ile değiştirin:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // "@nuxtjs/i18n" yerine geçer
});
```

> **Yüklenecek locale mesajı yok.** Intlayer tüm sözlükleri **build sırasında** derler. Bir Vue uygulamasında `createI18n()` ve `app.use(i18n)` kalsın: `$t`, `<i18n-t>` ve `v-t`'yi kaydederler.

</Step>

</Steps>

Hızlı geçiş bu kadar. Uygulamanız artık `vue-i18n` içe aktarmalarınız ve API'niz olduğu gibi kalarak Intlayer üzerinde çalışmaktadır.

> **Tipli çeviri anahtarları.** Sözlükleriniz derlendiğinde, içeriğinize göre tiplenmesi için `useI18n` öğesini `@intlayer/vue-i18n` paketinden içe aktarın (bkz. 5. adım) ve bir `namespace` seçeneği verin: IDE'niz anahtarları tamamlar, geçersiz yollar build sırasında TypeScript hatası verir. Değiştirilmeyen `vue-i18n` import'ları orijinal kütüphanenin tiplerini korur. Başka bir kurulum gerekmez.
>
> ```ts
> // 'about' kayıtlı bir sözlüktür
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ otomatik tamamlandı
> t("does.not.exist"); // ✗ TypeScript Hatası
> ```

## Tam Geçiş

Aşağıdaki adımlar isteğe bağlıdır ve kademeli olarak yapılabilir. Bunlar, görsel editör, Intlayer Studio, türetilmiş (typed) içerik dosyaları, AI çeviri otomasyonu gibi Intlayer özelliklerinin tam kapsamlı kullanımını sağlar.

<Steps>
<Step number={5} title="İçe Aktarmaları Açıkça Yeniden Adlandırın (İsteğe Bağlı)" isOptional={true}>

`vueI18nVitePlugin()` bundler'da `vue-i18n` → `@intlayer/vue-i18n` alias'ını zaten kurar. Bağımlılığı kaynak kodunuzda açık hale getirmek için import'ları yeniden adlandırın:

| Öncesi                                  | Sonrası                                           |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Uyumluluk adaptörü yerine oturduğunda, hangi `vue-i18n` boilerplate'ini kaldıracağınız ve hangisini tutacağınız:

| Dosya / Desen                               | Ne yapılmalı                                                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createI18n()` içindeki `messages` seçeneği | Kaldırın: sözlükler build sırasında derlenir, `messages` yalnızca bir fallback'tir. `createI18n()` çağrısı kalsın.                                          |
| Vue plugin kaydı (`app.use(i18n)`)          | Adaptörle birlikte kalsın: `$t`, `<i18n-t>` ve `v-t`'yi kaydeder. `useIntlayer`'a tam geçişten sonra `vue-intlayer`'dan `app.use(intlayer)` ile değiştirin. |
| JSON dil paketleri (`locales/*.json`)       | JSON paketlerine yalnızca içerik kuralı onları okuduğu sürece ihtiyacınız vardır. `.content.ts` dosyalarına geçtikten sonra JSON klasörünü silebilirsiniz.  |

Ayrıca Intlayer, codebase'inizdeki **tüm `.content.ts` ve `.content.json` dosyalarını bulur** (`node_modules` ve build çıktıları dışında projenin her yerinde). `my-component.content.ts` dosyasını `MyComponent.vue` yanına koyun, build sırasında algılanır: yapılandırma, import, kayıt veya merkezi index gerekmez.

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

<Question title="vue-i18n'den geçmek için Composition API'ye geçmem gerekir mi?">

Hayır. Adapter'ın `createI18n()`'i `legacy: true` kabul eder ve Options API bileşenleri için `$t`, `$tc`, `$te`, `$d`, `$n` ve `$i18n`'i kaydeder. Migration sırasında bu stili koruyabilir, bileşenleri yeniden çalışırken `useI18n()` veya `useIntlayer`'a taşıyabilirsiniz.

</Question>

<Question title="Vue uygulaması vue-i18n'den useIntlayer'a bileşen bileşen migrate edilebilir mi?">

Evet. Adapter ile `app.use(i18n)` Intlayer'ı da kurar, yani `$t` kullanan bileşenler ve `vue-intlayer`'dan `useIntlayer` çağıran bileşenler yan yana çalışır. JSON'unuzun ilk seviye key'lerini her seferinde birer birer bir `.content.ts` dosyasına taşıyın ve tek bir kaynakta bildirilsin diye JSON'dan silin.

</Question>

<Question title="Migration'dan sonra createI18n messages seçeneğindeki değişiklikler neden yok sayılıyor?">

Adapter kurulduğunda `messages` yalnızca bir fallback'tir: içerik dosyalarınızdan derlenen dictionary'lerden gelir. Content rule'unuzun gösterdiği mesaj dosyasını düzenleyin, ardından aksi halde bundle'ınızda kalacak olan `messages` seçeneğini ve JSON import'larını kaldırın.

</Question>

</FAQ>

## Daha Fazlasını Keşfedin

- [Intlayer Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [Vue İle Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+vue.md)
- [Nuxt İle Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)
