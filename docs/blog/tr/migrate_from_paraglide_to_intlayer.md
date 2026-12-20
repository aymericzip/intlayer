---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide GT tarafından satın alındı: 2027'de geçiş yapmalı mısınız?"
description: "Paraglide JS artık General Translation'ın parçası. Intlayer'a geçerek mesajları bileşenlerinize taşımayı, compiler ile çıkarmayı ve yalnızca mevcut yerel ayarı yüklemeyi öğrenin."
keywords:
  - Paraglide
  - Paraglide JS
  - Geçiş
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Uluslararasılaştırma
  - i18n
  - Bundle boyutu
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# 2027'de neden Paraglide JS'den geçişi düşünmelisiniz?

Paraglide JS, TanStack'in önerdiği i18n kütüphanelerinden biriydi. Resmî TanStack Router i18n rehberi ve `start-i18n-paraglide` örneği onun üzerine kuruludur.

16 Kasım 2026'da Paraglide JS, General Translation'a (GT) katıldı. MIT lisansı korunuyor ve mevcut uygulamalar çalışmayı sürdürüyor. Ancak yön değişti: [Paraglide README](https://github.com/opral/paraglide-js) artık mesaj dosyalarını çevirmek için General Translation'ı öneriyor. GT ise metni bileşenlere geri koymak isteyenlere kendi SDK'larını, [`gt-react` veya `gt-next`](https://github.com/generaltranslation/gt), sunuyor.

Risk, önümüzdeki aylarda Paraglide bakımının kötüleşmesi. Duyuru, projeyi artık GT ekibinin sürdürdüğünü söylüyor ancak yaratıcısının veya Paraglide.js arkasındaki Inlang şirketinin GT'ye katıldığını söylemiyor. Eski çekirdek geliştiricilerin neredeyse tamamı başka şirketlere geçti.
Üstelik GT'nin öne çıkarmak istediği kendi SDK'sı var; Aralık 2026 itibarıyla hâlâ olgunluktan uzak (aşağıya bakın). Bug ve güvenlik fix'leri vaat ediliyor, ancak roadmap GT'nin çeviri CLI'ına, dashboard'una ve inference hizmetine yöneliyor. [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) haftalık npm indirmeleri 1,51 milyondan (7–13 Kasım) 1,32 milyona (27 Kasım–3 Aralık), yaklaşık %13 düştü. ABD Şükran Günü haftası ikinci döneme denk geldiğinden düşüşün bir kısmı mevsimsel.

Bu rehber, işi çeviri satmak olan bir şirkete bağımlı olmak istemeyenler için. Intlayer çevirileri makinenizde, kendi API anahtarlarınızla (OpenAI, Anthropic, Mistral...) veya Ollama ya da LM Studio'daki yerel modelle ücretsiz üretir.

<TOC/>

## Paraglide'ın doğru yaptığı şeyler

Paraglide her mesajı ayrı bir JavaScript fonksiyonuna (`m.hero_title()`) derler. Sayfa yalnızca çağırdığı fonksiyonları import eder; bundler diğer sayfaların mesajlarını kaldırabilir. [TanStack Start benchmark'ı'ında](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) Paraglide'ın diğer sayfalardan içerik sızıntısı %0'dır; çoğu kütüphane ise yerel ayar başına büyük bir JSON gönderir.

- [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

## Maliyeti

Her mesaj fonksiyonu bütün yerel ayarların metnini import eder:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Fransız bir ziyaretçi, sayfadaki her string'in İngilizce, İspanyolca, Almanca... sürümlerini indirir. İki yerel ayarda çevirilerin yarısı gereksiz yüktür. On yerel ayarda gönderilen çeviri içeriğinin %90'ı hiç gösterilmez. Paraglide bunu çözecek dinamik moda sahip değildir; her mesaj fonksiyonunu lazy yüklemek binlerce istek demektir.

İkinci maliyet `getLocale()` çağrısıdır. Provider olmadığında her `m.key()` yerel ayarı yeniden çözer (cookie, storage, URL). 200 string içeren sayfa bunu render başına 200 kez yapar.

Ayrıntılar için [Intlayer Paraglide'dan daha hafif mi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_intlayer_lighter_than_paraglide.md).

- [Intlayer Paraglide'dan daha hafif mi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_intlayer_lighter_than_paraglide.md)

## Svelte için yapılmış, React için daha az uygun

Paraglide codebase'inize düz JavaScript üretir; aynı çıktı Svelte, Vue, vanilla JS ve React'te çalışır. Svelte template'inde `{m.hero_title()}` doğaldır ve tree shaking en iyi Svelte + Vite benchmark'ında çalışır.

- React'te string başına fonksiyon çağrısı (`<>{m.hero_title()}</>`) anti-pattern sayılabilir.
- React sonucun yerel ayara bağlı olduğunu bilmez; değişimde yeniden render olmaz. Paraglide'ın `setLocale()` fonksiyonu varsayılan olarak tüm sayfayı yeniler.
- Yerel ayar çözümü dahil çağrı her bileşenin her render'ında tekrarlanır.
- Zengin içerik (cümle içindeki bağlantı veya `<strong>`) string döndüren fonksiyona sığmaz.

Intlayer da framework'ler arasında çalışır ama her birine render biçimine uygun entegrasyon sunar: React context ve Server Components, Vue ref'leri, Svelte store'ları, Solid ve Angular signal'ları; ayrıca Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro ve Express veya Hono gibi sunucu framework'leri.

## General Translation nasıl?

GT genç bir framework; işi CDN'inden sunulan AI çevirisidir. `gt-react` ile yapılmış bir üretim uygulamasını ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/t3code_i18n_reverse_engineered.md)) inceleyince şunları bulduk:

- gzip ile **38 KB** runtime, `react-i18next`in yaklaşık iki katı;
- tüm uygulama için yerel ayar başına tek katalog: Fransız kullanıcının yüklediğinin **%63'ü** açmadığı ekranlara ait;
- her string **iki kez** gönderiliyor: İngilizce kaynak kodda, çeviri katalogda;
- string anahtarları İngilizce metnin hash'i; yazım hatasını düzeltmek anahtarı bozuyor.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/t3code_i18n_reverse_engineered.md)

Paraglide'ı bundle boyutu için seçtiyseniz GT ters yönde ilerliyor.

## Neden Intlayer

Intlayer da sözlükleri kullanıldıkları yerde import eder, başka sayfaların içeriği sızmaz. `importMode: "dynamic"` ile yalnızca mevcut yerel ayarı yükler; Paraglide bunu yapamaz. Provider yerel ayarı string başına değil render başına bir kez okur. Compiler JSX'e yazdığınız düz metni build sırasında çıkarır.

TanStack Start, 10 sayfa, gzip:

| Kurulum                            | Ortalama sayfa JS | Taban üstü  | Yerel ayar sızıntısı | Başka sayfa sızıntısı |
| ---------------------------------- | ----------------- | ----------- | -------------------- | --------------------- |
| Taban (i18n yok)                   | 111.0 KB          | -           | 0.0%                 | 0.0%                  |
| `paraglide` (her strateji)         | 125.1 KB          | +14.1 KB    | 49.7%                | 0.0%                  |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**      | **+7.6 KB** | **0.0%**             | **0.0%**              |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Tam veriler: [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md), [Next.js benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md).

- [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)
- [Next.js benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)

## Özellik karşılaştırması

| Özellik                                 | Intlayer                                                                    | Paraglide JS                                    | General Translation (`gt-react`, `gt-next`)       |
| --------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------- |
| **Bakım**                               | Intlayer ekibi (Apache-2.0)                                                 | Kasım 2026'dan beri GT ekibi (MIT)              | AI çevirisi satan GT (SDK MIT)                    |
| **Bileşene yakın çeviriler**            | ✅ Yan yana içerik dosyaları veya compiler ile düz metin                    | ❌ Yerel ayar başına JSON                       | ⚠️ Kaynak inline, çeviriler merkezî katalogda     |
| **TypeScript entegrasyonu**             | ✅ Otomatik tipler                                                          | ✅ Tipli mesaj fonksiyonları                    | ⚠️ Tiplenecek anahtar yok (kaynak metin hash'i)   |
| **Eksik çeviri tespiti**                | ✅ Tip hataları, build uyarıları, CI'da `npx intlayer test`                 | ⚠️ Taban yerel ayara fallback                   | ⚠️ Kaynak metne fallback                          |
| **Zengin içerik (JSX, Markdown)**       | ✅ Doğrudan destek                                                          | ⚠️ Yalnızca string                              | ✅ `<T>` içinde JSX                               |
| **Çoğullaştırma**                       | ✅ `plural()`, `enu()`                                                      | ✅ Varyantlar                                   | ✅ `<Plural>`, `<Branch>`                         |
| **Yerelleştirilmiş routing**            | ✅ Yerleşik yollar (Next.js, Vite)                                          | ✅ `urlPatterns` ve router rewrite              | ✅ `gt-next` middleware                           |
| **Sayfa bazlı içerik**                  | ✅ Sözlük başına                                                            | ✅ Mesaj başına (bundler'a bağlı)               | ❌ Tüm uygulama için yerel ayar başına katalog    |
| **Yalnızca mevcut yerel ayarı yükleme** | ✅ `importMode: "dynamic"` veya `"fetch"`                                   | ❌ Her mesajda tüm yerel ayarlar                | ⚠️ Katalog ve kodda İngilizce kaynak              |
| **Yerel ayar çözümü**                   | ✅ Provider'dan bir kez                                                     | ⚠️ Her mesaj çağrısında                         | ✅ Provider'dan bir kez                           |
| **Runtime boyutu (gzip)**               | ~5 KB                                                                       | 1.8 KB ve uygulamada üretilen runtime           | ~38 KB                                            |
| **AI çevirisi**                         | ✅ Kendi API anahtarınız veya yerel modelle ücretsiz (Ollama, LM Studio)    | ⚠️ Yerleşik değil, belgeler GT'ye yönlendiriyor | ⚠️ GT'nin ücretli servisi                         |
| **Görsel editör / CMS**                 | ✅ Yerel editör ve isteğe bağlı CMS                                         | ⚠️ inlang uygulamaları                          | ✅ Barındırılan GT dashboard                      |
| **VS Code eklentisi**                   | ✅ Tanıma git, çıkarma, inlay hints, anahtar yeniden adlandırma             | ⚠️ Plugin üzerinden Sherlock (inlang)           | ❌ Bulunamadı                                     |
| **LSP (Zed, Neovim, diğerleri)**        | ✅ `@intlayer/lsp`                                                          | ❌ Yok                                          | ❌ Yok                                            |
| **Framework'ler**                       | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backend ve fazlası | Her JS framework'ü                              | React, Next.js, React Native, TanStack Start, Vue |

> Runtime boyutları [TanStack Start benchmark'ı'ından](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) ve [T3 Code analizinden](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/t3code_i18n_reverse_engineered.md) alınmıştır. Ayrıca [VS Code eklentisine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md), [LSP'ye](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md) ve [AI sağlayıcı yapılandırmasına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

- [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)
- [T3 Code analizi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/t3code_i18n_reverse_engineered.md)
- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [AI sağlayıcı yapılandırması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

## API eşleştirmesi

| Paraglide JS                              | Intlayer                                                |
| ----------------------------------------- | ------------------------------------------------------- |
| `project.inlang/settings.json`            | `intlayer.config.ts`                                    |
| `messages/{locale}.json`                  | Bileşende düz metin (compiler) veya `.content.ts`       |
| `m.hero_title()`                          | JSX'te `Ship faster` veya `content.title`               |
| `m.greeting({ name })`                    | JSX'te `Hello {name}` veya `content.greeting({ name })` |
| `getLocale()` / `setLocale()`             | `react-intlayer` içinden `useLocale()`                  |
| `localizeHref()`                          | `intlayer` içinden `getLocalizedUrl()`                  |
| `paraglideMiddleware`, `server.ts` içinde | Vite `intlayer()` plugin'inde yerleşik                  |
| Router `rewrite` (`deLocalizeUrl`)        | `{-$locale}` rota segmenti                              |
| `urlPatterns` (yerelleştirilmiş yollar)   | `intlayer.config.ts` içinde `routing.rewrite`           |
| `paraglideVitePlugin`                     | `vite-intlayer` içinden `intlayer()`                    |

## Adım adım geçiş

Örnekler TanStack Start ve React kullanır. Aynı adımlar ilgili Intlayer package'ıyla Next.js, Svelte, Vue veya Astro'ya uygulanır.

<Steps>
<Step number={1} title="Intlayer kurun">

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

Komut framework'ünüzü algılar, `intlayer`, `react-intlayer` ve `vite-intlayer` kurar, `intlayer.config.ts` oluşturur. Sorulduğunda **Compiler** seçin.

</Step>
<Step number={2} title="Yerel ayarları taşıyıp compiler'ı etkinleştirin">

Yerel ayarları `project.inlang/settings.json` içinden kopyalayın:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Vite plugin'ini değiştirip Paraglide middleware'ini kaldırın">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

`intlayer()` plugin'i `paraglideMiddleware` tarafından yapılan yerel ayar algılama ve yönlendirmeyi içerir. `src/server.ts` dosyasını (veya içindeki middleware çağrısını) ve `src/router.tsx` içindeki `rewrite` bloğunu kaldırabilirsiniz.

</Step>
<Step number={4} title="Rotaları {-$locale} altına taşıyın">

Paraglide yerel ayar önekini router rewrite ile kaldırır. Intlayer isteğe bağlı rota segmenti kullanır; TanStack Router yerel ayarı bilir ve tipli bağlantılar çalışmayı sürdürür:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[TanStack Start rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md) tam `route.tsx` dosyasını, kök layout'u, yerelleştirilmiş bağlantıyı ve yerel ayar seçicisini içerir.

- [TanStack Start rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="String'leri bileşenlerinize geri koyun">

Her `m.key()` çağrısını döndürdüğü İngilizce metinle değiştirin:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Bileşen artık mesaj import etmez veya anahtar referansı kullanmaz. Büyük codebase'de coding agent'ınıza şu prompt'u verin:

```text
Paraglide'ı kaldırın JS from this project. For every call to a message function
from "paraglide/messages" (m.key() or m.key({ ... })), replace it with the
English text from messages/en.json. Write it inline in the JSX, or as a string
literal in attributes. Turn {param} placeholders into JSX expressions
({param}) or template literals. Remove the now-unused imports.
Don't touch messages/*.json yet.
```

</Step>
<Step number={6} title="İçeriği compiler çıkarsın">

Geliştirme sunucusunu veya build'i çalıştırın. Compiler bileşenlerdeki kullanıcıya görünen metni (JSX, `title`, `placeholder`, `alt`, `aria-label`...) algılar, bileşen yanına içerik dosyası yazar ve build çıktısında metni `useIntlayer()` ile değiştirir. Kaynak dosyalarınız yazdığınız gibi kalır.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Marka veya kimlik gibi string'leri `intlayer-ignore-next-line` yorumuyla çıkarma dışında bırakın. [Compiler belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) bakın.

- [Compiler belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Step>
<Step number={7} title="Mevcut çevirileri geri getirin">

Çıkarılan dosyalar şimdilik yalnızca İngilizce içerir. Fransızca, İspanyolca ve diğer çeviriler hâlâ `messages/*.json` içindedir. Silmeden önce kopyalayın:

```text
Intlayer compiler'ın ürettiği her *.content.json için messages/en.json içinde
İngilizce değeri bul, messages/{locale}.json içinden eşleşen anahtarı al ve her
yerel ayar için "translation" altına ekle. {param} yer tutucularını {{param}} yap.
```

Eksik olmadığını kontrol edin, kalanı kendi API anahtarınız veya yerel modelle çevirin:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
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

</Step>
<Step number={8} title="Paraglide'ı kaldırın">

`project.inlang/`, `messages/`, `src/paraglide/` ve `@inlang/paraglide-js` bağımlılığını silin. Bundle görselleştiricisini açın: her sayfa yalnızca kendi içeriğini tek yerel ayarda taşımalı.

</Step>
</Steps>

## Açık içerik dosyalarını mı tercih ediyorsunuz?

Compiler isteğe bağlıdır. İçeriği kendiniz yazdığınız dosyalarda tutmayı tercih ediyorsanız bileşenin yanında tanımlayın:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      tr: "Uygulamanızı her dilde yayınlayın",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        tr: "Merhaba {{name}}, tekrar hoş geldiniz",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Mevcut bileşenleri tek seferde içerik dosyalarına dönüştürmek için `npx intlayer extract` çalıştırın. İki yaklaşımı seçmek için [Compiler veya deklaratif i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md) yazısını okuyun.

- [Compiler veya deklaratif i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Paraglide JS bakımı sürüyor mu?">

Evet. General Translation, Paraglide'ın ücretsiz ve MIT lisanslı kalacağını, bug ve güvenlik sorunlarını düzeltmeyi sürdüreceğini söylüyor. Yeni çalışmalar GT'nin çeviri CLI'ına, dashboard'una ve inference hizmetine yöneliyor.

</Question>

<Question title="messages/*.json dosyalarını taşımadan tutabilir miyim?">

Kısmen. `format: "icu"` içeren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) `messages/{locale}.json` dosyalarını Intlayer sözlükleri olarak okur ve basit `{param}` mesajları olduğu gibi çalışır. Paraglide'ın çoğul varyantlarının yapısı farklıdır ve [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md) ile yeniden yazılmaları gerekir. Ayrıca tek bir büyük sözlükle kalırsınız ve sayfa bazında bölmeyi kaybedersiniz.

- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)

</Question>

<Question title="Yerelleştirilmiş URL'lerim değişir mi?">

Aynı routing modunu korursanız hayır. `prefix-no-default`, Paraglide'ın varsayılan `url` stratejisi gibi `/about` ve `/fr/about` üretir. Yerelleştirilmiş yolları (`/fr/a-propos`) `routing.rewrite` içinde ayarlayın; [Özel URL rewrite'larına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md) bakın.

- [Özel URL rewrite'ları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md)

</Question>

<Question title="Her seferinde bir sayfa taşıyabilir miyim?">

Evet. Paraglide ve Intlayer runtime'da bir şey paylaşmaz; bileşenleri taşırken yan yana çalışabilir. Son `m.` import'u kalkınca Paraglide'ı kaldırın.

</Question>

</FAQ>

## Diğer kaynaklar

- [Intlayer Paraglide'dan daha hafif mi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_intlayer_lighter_than_paraglide.md)
- [Paraglide JS ile TanStack Start i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_tanstack-start_paraglide.md)
- [T3 Code i18n analizimiz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/t3code_i18n_reverse_engineered.md)
- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [Bundle optimizasyonu ve `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
