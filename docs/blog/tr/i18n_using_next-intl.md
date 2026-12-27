---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "Next.js 16'da next-intl: App Router Kurulum Rehberi"
description: "next-intl'i Next.js 16'da next/root-params ve proxy.ts ile kurun, Next.js 14 ve 15'teki farkları görün, ardından çevirileri Intlayer ile otomatikleştirin."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Uluslararasılaştırma
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Next.js 16'da (App Router) next-intl nasıl kurulur?

Next.js 16.3'ten beri next-intl, locale'i `next/root-params` üzerinden okur. Sayfalarınız `setRequestLocale` olmadan statik kalır. İlk bölüm bunu kurar, ikinci bölümde Intlayer aynı uygulamanın içeriğini çıkarır ve çevirir.

## İçindekiler

<TOC/>

## Next.js sürümünüze göre neler değişir

| Next.js             | Routing dosyası | next-intl locale'i nasıl okur            | Sayfaları statik tutmak için                                        |
| :------------------ | :-------------- | :--------------------------------------- | :------------------------------------------------------------------ |
| 16.3+               | `proxy.ts`      | `next/root-params`                       | Kök layout'ta `generateStaticParams`                                |
| 16.0 ile 16.2 arası | `proxy.ts`      | `next/root-params`, bir flag arkasında   | Kök layout'ta `generateStaticParams`                                |
| 15.5                | `middleware.ts` | `next/root-params`, bir flag arkasında   | Kök layout'ta `generateStaticParams`                                |
| 15.4 ve öncesi      | `middleware.ts` | Middleware'in gönderdiği `requestLocale` | `generateStaticParams` ve her layout ile sayfada `setRequestLocale` |

Flag, `next.config.ts` içindeki `experimental: { rootParams: true }` ayarıdır. `requestLocale` ve `setRequestLocale` yeni sürümlerde hâlâ çalışır, ancak next-intl artık bunları legacy olarak adlandırıyor.

## Bölüm 1: next-intl kurulumu

Kurulumu bir kodlama agent'ı yazacaksa ona bu prompt'u verin ve sonucu aşağıdaki adımlarla kontrol edin:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="next-intl'i kurun">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Ardından plugin'ini kaydedin. `src/i18n/request.ts` dosyasını kendisi bulur.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Locale'leri ve proxy.ts'yi tanımlayın">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy, locale'i önce URL'den, sonra `NEXT_LOCALE` cookie'sinden, sonra tarayıcı dilinden alır.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Mesajları getRequestConfig ile yükleyin">

Her locale için bir JSON dosyası oluşturun. Key'lerin ilk seviyesi namespace'tir.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Bunları request config yükler. Next.js sürümünüze bağlı olan dosya budur.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 ve sonrası'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` adını `[locale]` klasöründen alır. 16.3'ten önce `rootParams` flag'ini açın, yoksa build bu import'ta hata verir.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 ve öncesi'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Her layout ve sayfada, diğer tüm next-intl fonksiyonlarından önce `setRequestLocale(locale)` çağırın. Bunu atlayan bir sayfa her istekte render edilir.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Route'larınızı app/[locale] altına taşıyın">

`[locale]/layout.tsx` kök layout olmalıdır, yani `<html>` öğesini render eden layout. Aksi halde `locale` bir root param değildir.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider`, diğer sayfalarınkiler dahil tüm mesajları tarayıcıya gönderir. Büyük bir uygulamada ona yalnızca sayfanın ihtiyaç duyduğu namespace'leri içeren bir `messages` prop'u verin.

</Step>
<Step number={5} title="Mesajlarınızı okuyun: useTranslations ve getTranslations farkı">

| Nerede                                             | API                                                     |
| :------------------------------------------------- | :------------------------------------------------------ |
| Async Server Components, `generateMetadata`        | `await getTranslations("about")`                        |
| Client Components, async olmayan Server Components | `useTranslations("about")`                              |
| Server Actions, Route Handlers                     | `await getTranslations({ locale, namespace: "about" })` |

Server Actions ve Route Handlers içinde root params yoktur, bu yüzden locale'i orada kendiniz verin.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Sonucu kontrol etmek için `next build` çalıştırın. Her sayfa, her locale için bir kez `●` ile listelenmelidir. `ƒ`, sayfanın her istekte render edildiği anlamına gelir.

`hreflang`, sitemap ve `robots.txt` için [Uluslararasılaştırma ve SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md) yazısına bakın.

- [Uluslararasılaştırma ve SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md)

## Bölüm 2: İçeriği Intlayer ile otomatikleştirin

next-intl mesajlarınızı gösterir. Key'leri yazmak, string'leri JSON'a taşımak ve her dosyayı çevirmek yine size kalır. Intlayer, `useTranslations` çağrılarınızı değiştirmeden bu işi üstlenebilir.

<Steps>
<Step number={1} title="intlayer init çalıştırın">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Komut next-intl'i algılar ve dört şeyi değiştirir:

| Ne                   | Değişiklik                                                                                                                  |
| :------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| Paketler             | `intlayer`, `next-intlayer` ve `@intlayer/next-intl` paketlerini ekler, `next-intl` paketini `devDependencies` altına taşır |
| `next.config.ts`     | Plugin'i `@intlayer/next-intl/plugin` üzerinden import eder                                                                 |
| `intlayer.config.ts` | Locale'lerinizi ve JSON mesajlarınızın yolunu içeren yeni dosya                                                             |
| Tipler, `.gitignore` | Üretilen `.intlayer` klasörünü ekler                                                                                        |

Component'leriniz, route'larınız ve JSON dosyalarınız olduğu gibi kalır.

</Step>
<Step number={2} title="Routing'i kontrol edin">

[`@intlayer/next-intl` adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md), kodunuzdaki `next-intl` import'larını karşılar. `init` sonrasında iki noktayı kontrol edin:

- `intlayer.config.ts` içinde `routing.enableProxy` değerini `true` yapın. `proxy.ts` dosyanız artık Intlayer üzerinden çalışır ve değer `false` olduğu sürece hiçbir şey yapmaz.
- Adaptör henüz `next/root-params` okumuyor. Next.js 15.4'te olduğu gibi, statik kalmaları için layout ve sayfalarınızda `setRequestLocale` çağırın.

- [`@intlayer/next-intl` adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)

</Step>
<Step number={3} title="Hard-coded metni çıkarın">

Component'inizi düz metinle yazın, ardından çalıştırın:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Metin bir içerik dosyasına gider ve component onu oradan okur:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Varsayılan olarak metin, component'in yanındaki bir `.content.ts` dosyasına gider. Her şeyi next-intl JSON dosyalarınızda tutmak için bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ekleyin:

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)

</Step>
<Step number={4} title="Ya da işi compiler'a bırakın">

[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md), metni Next.js build'i sırasında çıkarır ve component'lerinize dokunmaz. `@intlayer/babel` paketini kurun, ardından açın:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| İstediğiniz                                                     | Kullanın           |
| :-------------------------------------------------------------- | :----------------- |
| Her değişikliği incelemek veya mevcut bir uygulamayı temizlemek | `intlayer extract` |
| Düz metin yazmak ve hiç key yönetmemek                          | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Step>
<Step number={5} title="Eksikleri çevirin">

```bash
npx intlayer fill
```

`fill`, eksik locale'leri `intlayer.config.ts` içinde ayarlanan AI sağlayıcısı ve anahtarıyla çevirir ve mevcut çevirilerinizi korur. Production build'inden önce çalıştırın: yeni bir içerik dosyasında yalnızca varsayılan locale'iniz bulunur ve diğerleri eklenene kadar TypeScript onu reddeder. `npx intlayer test`, örneğin CI'ınızda, eksikleri listeler.

- [`fill` komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [`test` komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/test.md)

</Step>
<Step number={6} title="Editörünüzü ve agent'ınızı ayarlayın">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md), `useTranslations` ve `getTranslations` çağrılarını anlar. Çevirilerini okumak için bir key'in üzerine gelin, mesajı açmak için tıklayın ve satır sonundaki ipucundan bir metni çıkarın.

[Skill'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) ve [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md), kodlama agent'ınıza Intlayer dokümantasyonunu ve komutlarını verir. Böylece ondan "fiyatlandırma sayfasını çıkar ve çevir" diye isteyebilirsiniz.

- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [Agent skill'leri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)
- [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)

</Step>
</Steps>

[next-intl şablonu](https://github.com/aymericzip/next-intl-template), adaptör üzerinde çalışan eksiksiz bir uygulamadır.

## Bundle boyutu: next-intl ve adaptör

[Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md), aynı 10 sayfalı ve 10 locale'li uygulamayı her kurulumla (`next-intl` 4.14.2) build eder ve tarayıcıya gönderilen kodu ölçer.

- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Temel rakamlar (gzip):

| Kurulum                          | Kütüphane boyutu | Ort. sayfa JS | Diğer locale sızıntısı | Diğer sayfa sızıntısı |
| :------------------------------- | ---------------: | ------------: | ---------------------: | --------------------: |
| Temel (i18n yok)                 |                - |      141.0 KB |                   0.0% |                  0.0% |
| `next-intl`                      |          14.7 KB |      153.6 KB |                   4.2% |                 89.8% |
| `@intlayer/next-intl` (compat)   |           8.0 KB |      148.7 KB |                   0.0% |                  0.0% |
| `next-intlayer` (yerel Intlayer) |           5.5 KB |      141.3 KB |                   0.0% |                  0.0% |

`next-intl` kurulumunda tüm mesajlar ortak bir layout'ta yüklenir. Bu yüzden bir sayfaya gönderilen metnin 89.8%'i başka sayfalara aittir.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="next-intl ile hâlâ setRequestLocale'e ihtiyacım var mı?">

`src/i18n/request.ts` locale'i `next/root-params` üzerinden okuyorsa Next.js 16.3'ten itibaren hayır. 15.5 ile 16.2 arasında önce `experimental.rootParams` ayarını açın. Daha eski sürümlerde, statik olmasını istediğiniz her layout ve sayfada çağırın.

</Question>

<Question title="next-intl, Next.js 16 ve proxy.ts ile çalışır mı?">

Evet. Next.js 16, `middleware.ts` dosyasının adını `proxy.ts` olarak değiştirir. Dosyanın içeriği değişmez.

</Question>

<Question title="NextIntlClientProvider'a ihtiyacım var mı?">

Yalnızca next-intl hook'larını çağıran Client Components için. Server Components, request config'i doğrudan okur.

</Question>

<Question title="Intlayer kullanmak için next-intl kodumu yeniden yazmam gerekir mi?">

Hayır. `@intlayer/next-intl` aynı API'ye sahiptir, bu yüzden `useTranslations` ve `getTranslations` çağrılarınız kalır. `useIntlayer` hook'una component component geçebilir ya da hiç geçmeyebilirsiniz.

</Question>

<Question title="next-intl mi, next-i18next mi?">

İkisi de App Router ile çalışır. next-intl ICU mesajlarını, next-i18next ise i18next formatını ve plugin'lerini kullanır. Bkz. [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Daha fazlası

- [next-intl'den Intlayer'a geçiş](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Next.js 16 ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [`intlayer init` referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)
- [i18n benchmark paketi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
