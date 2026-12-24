---
createdAt: 2025-03-25
updatedAt: 2026-12-23
priority: 9
title: "TanStack Start + Solid (1 & 2) i18n: eksiksiz çeviri rehberi"
description: "Solid kullanan TanStack Start'ta Intlayer kurulumu: rotalarda locale parametresi, reaktif çevrilmiş içerik, yerelleştirilmiş head metadata ve hreflang."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Tanstack Start
  - Solid
  - i18n
  - TypeScript
  - Yerel Ayar Yönlendirmesi
slugs:
  - doc
  - environment
  - tanstack-start
  - solid
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-solid-template
applicationShowcase: https://tanstack-start-solid.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Bilinmeyen öneklere ve yollara gerçek bir 404 durum koduyla yanıt verin. `contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Meta verileri, kullanımdan kaldırılan `getIntlayerAsync` yerine `await getIntlayer` ile oku. Yerelleştirilmiş linkler ve navigasyon için `localize` kullanımı"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Kod örneklerine Solid 2 / Solid 1 sekmeleri eklendi"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Solid 1 ve Solid 2 desteğini belgele. LocalizedLink içinde göreli hedefleri ve params reducer'larını koru, dil değiştiricide değiştirici tuşlu tıklamaları yok say"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Rota head fonksiyonlarında meta veri sözlüklerinin statik, dinamik ve önbellekli dinamik çözümlemesinin karşılaştırılması"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 8.5.1
    date: 2026-03-25
    changes: "Tanstack Start Solid.js için eklendi"
author: aymericzip
---

# Intlayer Kullanarak Tanstack Start + Solid.js Web Sitenizi Çevirin

## İçindekiler

<TOC/>

Bir TanStack Start + Solid.js uygulamasına Intlayer ekleyin: her dil için ayrı bir URL (`/about`, `/fr/about`), çevrilmiş sayfalar ve metadata, bir dil değiştirici ve yerelleştirilmiş bir sitemap. İçerik TypeScript ile tiplendirilmiştir.

## Neden alternatifler yerine Intlayer?

Intlayer'ın `react-i18next` ve `i18next`'ten farkı:

<AccordionGroup>
<Accordion header="Tam TanStack Start kapsamı">

Intlayer, **çok dilli yönlendirme**, **site haritası** ve uluslararasılaştırmayı (i18n) ölçeklendirmek için gereken tüm özellikleri sunarak TanStack Start ve Solid ile mükemmel çalışacak şekilde optimize edilmiştir.

</Accordion>
<Accordion header="Bundle boyutu">

Bir sayfa, koca bir JSON dosyasını değil, yalnızca bileşenlerinin kullandığı içeriği yükler. Böylece bundle ve sayfa boyutunuz küçülür. [Solid benchmark'ında](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/solid.md) `solid-i18next`, `solid-intlayer`'dan yaklaşık 3,5× daha ağır, `@tolgee/web` ise yaklaşık 3,0× daha ağırdır.

</Accordion>
<Accordion header="Sürdürülebilirlik">

Uygulamanızın içeriğinin kapsamını belirlemek, büyük ölçekli uygulamalar için **bakımı kolaylaştırır**. İçerik kod tabanınızın tamamını gözden geçirmenin zihinsel yükü olmadan, tek bir özellik klasörünü çoğaltabilir veya silebilirsiniz. Ayrıca Intlayer, içeriğinizin doğruluğunu sağlamak için **tamamen tiplendirilmiş (fully typed)tır**.

</Accordion>
<Accordion header="Yapay Zeka Temsilcisi">

İçeriğin bir arada konumlandırılması **Büyük Dil Modellerinin (LLM'ler) ihtiyaç duyduğu bağlamı azaltır**. Intlayer ayrıca eksik çevirileri test etmek için **CLI** gibi bir araç paketiyle birlikte gelir**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**, geliştirici deneyimini (DX) yapay zeka için daha da sorunsuz hale getirmek için ajanlar.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

`intlayer fill`, eksik içeriği CI/CD'niz dahil seçtiğiniz LLM ile çevirir: yalnızca yapay zeka sağlayıcınıza ödeme yaparsınız. Derleyici bileşenlerinizin metnini çıkarır, Intlayer Studio ise arka planda çevirir:

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Büyük JSON dosyalarını bileşenlere bağlamak performans ve tepkime sorunlarına yol açabilir. Intlayer, içerik yüklemenizi derleme sırasında optimize eder.

</Accordion>
<Accordion header="Non-dev ile ölçeklendirme">

Bir i18n çözümünden çok daha fazlası olan Intlayer, **kendi kendine barındırılan bir [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)** çok dilli içeriğinizi **gerçek zamanlı** olarak yönetmenize yardımcı olarak çevirmenler, metin yazarları ve diğer ekip üyeleriyle işbirliğini kusursuz hale getirir. İçerik yerel olarak ve/veya uzaktan depolanabilir.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Tanstack Start Uygulamasında Intlayer Kurulumu İçin Adım Adım Kılavuz

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Tanstack Start için en iyi i18n çözümü mü? Intlayer'ı Keşfedin" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı nasıl uluslararasılaştırırsınız?"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start-solid.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-solid-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub'daki [Uygulama Şablonu](https://github.com/aymericzip/intlayer-tanstack-start-solid-template)na göz atın.

Mevcut bir TanStack Start uygulamasıyla başlayın veya [TanStack Start hızlı başlangıç rehberi](https://tanstack.com/start/latest/docs/framework/solid/quick-start) ile yeni bir tane oluşturun. Solid 2 için TanStack Start `rc` etiketiyle yayınlanır: `@tanstack/solid-start@rc` ve `@tanstack/solid-router@rc` paketlerini yükleyin.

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

Komut framework'ünüzü ve paket yöneticinizi algılar, ardından:

- stack'inize uygun Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- `intlayer()` plugin'ini `vite.config.ts` dosyasına ekler ve TanStack Router'ın `.content` dosyalarını route olarak görmesini engeller
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca locale'in URL'lerinizde nasıl görüneceğini ve içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin, locale'lerinizi `intlayer.config.ts` dosyasına ekleyin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer solid-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer solid-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Yapılandırma yönetimi, çeviri, [içerik bildirimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md), dönüştürme ve [CLI komutları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) için uluslararasılaştırma araçları sağlayan temel paket.

- **solid-intlayer**
  Intlayer'ı Solid uygulamasına entegre eden paket. Solid uluslararasılaştırması için bağlam sağlayıcıları (context providers) ve hook'lar sunar.

> `solid-intlayer`, aynı paket ve aynı API ile hem Solid 1.9'u hem Solid 2'yi destekler. Kurulu `solid-js` sürümünü çalışma zamanında algılar ve Solid'in Vite eklentisi bileşenlerini uygulamanızın kendi Solid runtime'ı ile derler (`solid` export koşulu aracılığıyla). Herhangi bir yapılandırma gerekmez.

- **vite-intlayer**
  Intlayer'ı [Vite paketleyici](https://vite.dev/guide/why.html#why-bundle-for-production) ile entegre etmek için Vite eklentisini ve kullanıcının tercih ettiği yerel ayarı algılamak, çerezleri yönetmek ve URL yönlendirmesini işlemek için ara yazılımı (middleware) içerir.

</Step>
<Step number={3} title="Projenizin Yapılandırılması">

### Mimari

Bu mimaride, tüm yerelleştirilmiş rotalar Solid'de `{-$locale}` rota segmenti altında yer alır. Bu yaklaşım, her dilin özel bir URL'ye sahip olmasını sağlarken otomatik yerel ön eki, doğrulama ve SEO optimizasyonuna olanak tanır.

```bash
.
├── src
│   ├── components
│   │   ├── Header.content.ts
│   │   ├── Header.tsx
│   │   ├── LocaleSwitcher.content.ts
│   │   ├── LocaleSwitcher.tsx
│   │   └── LocalizedLink.tsx
│   ├── contents
│   │   └── page.content.ts
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── $.tsx                 # Catch-all: 404 for unknown paths
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Yapılandırma

Uygulamanızın dillerini bildirin:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Bu yapılandırma dosyası aracılığıyla, yerelleştirilmiş URL'leri, ara yazılım yönlendirmesini, çerez adlarını, içerik bildirimlerinizin konumunu ve uzantısını yapılandırabilir, konsoldaki Intlayer günlüklerini devre dışı bırakabilir ve daha fazlasını yapabilirsiniz. Kullanılabilir parametrelerin tam listesi için [yapılandırma dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)na bakın.

- [yapılandırma dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={4} title="Intlayer'ı Vite Yapılandırmanıza Entegre Edin">

Bite yapılandırmanıza intlayer eklentisini ekleyin:

```typescript fileName="vite.config.ts"
import { intlayer } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> `intlayer()` Vite eklentisi, Intlayer'ı Vite ile entegre etmek için kullanılır. İçerik bildirim dosyalarının oluşturulmasını sağlar ve geliştirme modunda bunları izler. Vite uygulaması içinde Intlayer ortam değişkenlerini tanımlar. Ayrıca, performans yükünü azaltmak için takma adlar (aliases) sağlar.

</Step>
<Step number={5} title="Kök Düzeni (Root Layout) Oluşturma">

`useParams` URL'deki locale'i okur; bu değer `<html>` üzerinde `lang` ve `dir` ayarlar ve `IntlayerProvider`'a aktarılır:

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { Loading, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Loading>{props.children}</Loading>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

> Solid 2'de `<HeadContent />` hydration script'ini de render eder ve `<Loading>`, `<Suspense>`'in yerini alır.

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { HydrationScript } from "solid-js/web";
import { Suspense, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HydrationScript />
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Suspense>{props.children}</Suspense>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

</Tab>
</Tabs>

</Step>
<Step number={6} title="Yerel Ayar Düzeni Oluşturma">

Yerel ayar önekini işleyen ve doğrulama gerçekleştiren bir düzen oluşturun. Bu düzen, yalnızca geçerli yerel ayarların işlenmesini sağlayacaktır.

> Rota düzeyinde yerel ayar önekini doğrulamanız gerekmiyorsa bu adım isteğe bağlıdır.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Tanımlı bir yerel ayar değil (`/xx`, `/concept`): yönlendirme yapmadan, yerinde 404 yanıtı ver
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Burada, `{-$locale}` geçerli yerel ayarla değiştirilen dinamik bir rota parametresidir. Bu gösterim, bu slotu isteğe bağlı hale getirerek `'prefix-no-default'` vb. yönlendirme modlarıyla çalışmasına olanak tanır.

> Aynı rotada birden fazla dinamik segment kullanırsanız bu slotun sorunlara neden olabileceğini unutmayın (ör: `/{-$locale}/other-path/$anotherDynamicPath/...`).
> `'prefix-all'` modu için slotu `$locale` olarak değiştirmeyi tercih edebilirsiniz.
> `'no-prefix'` veya `'search-params'` modu için slotu tamamen kaldırabilirsiniz.

</Step>
<Step number={7} title="İçeriğinizi Bildirin">

Çevirileri depolamak için içerik bildirimlerinizi oluşturun ve yönetin:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> İçerik bildirimleriniz uygulamanızın herhangi bir yerinde tanımlanabilir: projedeki tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. Nerede aranacaklarını sınırlamak için [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın.

> Daha fazla ayrıntı için [içerik bildirimi dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)na bakın.

- [içerik bildirimi dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={8} title="Yerel Ayara Duyarlı Bileşenleri ve Hook'ları Kullanın">

Üç yaklaşımdan birini seçin: küçük bir bileşen (en hafifi), `localize()` (router'ın tiplerini korur) veya plugin'in `navigation` seçeneği (import değişikliği gerektirmez, mevcut uygulamalar için).

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

`{-$locale}` segmentini ekleyen ve `locale` parametresini ayarlayan bir bileşen:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link, type LinkComponentProps } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = (props: LocalizedLinkProps) => {
  const { locale } = useLocale();
  const localePrefix = () => getPrefix(props.locale ?? locale()).localePrefix;

  return (
    <Link
      {...props}
      to={`/{-$locale}${props.to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix() } as LinkComponentProps["params"]}
    />
  );
};
```

Kodda hedefi aynı şekilde yerelleştirin. Aşağıdaki hook ile `navigate({ to: "/about" })` `/fr/about` adresine gider:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale()).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

TanStack Router'ın `Link` ve `navigate` öğelerini `localize` ile sarın, böylece mevcut dilde gezinirler:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

`localize` TanStack'in tiplerini korur ve `prefix` sayesinde `to`, rotalarınızı `{-$locale}` segmentiyle ya da onsuz kabul eder: hem `to="/about"` hem de `to="/{-$locale}/about"` önerilir, bilinmeyen bir rota ise tip hatası verir. Intlayer prefix'i ekler ve `locale` parametresini ayarlar: Fransızcada `/fr/about`, varsayılan dilde `/about`.

`useLocalizedNavigate` TanStack'in tiplerini korur: rotayı segmentiyle birlikte yazın, `navigate({ to: "/{-$locale}/about" })`, Intlayer da `locale` parametresini ayarlar.

- Başka bir dile link vermek için `locale` geçin: `<LocalizedLink to="/about" locale="es" />` `/es/about` adresine gider.
- Dil değiştiricideki `to={pathWithoutLocale()}` gibi çalışma zamanında hesaplanan bir yol da kabul edilir ve yerelleştirilir.
- `prefix`, route'larınızda dili taşıyan segmenttir: zorunlu bir segment için `"$locale"` (`prefix-all` modu). `no-prefix` ve `search-params` modlarında yok sayılır: yollar olduğu gibi kalır ve `search-params` `?locale=` ekler.
- `prefix` ile `params` ve `search` hedefe göre kontrol edilmez. TanStack'in kontrollerini korumak için `prefix` olmadan `localize(Link)` kullanın ve rota kalıbını yazın: `to="/{-$locale}/about"`.
- Göreli hedefler (`.`, `..`), diğer siteler ve dosyalar olduğu gibi kalır.

  </Tab>
  <Tab label="Plugin" value="plugin">

`navigation` seçeneği, build sırasında yalnızca sizin kodunuzda `Link`, `Navigate`, `useNavigate` (`@tanstack/solid-router`) öğelerini yerelleştirir: import'lar değişmez ve `<Link to="/{-$locale}/about">` `/fr/about` adresine gider.

```ts fileName="vite.config.ts"
import solidPlugin from "@solidjs/vite-plugin";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    tanstackStart(),
    solidPlugin({ ssr: true }),
    intlayer({
      navigation: tanstackRouterNavigation({
        framework: "solid",
        prefix: "{-$locale}",
      }),
    }),
  ],
});
```

`prefix`, route'larınızda dili taşıyan segmenttir: bu rehberde `{-$locale}`, zorunlu bir segment için `$locale` (`prefix-all` modu). Intlayer, başlangıçta route'larınız bu segmentle veya `routing.mode` ayarınızla eşleşmediğinde uyarır.

Plugin ile linkler mevcut dili izler. Başka bir dile giden link için, örneğin bir dil değiştiricide, `localize()` ve onun `locale` prop'unu kullanın (önceki sekme).

  </Tab>
</Tabs>

#### Hangi yaklaşımı seçmeliyim?

|                           | Bileşen                      | `localize()`                                                        | Plugin                                  |
| ------------------------- | ---------------------------- | ------------------------------------------------------------------- | --------------------------------------- |
| Ağırlık                   | en hafif                     | hafif runtime yükü, biraz daha büyük bundle                         | hafif runtime, build sırasında bağlanır |
| Tip güvenliği             | yazdığınız tipler kadar katı | route'lar denetlenir, `prefix` ile `params` ve `search` denetlenmez | her `to` içinde `{-$locale}` zorunlu    |
| Özelleştirme              | tam, kod sizindir            | bir mapper ile                                                      | yalnızca preset seçenekleri             |
| Değiştirilecek import'lar | her `Link` ve `useNavigate`  | her `Link` ve `useNavigate`                                         | yok                                     |
| En uygun                  | tam kontrol                  | TanStack tipleriyle temiz kod                                       | mevcut bir codebase'i taşımak           |

</Step>
<Step number={9} title="Sayfalarınızda Intlayer'ı Kullanın">

> Varsayılan olarak **`useIntlayer`** kullanın: bileşenler içinde içerik okumanın önerilen yoludur ve derleyici onu render edilen yerel ayara çözer. `getIntlayer` işlevine yalnızca Solid ağacının dışında başvurun: rota `head`'i, loader'lar ve sunucu işlevleri.

Uygulamanız genelinde içerik sözlüklerinize erişin:

#### Yerelleştirilmiş Ana Sayfa

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "@/components/LocalizedLink";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");

  return (
    <main>
      <h1>{content.meta.title}</h1>
      <p>{content.meta.description}</p>
      <div>
        <LocalizedLink to="/">{content.links.home}</LocalizedLink>
        <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
      </div>
    </main>
  );
}
```

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Solid'de, `useIntlayer` reaktif içerik döndürür (örneğin, `content`). Özelliklerine doğrudan erişebilirsiniz.
>
> `useIntlayer` hook'u hakkında daha fazla bilgi edinmek için [dokümantasyon](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useIntlayer.md)a bakın.

- [useIntlayer Hook Dokümantasyonu | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Yerel Ayar Değiştirici Bileşeni Oluşturma">

Kullanıcıların dilleri değiştirmesine olanak tanıyan bir bileşen oluşturun:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { useLocation } from "@tanstack/solid-router";
import { getLocaleName, getPathWithoutLocale } from "intlayer";
import { For } from "solid-js";
import { useLocale } from "solid-intlayer";
import { LocalizedLink } from "./LocalizedLink";

export const LocaleSwitcher = () => {
  const location = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = () => getPathWithoutLocale(location().pathname);

  return (
    <div class="flex flex-row gap-2">
      <For each={availableLocales}>
        {(localeEl) => (
          <LocalizedLink
            aria-current={localeEl === locale() ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale()}
          >
            {getLocaleName(localeEl)}
          </LocalizedLink>
        )}
      </For>
    </div>
  );
};

export default LocaleSwitcher;
```

> Solid'de, `useLocale`dan gelen `locale` bir **signal accessor**'dur. Reaktif olarak geçerli değerini okumak için `locale()` (parantezli) kullanın.
>
> `useLocale` hook'u hakkında daha fazla bilgi edinmek için [dokümantasyon](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useLocale.md)a bakın.

- [useLocale Hook Dokümantasyonu | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML Özniteliklerinin Yönetimi">

Adım 5'teki gibi kök bileşen locale'i URL'den okur ve hem sunucuda hem istemcide `<html>` üzerinde `lang` ve `dir` ayarlar:

```tsx fileName="src/routes/__root.tsx"
const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
};
```

</Step>
<Step number={12} title="Ara Yazılım Ekleme">

v9'dan beri `intlayer()` eklentisi bir proxy içerir. Locale içermeyen bir URL'de önce locale çerezini, sonra tarayıcının dillerini okur ve doğru dile yönlendirir. API rotalarınıza dokunmaması için `ignore` kullanın. Proxy locale'i URL'den okur ve locale cookie'sini ayarlar. Hiçbir locale algılanmazsa varsayılan locale'e yönlendirir.

> Üretimde `intlayerProxy`yi kullanmak için `vite-intlayer` paketini `devDependencies`dan `dependencies`e taşımanız gerektiğini unutmayın.

> Kapatmak için `intlayer.config.ts` dosyasında `routing.enableProxy` değerini `false` yapın. `intlayerProxy()`'yi ayrıca kaydetmek isteğe bağlıdır: geriye dönük uyumluluk ve plugin sırasını kontrol etmesi gereken kurulumlar için korunmuştur.

- [v9 sürüm notlarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solid from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solid({ ssr: true }),
  ],
});
```

</Step>
<Step number={13} title="Meta Verilerinizi Uluslararasılaştırın">

<Tabs>

<Tab label="Statik çözümleme" value="static">

`getIntlayer`, tüm bildirilen yerel ayarları içeren **birleştirilmiş** sözlük üzerinden senkron olarak çözümlenir. `head` senkron kalır ve hiçbir şey beklenmez, ancak tüm çok dilli sözlük tarayıcıya gönderilen rota parçasına dahil edilir.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // The path for this route

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Küçük meta veri sözlükleri, az sayıda yerel ayar veya prototipleme aşaması için idealdir.

</Tab>

<Tab label="Dinamik çözümleme" value="dynamic">

`await` ile kullanıldığında `getIntlayer` (**v9.11** sürümünden itibaren kullanılabilir), `importMode` değeri `dynamic` veya `fetch` olan sözlüklerde birleştirilmiş sözlük yerine yerel ayar başına chunk'ı yükler. Böylece bir sayfa yalnızca render ettiği yerel ayarı gönderir.

Sözlüğü rota `loader`'ında çözün ve `head`'de `loaderData`'dan geri okuyun. Eşleşen rotaların yükleyicileri paralel olarak çalışır ve `staleTime: Infinity`, TanStack Router'a sonucun hiçbir zaman eski olmadığını söyler, bu nedenle yerel başına parça bir kez çözülür ve daha sonra router önbelleğinden sunulur, `head`'i senkron bırakır.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Resolved in parallel with the other matched routes, off the head critical path
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // The dictionary never changes for a given locale: resolve the chunk once
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // The path for this route

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head`, loader tamamlanmadan önce çağrılabilir; bu nedenle `loaderData` muhtemelen `undefined` olarak tiplenir. Optional chaining'i koruyun veya yedek bir başlık döndürün.

Yerel başına parçayı, head kritik yolunda maliyetini ödemeden tutarsınız. Fiyat geliştirici deneyimidir: içeriğin `loaderData` aracılığıyla yükleyiciden `head`'e açıkça iletilmesi gerekir.

> Neden `await getIntlayer` doğrudan `head` içinde kullanılmıyor? `head` her rota eşleşmesinde yeniden çalışır ve ek istekler oluşturur; ayrıca chunk'ı belge render'ının kritik yolunda yükler, bu da **LCP**'yi düşürür.

</Tab>

</Tabs>

#### Hangi çözümlemeyi seçmeliyim?

|                          | Statik çözümleme             | Dinamik çözümleme                            |
| ------------------------ | ---------------------------- | -------------------------------------------- |
| API                      | `getIntlayer`                | `loader` içinde `await getIntlayer` (v9.11+) |
| `head` imzası            | senkron                      | senkron, `loaderData` okur                   |
| Gönderilen yerel ayarlar | bildirilen tüm yerel ayarlar | yalnızca istenen yerel ayar                  |
| İstemci gezinmeleri      | çözümlenecek bir şey yok     | router önbelleğinden sunulur                 |
| Geliştirici deneyimi     | en basiti                    | içerik `loaderData` üzerinden taşınır        |

</Step>
<Step number={14} title="Sunucu aksiyonlarınızda yerel ayarı alın">

Server function'larda ve API endpoint'lerinde `intlayer`'ın `getLocale` fonksiyonu isteğin locale'ini okur.

İşte TanStack Start'ın sunucu fonksiyonlarını kullanan bir örnek:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/solid-start";
import { getRequestHeader } from "@tanstack/solid-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // İstekten çerezi al (varsayılan: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // İstekten başlığı al (varsayılan: 'x-intlayer-locale')
    // Accept-Language anlaşması kullanılarak geri dönüş (fallback)
    getHeader: (name) => getRequestHeader(name),
  });

  // getIntlayer() ile alınan bazı içerikler
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Bulunamayan sayfaları yönetme">

Bir kullanıcı var olmayan bir sayfayı ziyaret ettiğinde, özel bir bulunamadı sayfası görüntüleyebilirsiniz ve yerel ayar öneki bulunamadı sayfasının tetiklenme şeklini etkileyebilir.

#### TanStack Router'ın yerel ayar önekleriyle 404 işlemesini anlama

Yerelleştirilmiş route'lar üç parça gerektirir:

1. **Özel 404 rotası**: 404 kullanıcı arabirimini görüntülemek için belirli bir rota
2. **Rota düzeyinde doğrulama**: Yerel ayar öneklerini doğrular ve bilinmeyenlere 404 yanıtı verir
3. **Catch-all rotası**: Yerel ayar segmentindeki eşleşmeyen tüm yolları yakalar

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/solid-router";

// Bu, özel bir /[locale]/404 rotası oluşturur
// Hem doğrudan bir rota olarak kullanılır hem de diğer dosyalarda bir bileşen olarak içe aktarılır
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// `route.tsx` dosyasının `notFoundComponent` olarak kullanabilmesi için ayrı olarak dışa aktarılır
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad, rota işlenmeden (render) önce çalışır (hem sunucu hem istemci)
  // Yerel ayar önekini doğrulamak için ideal yerdir
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Tanımlı bir yerel ayar değil (`/xx`, `/concept`): yönlendirme yapmadan, yerinde 404 yanıtı ver
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent, bir alt rota mevcut olmadığında çağrılır
  // ör: /en/var-olmayan-sayfa /en düzeni içinde bunu tetikler
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/solid-router";

// $ (splat/catch-all) rotası, diğer rotalarla eşleşmeyen tüm yollarla eşleşir
// ör: /en/derin/ic-ice/gecersiz/yol
// Bu, bir yerel ayar içindeki TÜM eşleşmeyen yolların 404 sayfasını göstermesini sağlar
// Bu olmadan, derin eşleşmeyen yollar boş bir sayfa veya hata gösterebilir
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()`, layout'un `notFoundComponent` bileşenini render eder ve 404 durum kodu gönderir
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Bileşenlerinizden içeriği çıkartın" isOptional={true}>

Mevcut bir kod tabanınız varsa, binlerce dosyayı dönüştürmek zaman alıcı olabilir.

`intlayer extract` metni bileşenlerinizden çıkarır ve her birinin yanına bir `.content` dosyası yazar. Derleyici aynısını her build'de yapar.

- [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [çıkartıcı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Seçenekler `intlayer.config.ts` dosyasının `compiler` bölümündedir:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Yapılandırmanızın geri kalanı
  compiler: {
    /**
     * Derleyicinin etkinleştirilip etkinleştirilmeyeceğini belirtir.
     */
    enabled: true,

    /**
     * Dönüştürüldükten sonra bileşenlerin kaydedilip kaydedilmeyeceğini belirtir.
     *
     * - `true` ise, derleyici diskteki bileşen dosyasını yeniden yazacaktır. Böylece dönüşüm kalıcı olacak ve derleyici bir sonraki işlem için dönüşümü atlayacaktır. Bu şekilde, derleyici uygulamayı dönüştürebilir ve ardından kaldırılabilir.
     *
     * - `false` ise, derleyici `useIntlayer()` fonksiyon çağrısını yalnızca derleme çıktısındaki koda enjekte ederek temel kod tabanını olduğu gibi tutacaktır. Dönüşüm yalnızca bellekte yapılacaktır.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract komutu'>

Bileşenlerinizi dönüştürmek ve içeriği çıkartmak için çıkartıcıyı çalıştırın

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Babel derleyicisi'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

`intlayerCompiler` eklentisini dahil etmek için `vite.config.ts` dosyanızı güncelleyin:

```ts fileName="vite.config.ts"
import { intlayer, intlayerCompiler } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Bileşenlerinizi dönüştürmek ve içeriği ayıklamak için uygulamanızı derleyin

```bash packageManager="npm"
npm run build # veya npm run dev
```

```bash packageManager="pnpm"
pnpm run build # veya pnpm run dev
```

```bash packageManager="yarn"
yarn build # veya yarn dev
```

```bash packageManager="bun"
bun run build # veya bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pre-render & Generate Sitemap">

Intlayer, uygulamanız için kolayca bir sitemap oluşturmanıza yardımcı olmak için yerleşik bir sitemap oluşturucusu ile gelir. Yerelleştirilmiş rotaları işler ve arama motorları için gerekli metaveriyi ekler.

> Intlayer tarafından oluşturulan sitemap, `xhtml:link` namespace'ini (Hreflang XML Extensions) destekler. Yalnızca ham URL'leri listeleyen varsayılan sitemap oluşturucularının aksine, Intlayer bir sayfanın tüm dil sürümleri arasında gerekli çift yönlü bağlantıları otomatik olarak oluşturur (örneğin, `/about`, `/fr/about` ve `/es/about`). Bu, arama motorlarının doğru dil sürümünü doğru kitleye dizine eklemesini ve sunmasını sağlar.

Bunu kullanmak için, öncelikle `vite.config.ts` dosyanızı yerelleştirilmiş rotalarınız için ön işlemeyi etkinleştirmek ve varsayılan TanStack Start sitemap oluşturmasını devre dışı bırakmak üzere yapılandırmanız gerekir.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... diğer importlar

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... diğer pluginler
    tanstackStart({
      // ... diğer config
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Ardından, `generateSitemap` fonksiyonunu kullanan bir `src/routes/sitemap[.]xml.ts` route oluşturun:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/solid-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="TypeScript'i Yapılandırın">

Intlayer, TypeScript'in avantajlarından yararlanmak ve kod tabanınızı daha güçlü hale getirmek için modül genişletme (module augmentation) kullanır.

TypeScript yapılandırmanızın otomatik olarak oluşturulan türleri içerdiğinden emin olun:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    jsx: "preserve",
    jsxImportSource: "@solidjs/web", // Solid 1: solid-js
  },
  // ... mevcut ayarlarınız
  include: [
    // ... mevcut içerikleriniz (includes)
    ".intlayer/**/*.ts", // Otomatik olarak oluşturulan türleri dahil edin
  ],
}
```

</Step>

</Steps>

### Git Yapılandırması

`.intlayer` klasörü içerik dosyalarınızdan oluşturulur, bu yüzden onu Git'in dışında tutun.

`intlayer init` bunu sizin için yapar:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları yoksay
.intlayer
```

## VS Code Uzantısı

Intlayer ile geliştirme deneyiminizi iyileştirmek için resmi **Intlayer VS Code Uzantısı**nı yükleyebilirsiniz.

- [VS Code Marketplace'ten Yükle](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Bu uzantı şunları sunar:

- Çeviri anahtarları için **Otomatik Tamamlama**.
- Eksik çeviriler için **Gerçek zamanlı hata tespiti**.
- Çevrilmiş içeriğin **Satır içi önizlemeleri**.
- Çevirileri kolayca oluşturmak ve güncellemek için **Hızlı eylemler**.

Uzantının nasıl kullanılacağı hakkında daha fazla ayrıntı için [Intlayer VS Code Uzantısı dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)na bakın.

- [Intlayer VS Code Uzantısı dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

## Daha İleri Gitmek

Çevirmenler metni çalışan uygulamada veya kodun dışında, Intlayer Studio'da düzenleyebilir:

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Dokümantasyon Referansları

- [Intlayer Dokümantasyonu](https://intlayer.org)
- [Tanstack Start Dokümantasyonu](https://tanstack.com/start/latest)
- [useIntlayer hook'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useIntlayer.md)
- [useLocale hook'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/solid-intlayer/useLocale.md)
- [İçerik Bildirimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)
- [Yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer Solid 2'yi destekliyor mu?">

Evet. `solid-intlayer`, aynı paketten ve aynı API ile (`IntlayerProvider`, `useIntlayer`, `useLocale` vb.) Solid 1.9 ve Solid 2 ile çalışır. Kurulu `solid-js` sürümünü çalışma zamanında algılar ve uygun primitive'leri kullanır, örneğin dinamik sözlükler için Solid 1'de `<Suspense>`, Solid 2'de `<Loading>`. Hangi Solid sürümünü kullanacağınıza framework'ünüz karar verir, Intlayer da ona uyar. Eksiksiz bir Solid 2 kurulumu [Vite + Solid örneğinde](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app) bulunur.

- [Vite + Solid örneği](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="TanStack Start ve Solid uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

TanStack Start bir i18n katmanı sunmaz ve Solid ekosistemindeki seçenekler sınırlıdır:

- **`@solid-primitives/i18n`**: kendiniz oluşturup router'a bağladığınız düz bir sözlük.
- **Solid sarmalayıcılı `i18next`**: olgun kataloglar, ancak TanStack router, `head` fonksiyonu veya ön render aşamasıyla entegrasyon yok.
- **`Paraglide`**: derlenmiş mesajlar, yalnızca mesaj katmanına odaklanır.
- **`Intlayer`**: her bileşenin yanında veya [merkezi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) içerik, build sırasında derleme, tipli anahtarlar, yerelleştirilmiş routing, sitemap, AI çevirisi, görsel editör ve Intlayer Studio.

[Neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) ve [TanStack Start i18n benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) sayfalarına bakın.

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)
- [TanStack Start için en iyi i18n çözümü: 2027 benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

</Question>
<Question title="i18n TanStack Start paket boyutuma ne kadar ekler?">

Bir sayfa göstermediği metni indirmez: derleyici `useIntlayer` çağrılarını bileşenin kullandığı girdilerle değiştirir ve [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) bunları dile göre böler. Bu, namespace tabanlı bir kurulumdan çok daha azdır: sunucuda render edilen işaretleme içeriğini sunucuda çözer, kullanılmayan key'ler ve diller atılır. [Solid benchmark'ının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/solid.md) statik kurulumlarında sayfa bundle'ı ortalama Intlayer ile ~35,4 KB, Tolgee ile ~91,8 KB'dir. [Bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) sayfalarına bakın.

- [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [TanStack Start için en iyi i18n çözümü: 2027 benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

</Question>
<Question title="@solid-primitives/i18n veya i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Büyük ölçüde. İçeriği taşımak için [i18next geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) izleyin. Kademeli olarak da geçebilirsiniz: [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) mevcut JSON kataloglarınızı doğruluk kaynağı olarak tutar ve onlardan Intlayer sözlükleri üretir; böylece bileşenleri tek tek taşırken iki katman senkron kalır.

- [i18next geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [Sync JSON eklentisi: i18n JSON dosyalarınızı koruyun](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) bileşenlerinizdeki metni çıkarır ve her birinin yanına bir `.content` dosyası yazar. Metinleri tek tek bir kataloğa kopyalamak yerine bir diff incelersiniz. Bu kılavuzun 16. adımı bunu anlatır.

[Derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) aynı işi her build'de yapar. Her değişiklikte JSX, TSX, Vue ve Svelte kaynaklarınızı tarar, sözlükleri üretir ve hot module replacement ile senkron tutar; elle bakılacak key kalmaz.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

İkisi de statik analize dayanır: API hata kodları veya CMS alanları gibi yalnızca çalışma zamanında var olan metinlerin yine tanımlanması gerekir. Büyük bir codebase'de derleyici, görünen metni `className="active"` gibi mantıktan ayırmak için birkaç açıklamaya da ihtiyaç duyar. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) ile sonucu siz gözden geçirirsiniz.

- [Extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bileşenden içerik çıkarın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer. Ayrıca tüm referansları bulma ve bir key hiçbir yerde tanımlanmamışsa uyarı da sunar; bu, geçiş sırasında işe yarar.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar. Böylece asistan tahmin yürütmek yerine güncel dokümana göre yanıt verir ve `intlayer fill` gibi komutları kendisi çalıştırabilir.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler. Ayrıca her framework için bir skill vardır; bunlar agent'a routing kurulumunuzu ve içerik node tiplerini öğretir.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler. Diğer kurallar statik sözlük key'lerini ve kullanılmayan içeriği denetler.

</Question>
<Question title="Intlayer burada sunucu tarafı render ve ön render desteği sunuyor mu?">

Evet. İçerik SSR sırasında çözümlenir ve adım 17, yerelleştirilmiş her rota için bir statik belge üreten ön render yapılandırmasını, ayrıca aynı rota tablosundan üretilen yerelleştirilmiş sitemap'i kapsar.

</Question>
<Question title="Yereli değiştirmek tüm uygulamamı yeniden render eder mi?">

Hayır. İçerik Solid sinyalleriyle desteklenir, bu nedenle dil değiştirmek yalnızca değişen değerleri okuyan DOM düğümlerini günceller.

</Question>
<Question title="hreflang etiketlerini ve yerelleştirilmiş site haritasını nasıl eklerim?">

`src/routes/sitemap[.]xml.ts` rotasında yerleşik `generateSitemap` fonksiyonunu kullanın. `xhtml:link` namespace'ini yayınlar; böylece bir sayfanın her dil sürümü diğerlerine çift yönlü bağlanır. Yerelleştirilmiş `head` metadata adım 13'te anlatılır.

</Question>
<Question title="Yerelleştirilmiş rotalarda 404 sayfalarını nasıl yönetirim?">

Adım 15 bunu kapsar. `validatePrefix`, URL'deki yerel segmentinin tanımlı bir yerel olup olmadığını söyler; böylece `/xx/about` yinelenen bir sayfa olarak dizine eklenmek yerine gerçek bir 404 döndürür.

</Question>
<Question title="URL'ye yerel koymak zorunda mıyım?">

Hayır. `routing.mode` ayarı `"prefix-no-default"` (varsayılan), `"prefix-all"`, `"no-prefix"` ve `"search-params"` değerlerini kabul eder; `routing.domains` ise her locale'i kendi alan adına eşler. Bkz. [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md).

- [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Question>
<Question title="Mevcut rotayı koruyan bir dil değiştirici nasıl oluşturulur?">

Adım 10 bileşeni gösterir. `useLocale` aktif yereli, mevcut yerelleri ve seçimi kalıcı kılan bir setter sunar; `locale` prop'lu `LocalizedLink` ise geçerli yola hedef dilde bağlantı verir, böylece kullanıcı aynı sayfada kalır.

</Question>
<Question title="Uygulamayı AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın. Eksik çevirileri seçtiğiniz LLM ile kendi sağlayıcınız ve API anahtarınızı kullanarak tamamlar ve `--git-diff` işlemi daldaki değişikliklerle sınırlar. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer çoğulları, cinsiyeti ve zengin metni (rich text) destekliyor mu?">

Evet: [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) ve [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Çevirmenler koda dokunmadan içeriği nasıl düzenleyebilir?">

Kendi altyapınızda çalışan ve herkesin metinleri çalışan uygulamada yerinde düzenlemesine olanak tanıyan [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) veya içeriği kod dağıtımı olmadan güncellenebilecek şekilde dışsallaştıran [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) aracılığıyla.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Question>
<Question title="Görsel düzenleyicinin maliyeti nedir? İhtiyacım yoksa gereksiz yere yük oluşturur mu?">

[Intlayer görsel düzenleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ayarlanmadığı sürece uygulamanız üzerinde **sıfır maliyete** sahiptir. Ek mantık yalnızca açıkça etkinleştirildiğinde ve ihtiyaç duyulduğunda yüklenir.

- [Intlayer görsel düzenleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

Etkinleştirilse bile maliyet son derece düşüktür (yalnızca etkinleştirildiğinde dinamik olarak yüklenen +5 kB), çünkü mantığın ana kısmı [studio.intlayer.org](https://studio.intlayer.org) üzerindeki sunucu düzenleyicisi veya `intlayer-editor` paketi tarafından işlenir. Görsel düzenlemeye ihtiyaç duymadan yalnızca basit bir çeviri çözümüne ihtiyacınız varsa, Intlayer uygulamanıza hiçbir ek yük getirmez.

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altındadır. Barındırılan Studio isteğe bağlı ücretli bir hizmettir ve ayrıca [kendi sunucunuzda barındırılabilir (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırılabilir (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
