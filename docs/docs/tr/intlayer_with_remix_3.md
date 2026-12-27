---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Remix 3'te Intlayer kurulumu: router middleware'inde locale algılama, çevrilmiş rota işleyicileri ve görünümler, yerelleştirilmiş URL'ler."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Web Standartları
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Yerelleştirilmiş linkler eklendi: `localizeHref`, `localize(redirect)` ve `remix-intlayer` JSX runtime'ı"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer ara yazılımı ve hook'larının kullanımı"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Remix 3 için ilk dokümantasyon"
author: aymericzip
---

# Intlayer Kullanarak Remix 3 Web Sitenizi Çevirin

**Remix 3** uygulamanızda **Intlayer** ile i18n kurun: yerel ayara duyarlı yönlendirme, tip güvenli içerik bildirimleri ve sunucuda oluşturulan JSX bileşenleri, Node.js, Bun, Deno ve Cloudflare Workers üzerinde.

## Remix 3 Nedir?

**Remix 3**, **tamamen web standartları üzerine kurulu, birleştirilebilir ve çalışma zamanından bağımsız bir web framework'üdür**. Bir bundler'a ya da tescilli bir sunucu API'sine bağlı değildir ve tek amaçlı paketler halinde dağıtılır:

- **`remix/fetch-router`** (veya `remix/router`): Fetch API (`Request` ve `Response`) üzerine inşa edilmiş hafif, standartlara uygun yönlendirme.
- **`remix/component`**: Bir JSX bileşen modeli (`jsxImportSource: "remix/component"`). Bir bileşen, tipli bir tanıtıcı (handle) aracılığıyla propları alan ve bir render işlevi döndüren bir kurulum (setup) işlevidir.
- **`remix/middleware/render`**: Her istekte `context.render(<Page />)` kurulumu yaparak JSX ağacını bir HTML `Response` nesnesine aktarır (streaming).
- **`remix/node-fetch-server`**: Node.js için sunucu bağdaştırıcıları ile Bun, Deno ve uç (edge) çalışma zamanları için yerel destek.
- **`remix/cookie`**: Kriptografik olarak imzalanmış çerez ayrıştırma ve serileştirme.

**`remix-intlayer`**, Remix istek bağlamına bağlı bir yerel ayar ara yazılımı ile `react-intlayer`'ın `useIntlayer` / `useDictionary` / `useLocale` hook'larını ekler. **Intlayer** ile derleme zamanı güvenliği, yapay zeka ile otomatik çeviriler, ek yüksüz sunucu oluşturma ve yerel ayar yönlendirmesi elde edersiniz.

## İçindekiler

<TOC/>

## Neden Alternatifler Yerine Intlayer?

`i18next` veya özel çeviri yükleyicilerine kıyasla Intlayer şunları sunar:

<AccordionGroup>
<Accordion header="Tam Remix 3 ve Web Standartları Uyumluluğu">

`remix-intlayer`, Remix 3'ün Fetch router'ına web standartlarına (`Request`, `Response`, `Headers`, `URL`) dayalı bir ara yazılım olarak bağlanır. Yerel ayarı URL yolundan, çerezlerden veya `Accept-Language` başlığından okur ve elle aktarmanıza gerek kalmadan, sizi bir çalışma zamanına kilitlemeden işleyicilere, görünümlere ve `remix/component` bileşenlerine sunar.

</Accordion>
<Accordion header="Tip Güvenli İçerik Bildirimleri">

Gevşek JSON anahtarları ve eksik anahtar yüzünden çalışma zamanı çökmeleri yok. TypeScript bildirilen her yerel ayarı denetler ve bir çeviri eksik veya geçersizse derleme sırasında uyarır.

![home.content.ts içinde TypeScript hatası: en çevirisi eksik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Sunucuda Sıfır Paket Ek Yükü">

Remix 3, JSX'i sunucuda oluşturur ve HTML'i akış olarak gönderir; çıktıya yalnızca istenen yerel ayarın metni ulaşır. Bir bileşen `clientEntry` olarak işaretlenmedikçe hydration paketine veya çeviri kataloğuna gerek yoktur.

</Accordion>
<Accordion header="Yapay Zeka Ajanları ve Otomasyona Hazır">

İçerik bildirimleri (`.content.ts`) rota mantığınızın yanında durur; bu da bir büyük dil modelinin (LLM) ihtiyaç duyduğu bağlamı azaltır. `intlayer fill` ve `intlayer test`, çevirileri CI/CD'de kendi yapay zeka sağlayıcınızın maliyetiyle otomatikleştirir.

</Accordion>
<Accordion header="Görsel Editör ve Intlayer Studio">

Kendi barındırdığınız [Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ve [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md), teknik olmayan editörlerin, çevirmenlerin ve metin yazarlarının kodu yeniden dağıtmadan içeriği güncellemesini sağlar.

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Görsel Editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Adım Adım Kılavuz

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer Kullanarak Uygulamanızı Nasıl Uluslararasılaştırırsınız"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 Şablonu"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub üzerindeki [Uygulama Şablonu](https://github.com/aymericzip/intlayer-remix-3-template) bağlantısına göz atın.

<Steps>
<Step number={1} title="Bağımlılıkları Yükleyin">

Tercih ettiğiniz paket yöneticisini kullanarak `intlayer`, `remix-intlayer` ve `remix` (sürüm 3) paketlerini yükleyin:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Yapılandırma yönetimi, sözlük bildirimi (`t()`, `Dictionary`), CLI araçları ve çalışma zamanı yorumlayıcısı sağlayan çekirdek uluslararasılaştırma motoru.
- **`remix-intlayer`**: Remix 3 entegrasyonu: her isteğin yerel ayarını çözümleyen `intlayer()` yönlendirici ara yazılımı ve bunu sonraki herhangi bir aşamada okuyan `useIntlayer`, `useDictionary` ve `useLocale` hook'ları.
- **`remix`**: `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` ve `remix/node-fetch-server` dışa aktaran birleşik Remix 3 çatı paketi.

</Step>
<Step number={2} title="Intlayer'ı Yapılandırın">

### Mimari

`intlayer()`, `createRouter()` içinde `render()`'dan önce kaydedilir. Router eşleştirmeden önce yerel ayar önekini kaldırır; böylece `src/routes.ts` her rotayı `:locale` segmenti olmadan bir kez bildirir. İsteğin geri kalanı bir `AsyncLocalStorage` kapsamında çalışır, `useIntlayer` / `useLocale` da yerel ayarı bağımsız değişken olmadan okur. İçerik bildirimleri `src/` içinde görünümlerinizin yanında durur:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Yapılandırma

Desteklenen dillerinizi ve uluslararasılaştırma ayarlarınızı bildirmek için projenizin kök dizininde bir `intlayer.config.ts` dosyası oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.TURKISH,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.TURKISH,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.TURKISH,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Ek yapılandırma seçenekleri için [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) başvurun.

- [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={3} title="Çok Dilli İçeriğinizi Bildirin">

Yerelleştirilmiş içeriğinizi bir `.content.ts` dosyasında bildirin:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      tr: "Remix 3'e Hoş Geldiniz",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      tr: "Yerel i18n desteğine sahip, web standartlarına dayalı modüler bir uygulama.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      tr: "Dili değiştir:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer ayrıca JSON, YAML ve CommonJS formatlarını da destekler. [İçerik Bildirimi Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakın.

- [İçerik Bildirimi Dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Intlayer Sözlüklerini Derleyin">

TypeScript türlerini ve çalışma zamanı kayıtlarını oluşturmak için sözlük tanımlarını derleyin:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Bu işlem içeriğinizi `.intlayer` dizininde derleyerek tam TypeScript otomatik tamamlamasını ve hızlı sözlük aramasını etkinleştirir.

</Step>
<Step number={5} title="Intlayer Ara Yazılımını Ekleme">

Remix 3, `createRouter({ middleware: [...] })` aracılığıyla birleştirilebilir bir ara yazılım ardışık düzeni sunar.

`remix-intlayer`, `next-intlayer` ve `vite-intlayer` proxy'lerinin Remix karşılığı olan `intlayer()` ara yazılımını sağlar. Gelen her istek için:

1. `routing.mode`'a göre (varsayılan `prefix-no-default`) **yerel ayarı yönlendirir**. Yerel ayar öneki olmayan bir URL, o yerel ayar önek gerektirmiyorsa dışında, algılanan yerel ayarın (depolama çerezi `INTLAYER_LOCALE` veya özel başlık `x-intlayer-locale`, ardından standart `Accept-Language` anlaşması, ardından `defaultLocale`) yerelleştirilmiş URL'sine yönlendirilir. `/fr/about` gibi önekli bir URL Fransızca olarak **`/about` rotasından** sunulur, `/en/about` `/about`'a yönlendirilir ve `routing.rewrite` kuralları iki yönde de uygulanır (`/fr/about` → `/fr/a-propos`). `search-params` modunda URL yerel ayarı `?locale=` olarak taşır. Statik dosyalar ve `routing.domains` kurulumlarında yerel ayar alan adları diğer entegrasyonlardaki gibi işlenir.
2. **Yerel ayarı çözümler** ve Remix istek bağlamına `locale`, `defaultLocale` ve `availableLocales` ile `context.intlayer` (veya `context.get(Intlayer)`) olarak koyar.
3. Sonraki isteklerin aynı yerel ayarı çözmesi için yapılandırılmış çerez / başlık aracılığıyla **yerel ayarı kalıcı hale getirir**.

Bu yüzden rotalar her yönlendirme modunda `:locale` segmenti olmadan bir kez bildirilir. İsteğin geri kalanı istek bağlamına bağlı bir `AsyncLocalStorage` kapsamında çalışır; hook'lar yerel ayarı rota işleyicilerinde, görünümlerde ve `remix/component` bileşenlerinde bağımsız değişken olmadan okur:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Ara yazılımdan sonraki herhangi bir noktada
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` veya `useIntlayer("faq", { item: 2 })` tek bir çağrı için istek yerel ayarını geçersiz kılar ve `useDictionary(homeContent)` bir anahtar yerine içe aktarılan bir sözlüğü okur. Bir isteğin dışındayken hook'lar varsayılan yerel ayara döner.

> Ara yazılım ayrıca sunucu başladığında Intlayer sözlüklerini hazırlar, böylece eksik bir `intlayer build` kaydı boş bırakmaz.

> Yalnızca locale çözümlemesini korumak ve yönlendirmeyi kendiniz yönetmek için `intlayer.config.ts` içinde `routing.enableProxy: false` ayarlayın. `intlayer({ ignore })` eşleşen istekleri olduğu gibi bırakır (örneğin bir API öneki), `intlayer({ isDevServer })` ise varsayılan `enableProxy` otomatik modunda saklanan locale'in yönlendirmeleri belirleyip belirlemeyeceğini kontrol eder.

</Step>
<Step number={6} title="Tip Güvenli Rotalar Tanımlayın">

Uygulama rotalarınızı `remix/routes` içindeki `route()` ile tanımlayın. Onları yerel ayar segmenti olmadan bir kez bildirin. Ara yazılım her dili bunlardan sunar:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()`, uygulama genelinde tip güvenli URL üretimi sağlar, `getLocalizedPath` da yönlendirme modunu bunlara uygular:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="JSX ile Yerelleştirilmiş Sayfaları İşleyin">

Remix 3, JSX bileşenleri için `remix/component` kullanır. Bir bileşen, bir **render işlevi** döndüren bir **kurulum (setup) işlevidir**. Proplar, tipli bir `handle` aracılığıyla iletilir (örneğin, `handle.props.locale`):

Ara yazılım tarafından çözümlenen yerel ayardan `<html lang="..." dir="...">` niteliklerini ayarlayan paylaşılan bir `Document` kabuğu ile başlayın:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Ardından ana sayfayı oluşturun. `useIntlayer` ile yerelleştirilmiş sözlüğü okur ve router'ın 8. adımda geçtiği `pathname` prop'undan bir dil değiştirici oluşturur:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX, React değildir: `class` olduğu gibi yazılır (`className` de kabul edilir) ve yeniden oluşturmalar `handle.update()` ile açıkça tetiklenir. İnterpole edilen değerler otomatik olarak kaçış karakteriyle korunur. Intlayer hook'ları istek kapsamını okuyan düz işlevlerdir, bu nedenle hem setup işlevinden hem de render işlevinden çağrılabilirler.

</Step>
<Step number={8} title="Yönlendiriciyi ve Sunucuyu Bağlayın">

Ara yazılımları kaydetmek ve rota eylemlerini tanımlamak için `src/router.tsx` dosyasını oluşturun. `context.render()` yardımcısını yüklemek için `remix/middleware/render` kullanın ve JSX bileşeninizi doğrudan iletin:

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render`, ikinci bağımsız değişken olarak isteğe bağlı bir `ResponseInit` kabul eder (ör. `context.render(<NotFoundPage />, { status: 404 })`). Çözümlenen yerel ayar, örneğin bir `Response.json` yükü oluşturmak için işleyiciden `context.intlayer.locale` olarak erişilebilir kalır.

Şimdi Node.js için `remix/node-fetch-server` kullanarak `src/server.ts` dosyasını bağlayın (veya Bun, Deno ya da Cloudflare Workers için `fetch` işleyicisini doğrudan dışa aktarın):

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js HTTP sunucusu
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
  });
}

// Bun / Deno / Cloudflare Workers dışa aktarımı
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Uluslararasılaştırılmış Bağlantılar" isOptional={true}>

Middleware, Fransız ziyaretçileri `/about` adresinden `/fr/about` adresine yönlendirir. Doğrudan yerelleştirilmiş URL'ye link verin: yönlendirmeden kurtulursunuz ve arama motorları doğru URL'yi görür. Bu bileşen `href` değerini isteğin diline göre yerelleştirir:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

Bir route handler içinde yönlendirmeyi aynı şekilde yerelleştirin. Aşağıdaki fonksiyonla `localizedRedirect("/about")` `/fr/about` adresine yönlendirir:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bir route handler içinde `redirect` (`remix/response/redirect`) fonksiyonunu `localize` ile sarın: `localizedRedirect("/about")` `/fr/about` adresine yönlendirir.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Başka bir dile yönlendirmek için `locale` geçin: `localize(redirect, { locale: "es" })("/about")` `/es/about` adresine yönlendirir.

  </Tab>
  <Tab label="Plugin" value="plugin">

JSX import kaynağı olarak `remix/component` yerine `remix-intlayer` kullanın: view'larınızdaki `<a>` öğeleri render sırasında yerelleştirilir, `LocalizedLink` gerekmez ve `<a href="/about">` `/fr/about` adresine gider.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Plugin ile linkler isteğin dilini izler. Başka bir dile giden link, örneğin bir dil değiştiricide, o dili `hreflang` ile belirtir: `<a href="/about" hreflang="es">` `/es/about` adresine gider. Yönlendirmeler için `localize(redirect)` kullanın (önceki sekme).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Çevirileri Denetleyin ve Otomatik Doldurun">

Intlayer, eksik çevirileri denetlemek ve bunları yapay zeka kullanarak otomatik doldurmak için bir CLI sağlar:

```bash packageManager="npm"
# Eksik çevirileri denetle
npx intlayer test

# Eksik çevirileri yapay zeka ile doldur
npx intlayer fill
```

```bash packageManager="pnpm"
# Eksik çevirileri denetle
pnpm dlx intlayer test

# Eksik çevirileri yapay zeka ile doldur
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Eksik çevirileri denetle
yarn dlx intlayer test

# Eksik çevirileri yapay zeka ile doldur
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Eksik çevirileri denetle
bun x intlayer test

# Eksik çevirileri yapay zeka ile doldur
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript Yapılandırması

JSX'i `remix/component` çalışma zamanına yönlendirmek ve oluşturulan `.intlayer` türlerini dahil etmek için `tsconfig.json` dosyasını yapılandırın:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"`, `<HomePage />` ifadesinin React yerine Remix'in `createElement` işlevine çözümlenmesini sağlayan şeydir. Hiçbir React çalışma zamanı yüklenmez.

## Sonuç

Remix 3 ve Intlayer, yerelleştirilmiş pazarlama sayfalarından küresel dağıtılmış, edge'de oluşturulan servislere kadar açık web standartlarına dayalı, yalın, tamamen tipli ve çalışma zamanları arasında taşınabilir bir stack sunar.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Remix 3'te kullanıcının dili nasıl algılanır?">

`intlayer()`'ı `createRouter()` içinde `render()`'dan önce kaydedin. Varsayılan routing modunda önce URL önekini kullanır. Önek yoksa saklanan locale'i (`INTLAYER_LOCALE` cookie'si veya `x-intlayer-locale` header'ı), sonra `Accept-Language`'i, sonra `defaultLocale`'inizi okur. Sonucu istek içinde herhangi bir yerde `useLocale()` ile veya bir handler'da `context.intlayer.locale` olarak okuyun.

</Question>

<Question title="Remix 3 uygulamasına hreflang etiketleri nasıl eklenir?">

Document bileşeninizin `<head>` kısmında locale başına bir `<link rel="alternate">` render edin. `intlayer`'dan `getMultilingualUrls`, bir yolun bildirilen her locale için yerelleştirilmiş URL'sini döndürür:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Arama motorları mutlak `hreflang` linkleri beklediği için her URL'nin başına site origin'inizi ekleyin.

</Question>

<Question title="Intlayer, Cloudflare Workers veya Bun üzerinde Remix 3 ile çalışır mı?">

Evet. `remix-intlayer` bir Fetch router middleware'idir, bu yüzden aynı router Node.js, Bun, Deno ve Cloudflare Workers'ta çalışır. İstek locale'ini `node:async_hooks`'tan `AsyncLocalStorage` içinde tutar. Cloudflare Workers'ta bu modülün kullanılabilmesi için Wrangler yapılandırmanızda `nodejs_compat` compatibility flag'ini etkinleştirin.

</Question>

</FAQ>
