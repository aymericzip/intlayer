---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "TanStack Start'ta Intlayer kurulumu: rotalarda locale parametresi, SSR uyumlu çevrilmiş içerik, yerelleştirilmiş head metadata, hreflang ve sitemap."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Yerel Dil Yönlendirmesi
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Bilinmeyen öneklere ve yollara gerçek bir 404 durum koduyla yanıt verin. `contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Meta verileri, kullanımdan kaldırılan `getIntlayerAsync` yerine `await getIntlayer` ile oku. Yerelleştirilmiş linkler ve navigasyon için `localize` kullanımı"
  - version: 9.8.2
    date: 2026-11-17
    changes: "LocalizedLink içinde göreli hedefleri ve params reducer'larını koru, dil değiştiricide değiştirici tuşlu tıklamaları yok say"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Rota head fonksiyonlarında meta veri sözlüklerinin statik, dinamik ve önbellekli dinamik çözümlemesinin karşılaştırılması"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init komutu ekle"
  - version: 7.4.0
    date: 2025-12-11
    changes: "validatePrefix'i tanıt ve 14. adımı ekle: Yerelleştirilmiş rotalarla 404 sayfalarını ele alma."
  - version: 7.3.9
    date: 2025-12-05
    changes: "13. adımı ekle: Sunucu işlemlerinde locale bilgisini almak (Opsiyonel)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "13. adımı ekle: Nitro'yu uyarla"
  - version: 7.1.0
    date: 2025-11-17
    changes: "getPrefix fonksiyonunu ekleyerek useLocalizedNavigate, LocaleSwitcher ve LocalizedLink için önek varsayılanını düzelt."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Doküman güncellemesi"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Tanstack Start için eklendi"
author: aymericzip
---

# Intlayer ile Tanstack Start sitenizi çevirin

## İçindekiler

<TOC/>

Bir TanStack Start uygulamasına Intlayer ekleyin: her dil için ayrı bir URL (`/about`, `/fr/about`), çevrilmiş sayfalar ve metadata, bir dil değiştirici ve yerelleştirilmiş bir sitemap. İçerik TypeScript ile tiplendirilmiştir.

## Neden alternatifler yerine Intlayer?

Intlayer'ın `react-i18next`, `use-intl` ve `paraglide`'dan farkı:

<AccordionGroup>
<Accordion header="Tam TanStack Start kapsamı">

Intlayer, TanStack Start için tamamen optimize edilmiştir ve **çok dilli yönlendirme**, **çerez yönetimi**, **site haritası oluşturma**, **dinamik içerik yükleme** ve uluslararasılaştırma (i18n) çabalarınızı ölçeklendirmek için gereken tüm özellikleri sağlar.

</Accordion>
<Accordion header="Bundle boyutu">

Bir sayfa, koca bir JSON dosyasını değil, yalnızca bileşenlerinin kullandığı içeriği yükler. Böylece bundle ve sayfa boyutunuz küçülür.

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

![TanStack Start (React) üzerinde gzip ile kütüphane boyutu: react-intlayer 4,8 KiB, lingui 3,7, use-intl 13,0 ve react-i18next 20,0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

TanStack Start üzerinde ölçüldü ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)). Özellik özellik karşılaştırma için [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) sayfasına bakın.

## Tanstack Start Uygulamasında Intlayer Kurulumu için Adım Adım Rehber

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Tanstack Start için en iyi i18n çözümü mü? Intlayer'ı keşfedin" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı nasıl uluslararasılaştıracağınız"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub'da [Uygulama Şablonu](https://github.com/aymericzip/intlayer-tanstack-start-template) sayfasına bakın.

Mevcut bir TanStack Start uygulamasıyla başlayın veya [TanStack Start hızlı başlangıç rehberi](https://tanstack.com/start/latest/docs/framework/react/quick-start) ile yeni bir tane oluşturun.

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
- kök dokümanı `IntlayerProvider` ile sarar; locale URL'nin parçasıysa route'larınızı `{-$locale}` altına taşır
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
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Yapılandırma yönetimi, çeviri, [içerik bildirimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md), dönüştürme ve [CLI komutları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) için uluslararasılaştırma araçları sağlayan temel paket.

- **react-intlayer**
  Intlayer'ı React uygulamasıyla entegre eden paket. React uluslararasılaştırması için bağlam sağlayıcıları ve kancalar sunar.

- **vite-intlayer**
  Intlayer'ı [Vite paketleyicisi](https://vite.dev/guide/why.html#why-bundle-for-production) ile entegre etmek için Vite eklentisini içerir; ayrıca kullanıcının tercih ettiği yereli algılayan, çerezleri yöneten ve URL yönlendirmesini ele alan ara yazılımı da kapsar.

</Step>
<Step number={3} title="Projenizin Yapılandırılması">

### Mimari

Bu mimaride, tüm yerelleştirilmiş rotalar `{-$locale}` rota segmenti altında yer alır. Bu yaklaşım, her dilin özel bir URL'ye sahip olmasını sağlarken otomatik yerel ön eki, doğrulama ve SEO optimizasyonuna olanak tanır.

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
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

> Bu yapılandırma dosyası aracılığıyla, yerelleştirilmiş URL'ler, ara yazılım yönlendirmesi, çerez isimleri, içerik bildirimlerinizin konumu ve uzantısı, Intlayer günlüklerini konsolda devre dışı bırakma ve daha fazlasını ayarlayabilirsiniz. Mevcut parametrelerin tam listesi için [yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakınız.

- [yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={4} title="Intlayer'ı Vite Yapılandırmanıza Entegre Edin">

`intlayer()` eklentisini ekleyin:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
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
    viteReact(),
  ],
});

export default config;
```

> `intlayer()` Vite eklentisi, Intlayer'ı Vite ile entegre etmek için kullanılır. İçerik bildirim dosyalarının oluşturulmasını sağlar ve geliştirme modunda bunları izler. Vite uygulaması içinde Intlayer ortam değişkenlerini tanımlar. Ayrıca performansı optimize etmek için takma adlar sağlar.

</Step>
<Step number={5} title="Kök Düzen (Root Layout) Oluşturma">

`useParams` URL'deki locale'i okur; bu değer `<html>` üzerinde `lang` ve `dir` ayarlar ve `IntlayerProvider`'a aktarılır:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Yerel Dil Düzeni Oluşturma">

Yerel ayar ön ekini işleyen ve doğrulama gerçekleştiren bir düzen oluşturun.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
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

> Burada `{-$locale}`, mevcut yerel ayar ile değiştirilen dinamik bir rota parametresidir. Bu gösterim, slotu isteğe bağlı hale getirerek `'prefix-no-default'` vb. gibi yönlendirme modlarıyla çalışmasına olanak tanır.

> Aynı rotada birden fazla dinamik segment kullanıyorsanız bu slotun sorunlara yol açabileceğini unutmayın (örneğin, `/{-$locale}/other-path/$anotherDynamicPath/...`).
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

> Daha fazla ayrıntı için, [içerik bildirim dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakınız.

- [içerik bildirim dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={8} title="Yerel Dili Algılayan Bileşenler ve Hook'lar Oluşturun">

Üç yaklaşımdan birini seçin: küçük bir bileşen (en hafifi), `localize()` (router'ın tiplerini korur) veya plugin'in `navigation` seçeneği (import değişikliği gerektirmez, mevcut uygulamalar için).

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

`{-$locale}` segmentini ekleyen ve `locale` parametresini ayarlayan bir bileşen:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Kodda hedefi aynı şekilde yerelleştirin. Aşağıdaki hook ile `navigate({ to: "/about" })` `/fr/about` adresine gider:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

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
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

TanStack Router'ın `Link` ve `navigate` öğelerini `localize` ile sarın, böylece mevcut dilde gezinirler:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` TanStack'in tiplerini korur ve `prefix` sayesinde `to`, rotalarınızı `{-$locale}` segmentiyle ya da onsuz kabul eder: hem `to="/about"` hem de `to="/{-$locale}/about"` önerilir, bilinmeyen bir rota ise tip hatası verir. Intlayer prefix'i ekler ve `locale` parametresini ayarlar: Fransızcada `/fr/about`, varsayılan dilde `/about`.

- Başka bir dile link vermek için `locale` geçin: `<LocalizedLink to="/about" locale="es" />` `/es/about` adresine link verir, `navigate({ to: "/about", locale: "es" })` ise oraya gider.
- Dil değiştiricideki `to={pathWithoutLocale}` gibi çalışma zamanında hesaplanan bir yol da kabul edilir ve yerelleştirilir.
- `prefix`, route'larınızda dili taşıyan segmenttir: zorunlu bir segment için `"$locale"` (`prefix-all` modu). `no-prefix` ve `search-params` modlarında yok sayılır: yollar olduğu gibi kalır ve `search-params` `?locale=` ekler.
- `prefix` ile `params` ve `search` hedefe göre kontrol edilmez. TanStack'in kontrollerini korumak için `prefix` olmadan `localize(Link)` kullanın ve rota kalıbını yazın: `to="/{-$locale}/about"`.
- Göreli hedefler (`.`, `..`), diğer siteler ve dosyalar olduğu gibi kalır.

> `localize` herhangi bir router bileşeni veya hook'u ile çalışır (React Router'ın `Link` ve `NavLink`'i, Next.js'in `Link` ve `useRouter`'ı...) ve her Intlayer framework paketinde bulunur. Farklı şekilde yerelleştirmek için bir mapper geçin: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

`navigation` seçeneği, build sırasında yalnızca sizin kodunuzda `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) öğelerini yerelleştirir: import'lar değişmez ve `<Link to="/{-$locale}/about">` `/fr/about` adresine gider.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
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

> Varsayılan olarak **`useIntlayer`** kullanın: bileşenler içinde içerik okumanın önerilen yoludur ve derleyici onu render edilen yerel ayara çözer. `getIntlayer` işlevine yalnızca React ağacının dışında başvurun: rota `head`'i, loader'lar ve sunucu işlevleri.

Uygulamanız genelinde içerik sözlüklerinize erişin:

#### Yerelleştirilmiş Ana Sayfa

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> İçeriğinizi `alt`, `title`, `href`, `aria-label` gibi `string` niteliğinde kullanmak istiyorsanız, fonksiyonun değerini şu şekilde kullanabilirsiniz:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> `useIntlayer` hook'u hakkında daha fazla bilgi için [belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useIntlayer.md) inceleyebilirsiniz.

- [useIntlayer Hook Dokümantasyonu | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Yerel Değiştirici Bileşeni Oluşturun">

Kullanıcıların dil değiştirebilmesini sağlayan bir bileşen oluşturun:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Yerel - örn: TR */}
              {localeEl}
            </span>
            <span>
              {/* Dil mevcut Yerel dilinde - örn: Mevcut yerel İspanyolca olarak ayarlandığında Türkçe */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Dil kendi Yerel dilinde - örn: Türkçe */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Dil İngilizce - örn: Turkish */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> `useLocale` hook'u hakkında daha fazla bilgi için [belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md) inceleyebilirsiniz.

- [useLocale Hook Dokümantasyonu | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML Nitelikleri Yönetimi">

Adım 5'teki gibi kök bileşen locale'i URL'den okur ve hem sunucuda hem istemcide `<html>` üzerinde `lang` ve `dir` ayarlar:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Middleware Ekleyin">

v9'dan beri `intlayer()` eklentisi bir proxy içerir. Locale içermeyen bir URL'de önce locale çerezini, sonra tarayıcının dillerini okur ve doğru dile yönlendirir. API rotalarınıza dokunmaması için `ignore` kullanın. Proxy locale'i URL'den okur ve locale cookie'sini ayarlar. Hiçbir locale algılanmazsa varsayılan locale'e yönlendirir.

> `intlayerProxy`'yi üretimde kullanmak için `vite-intlayer` paketini `devDependencies`'den `dependencies`'ye değiştirmeniz gerektiğini unutmayın.

> Kapatmak için `intlayer.config.ts` dosyasında `routing.enableProxy` değerini `false` yapın. `intlayerProxy()`'yi ayrıca kaydetmek isteğe bağlıdır: geriye dönük uyumluluk ve plugin sırasını kontrol etmesi gereken kurulumlar için korunmuştur.

- [v9 sürüm notlarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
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
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Meta Verilerinizi Uluslararasılaştırın">

<Tabs>

<Tab label="Statik çözümleme" value="static">

`getIntlayer` **birleştirilmiş** sözlüğe karşı senkron olarak çözer, her bir bildirilen dili tutan sözlüktür. `head` senkron kalır ve hiçbir şey beklemez, ancak tüm çok dilli sözlük tarayıcıya gönderilen rota parçasına çekilir.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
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
    const path = "/"; // Bu rota için yol

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Kanonik bağlantı: Mevcut yerelleştirilmiş sayfayı gösterir
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google'a tüm yerelleştirilmiş sürümler hakkında bilgi ver
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Eşleşmeyen dillerdeki kullanıcılar için
        // Varsayılan fallback dilini tanımla (genellikle birincil diliniz)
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

Küçük meta veri sözlükleri, bir avuç yerel dil veya prototip oluştururken en iyisidir.

</Tab>

<Tab label="Dinamik çözümleme" value="dynamic">

`await` ile kullanıldığında `getIntlayer` (**v9.11** sürümünden itibaren kullanılabilir), `importMode` değeri `dynamic` veya `fetch` olan sözlüklerde birleştirilmiş sözlük yerine yerel ayar başına chunk'ı yükler. Böylece bir sayfa yalnızca render ettiği yerel ayarı gönderir.

Sözlüğü rota `loader`'ında çözün ve `head`'de `loaderData`'dan geri okuyun. Eşleşen rotaların yükleyicileri paralel olarak çalışır ve `staleTime: Infinity`, TanStack Router'a sonucun hiçbir zaman eski olmadığını söyler, bu nedenle yerel başına parça bir kez çözülür ve daha sonra router önbelleğinden sunulur, `head`'i senkron bırakır.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Diğer eşleşen rotalar ile paralel olarak çözülür, head kritik yolundan uzakta
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Sözlük belirli bir yerel dil için hiçbir zaman değişmez: parçayı bir kez çözün
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Bu rota için yol

    return {
      links: [
        // Kanonik bağlantı: Mevcut yerelleştirilmiş sayfayı gösterir
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Google'a tüm yerelleştirilmiş sürümler hakkında bilgi ver
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Eşleşmeyen dillerdeki kullanıcılar için
        // Varsayılan fallback dilini tanımla (genellikle birincil diliniz)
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

> `head` yükleyici kararlı olmadan önce çağrılabilir, bu nedenle `loaderData` muhtemelen `undefined` olarak yazılır. İsteğe bağlı zincir oluşturmayı tutun veya bir başlık için fallback döndürün.

Yerel başına parçayı, head kritik yolunda maliyetini ödemeden tutarsınız. Fiyat geliştirici deneyimidir: içeriğin `loaderData` aracılığıyla yükleyiciden `head`'e açıkça iletilmesi gerekir.

> Neden `await getIntlayer` doğrudan `head` içinde kullanılmıyor? `head` her rota eşleşmesinde yeniden çalışır ve ek istekler oluşturur; ayrıca chunk'ı belge render'ının kritik yolunda yükler, bu da **LCP**'yi düşürür.

</Tab>

</Tabs>

#### Hangi çözümü seçmeliyim?

|                      | Statik çözüm       | Dinamik çözüm                             |
| -------------------- | ------------------ | ----------------------------------------- |
| API                  | `getIntlayer`      | `await getIntlayer` in `loader` (v9.11+)  |
| `head` imzası        | senkron            | senkron, `loaderData` okur                |
| Gönderilen diller    | her bildirilen dil | yalnızca istenen dil                      |
| İstemci navigasyonu  | çözüme gerek yok   | yönlendirici önbelleğinden sunulur        |
| Geliştirici deneyimi | en basit           | içerik `loaderData` aracılığıyla iletilir |

</Step>
<Step number={14} title="Sunucu eylemlerinizde yerel ayarı alın">

Server function'larda ve API endpoint'lerinde `intlayer`'ın `getLocale` fonksiyonu isteğin locale'ini okur.

TanStack Start'ın sunucu işlevlerini kullanan bir örnek:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // İstekten çerezi alın (varsayılan: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // İstekten başlığı alın (varsayılan: 'x-intlayer-locale')
    // Accept-Language müzakeresi kullanarak geri dönüş
    getHeader: (name) => getRequestHeader(name),
  });

  // getIntlayer() kullanarak bazı içerik alın
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Bulunamayan sayfaları yönetme">

Bir kullanıcı var olmayan bir sayfayı ziyaret ettiğinde, özel bir bulunamadı sayfası gösterebilirsiniz ve yerel ayar öneki, bulunamadı sayfasının tetiklenme şeklini etkileyebilir.

#### TanStack Router'ın Yerel Ayar Önekleriyle 404 İşlemesini Anlama

Yerelleştirilmiş route'lar üç parça gerektirir:

1. **Özel 404 rotası**: 404 kullanıcı arayüzünü göstermek için özel bir rota
2. **Rota düzeyinde doğrulama**: Yerel ayar öneklerini doğrular ve bilinmeyenlere 404 yanıtı verir
3. **Catch-all rotası**: Yerel ayar segmenti içindeki eşleşmeyen tüm yolları yakalar

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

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
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad, rota render edilmeden önce çalışır (hem sunucuda hem de istemcide)
  // Yerel ayar önekini doğrulamak için ideal yerdir
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Tanımlı bir yerel ayar değil (`/xx`, `/concept`): yönlendirme yapmadan, yerinde 404 yanıtı ver
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent, bir alt rota mevcut olmadığında çağrılır
  // örn. /en/var-olmayan-sayfa bunu /en düzeni içinde tetikler
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// $ (splat/catch-all) rotası, diğer rotalarla eşleşmeyen herhangi bir yolu eşleştirir
// örn. /en/bazı/derin/iç içe/geçersiz/yol
// Bu, bir yerel ayar içindeki TÜM eşleşmeyen yolların 404 sayfasını göstermesini sağlar
// Bu olmadan, eşleşmeyen derin yollar boş bir sayfa veya hata gösterebilir
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()`, layout'un `notFoundComponent` bileşenini render eder ve 404 durum kodu gönderir
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Bileşenlerinizin içeriğini çıkarın" isOptional={true}> isOptional={true}>

Mevcut bir kod tabanınız varsa, binlerce dosyayı dönüştürmek zaman alıcı olabilir.

`intlayer extract` metni bileşenlerinizden çıkarır ve her birinin yanına bir `.content` dosyası yazar. Derleyici aynısını her build'de yapar.

- [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [çıkarıcı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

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
     * Bileşenlerin dönüştürüldükten sonra kaydedilip kaydedilmeyeceğini belirtir. Bu sayede derleyici, uygulamayı dönüştürmek için yalnızca bir kez çalıştırılabilir ve ardından kaldırılabilir.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Çıkarma komutu">

Bileşenlerinizi dönüştürmek ve içeriği çıkarmak için çıkarıcıyı çalıştırın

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
 <Tab value="Babel derleyicisi">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

`vite.config.ts` dosyanızı `intlayerCompiler` eklentisini içerecek şekilde güncelleyin:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Bileşenlerinizi dönüştürmek ve içeriği ayıklamak için uygulamanızı derleyin

```bash packageManager="npm"
npm run build # Veya npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pre-render & Sitemap Oluştur">

Intlayer, uygulamanız için bir sitemap oluşturmanıza kolayca yardımcı olmak için yerleşik bir sitemap oluşturucusu ile birlikte gelir. Yerelleştirilmiş rotaları işler ve arama motorları için gerekli meta verileri ekler.

> Intlayer tarafından oluşturulan sitemap, `xhtml:link` ad alanını (Hreflang XML Uzantıları) destekler. Yalnızca ham URL'leri listeleyen varsayılan sitemap oluşturucularının aksine, Intlayer bir sayfanın tüm dil sürümleri arasında gerekli çift yönlü bağlantıları otomatik olarak oluşturur (örneğin, `/about`, `/fr/about` ve `/es/about`). Bu, arama motorlarının doğru dil sürümünü doğru kitleye doğru şekilde indekslemesini ve sunmasını sağlar.

Bunu kullanmak için, önce `vite.config.ts` dosyanızı yerelleştirilmiş rotalarınız için ön-işlemeyi etkinleştirmek ve TanStack Start'ın varsayılan sitemap oluşturmayı devre dışı bırakmak üzere yapılandırmanız gerekir.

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
    // ... diğer eklentiler
    tanstackStart({
      // ... diğer konfigürasyon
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

Ardından, `generateSitemap` fonksiyonunu kullanan bir `src/routes/sitemap[.]xml.ts` rotası oluşturun:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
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
<Step number={18} title="TypeScript'i Yapılandır">

Intlayer, TypeScript'in avantajlarından yararlanmak ve codebase'inizi güçlendirmek için module augmentation kullanır. İçeriğinizde otomatik tamamlama ve tip hataları için oluşturulan tipleri dahil edin.

`intlayer init` bunu sizin için yapar:

```json5 fileName="tsconfig.json"
{
  // ... mevcut yapılandırmalarınız
  include: [
    // ... mevcut includes'larınız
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

## VS Code Extension

Intlayer ile geliştirme deneyiminizi iyileştirmek için resmi **Intlayer VS Code Extension**'ını yükleyebilirsiniz.

- [VS Code Marketplace'ten Yükle](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Bu extension şunları sağlar:

- **Autocompletion** çeviri anahtarları için.
- **Real-time error detection** eksik çeviriler için.
- **Inline previews** çevirilen içerik için.
- **Quick actions** kolayca çeviri oluşturmak ve güncellemek için.

Extension'ın nasıl kullanılacağı hakkında daha fazla ayrıntı için, [Intlayer VS Code Extension belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) başvurun.

- [Intlayer VS Code Extension belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

## Daha İleri Gidin

Çevirmenler metni çalışan uygulamada veya kodun dışında, Intlayer Studio'da düzenleyebilir:

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [görsel editörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Dokümantasyon Referansları

- [Intlayer Dokümantasyonu](https://intlayer.org)
- [Tanstack Start Dokümantasyonu](https://tanstack.com/start/latest)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="TanStack Start uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

TanStack Start kendi i18n katmanına sahip değildir:

- **`i18next` / `react-i18next`** ve **`react-intl`**: çalışma zamanında JSON ad alanları yükleyen kütüphaneler.
- **`Intlayer`**: her bileşenin yanında veya [merkezi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) içerik, build sırasında derleme, tipli anahtarlar, yerelleştirilmiş routing, sitemap, AI çevirisi, görsel editör ve Intlayer Studio.

TanStack Start'ta fark routing ve sunucu tarafı render'dadır: Intlayer dosya tabanlı router'a, `head`'e ve pre-render'a bağlanır. [Neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) ve [TanStack Start i18n benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) sayfalarına bakın. Provider, locale algılayıcı ve sitemap'i elle bir araya getirmeniz gerekmez.

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)
- [TanStack Start için en iyi i18n çözümü: 2027 benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

</Question>
<Question title="i18n TanStack Start paket boyutuma ne kadar ekler?">

Bir sayfa göstermediği metni indirmez: derleyici `useIntlayer` çağrılarını bileşenin kullandığı girdilerle değiştirir ve [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) bunları dile göre böler. TanStack Start'ta kütüphane gzip ile 4,8 KB'dir; `use-intl` 13,0 KB, `react-i18next` ise 20,0 KB'dir ([TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)). Bu, namespace tabanlı bir kurulumdan çok daha azdır: sunucuda render edilen işaretleme içeriğini sunucuda çözer, kullanılmayan key'ler ve diller atılır. [Bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) sayfalarına bakın.

- [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [TanStack Start için en iyi i18n çözümü: 2027 benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

</Question>
<Question title="react-i18next veya react-intl'den bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet. [Compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` ve `Lingui` ile aynı API'yi sunar, ancak Intlayer sözlüklerini okur. Bileşenleriniz olduğu gibi kalır. `useIntlayer`'a kademeli olarak geçmek için [geçiş rehberlerini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration.md) izleyin. Yalnızca import'lar değişir.

- [react-i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md)
- [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. Bir [içerik kuralını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) JSON veya gettext PO dosyalarınıza yönlendirin; Intlayer onları yerinde okur ve yazar. v9'da [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) ve [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) eklentilerini kullanın. `.content` dosyaları da [dile göre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md) bölünebilir. Sync JSON plugin ile `/messages/{locale}/{namespace}.json` dosyalarınız her iki yönde de doğruluk kaynağı olarak kalır.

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
<Question title="Intlayer TanStack Start'ta sunucu tarafı render ve ön render desteği sunuyor mu?">

Evet. İçerik SSR sırasında çözülür ve 17. adım, yerelleştirilmiş her route için statik bir belgeyi yerelleştirilmiş sitemap ile birlikte pre-render eder. `prerender` seçeneği `vite.config.ts` içinde ayarlanır ve sitemap aynı route tablosundan üretilir.

</Question>
<Question title="hreflang etiketlerini ve yerelleştirilmiş site haritasını nasıl eklerim?">

`src/routes/sitemap[.]xml.ts` route'undaki `generateSitemap` fonksiyonu, her sayfanın dil sürümlerini bağlayan `xhtml:link` girdileri ekler (17. adım). `head` metadata'sı için 13. adıma bakın. Düz bir URL listesi bunu yapmaz; arama motorları her kitle için doğru sürümü bu bağlantılar sayesinde dizine ekler.

</Question>
<Question title="URL'ye yerel koymak zorunda mıyım?">

Hayır. `routing.mode` şu değerleri kabul eder: `"prefix-no-default"` (varsayılan: `/about` ve `/fr/about`), `"prefix-all"`, `"no-prefix"` ve `"search-params"`. Her dilin [kendi domain'i](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_domains.md) de olabilir. Her durumda `getMultilingualUrls`, `hreflang` bağlantılarını oluşturur. Bkz. [yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md). `prefix-all` `/en/about` üretir, `search-params` `/about?locale=fr` üretir, `no-prefix` ise dili cookie, header veya domain üzerinden çözer. `routing.domains` bir dili kendi domain'ine eşler. Her modda locale bir cookie'de saklanır.

- [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Question>
<Question title="Mevcut rotayı koruyan bir dil değiştirici nasıl oluşturulur?">

`useLocale` geçerli locale'i, mevcut locale'leri ve seçimi kaydeden `setLocale`'i verir. `locale` prop'u verilen bir `LocalizedLink`, geçerli sayfanın o dildeki haline bağlanır (10. adım). Kullanıcı ana sayfaya düşmek yerine aynı sayfada kalır.

</Question>
<Question title="Yerelleştirilmiş rotalarda 404 sayfalarını nasıl yönetirim?">

Bunu 15. adım anlatır. `validatePrefix`, locale segmentinin tanımlı bir locale olup olmadığını söyler; böylece `/xx/about` gerçek bir 404 döner. Bu olmazsa bilinmeyen önek kabul edilir ve arama motorları yinelenen bir sayfayı indeksler.

</Question>
<Question title="TanStack Start uygulamasını AI ile otomatik olarak nasıl çeviririm?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) komutunu çalıştırın. Eksik içeriği kendi AI sağlayıcınız ve API anahtarınızla çevirir. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md) içinde yalnızca branch'te değişenleri çevirmek için `--git-diff` ekleyin. Böylece CI çalıştırmaları ucuz kalır.

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [Çeviriler için Intlayer CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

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

[Görsel editörde](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) çalışan uygulamadaki bir metne tıklarlar ve değişiklik içerik dosyalarınıza yazılır. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)'da içerik kodun dışında yönetilir ve [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) uygulamayı deploy olmadan günceller. Görsel editörü kendi altyapınızda barındırabilirsiniz.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Question>
<Question title="Görsel düzenleyicinin maliyeti nedir? İhtiyacım yoksa gereksiz yere yük oluşturur mu?">

[Intlayer görsel düzenleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ayarlanmadığı sürece uygulamanız üzerinde **sıfır maliyete** sahiptir. Ek mantık yalnızca açıkça etkinleştirildiğinde ve ihtiyaç duyulduğunda yüklenir.

- [Intlayer görsel düzenleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

Etkinleştirilse bile maliyet son derece düşüktür (yalnızca etkinleştirildiğinde dinamik olarak yüklenen +5 kB), çünkü mantığın ana kısmı [studio.intlayer.org](https://studio.intlayer.org) üzerindeki sunucu düzenleyicisi veya `intlayer-editor` paketi tarafından işlenir. Görsel düzenlemeye ihtiyaç duymadan yalnızca basit bir çeviri çözümüne ihtiyacınız varsa, Intlayer uygulamanıza hiçbir ek yük getirmez.

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, Apache 2.0 lisansıyla, ticari projeler dahil. Bu; kütüphaneyi, CLI'ı, derleyiciyi ve görsel editörü kapsar. Barındırılan Intlayer Studio isteğe bağlı ücretli bir hizmettir ve onu [kendiniz de barındırabilirsiniz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırılabilir (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
