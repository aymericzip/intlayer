---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next con l'App Router di Next.js 16: guida al setup"
description: "Configura next-i18next v16 in un'app Next.js 16 con App Router: proxy.ts, getT nei Server Components, useT nei Client Components, namespace e metadata SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - internazionalizzazione
  - blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Come configurare next-i18next con l'App Router di Next.js 16

## Indice

<TOC/>

## Cos'è next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) è un sottile strato sopra `i18next` e `react-i18next` che gestisce l'integrazione con Next.js: il rilevamento della locale nel proxy, la divisione tra server e client e il passaggio al browser delle traduzioni caricate.

Dalla versione 16 supporta l'App Router. I Server Components chiamano `await getT()`, i Client Components chiamano `useT()` e `createProxy()` rileva la lingua in `proxy.ts`. L'API del Pages Router (`appWithTranslation`, `serverSideTranslations`) esiste ancora sotto `next-i18next/pages`.

Funziona con i React Server Components: qualsiasi Server Component, layout o `generateMetadata` può fare direttamente `await getT("namespace")`, senza passare `t` come prop lungo l'albero.

Stai ancora scegliendo una libreria? Leggi [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md) oppure la [guida next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-intl.md).

## Configurare next-i18next nell'App Router di Next.js

La guida usa next-i18next 16 con Next.js 16 e la locale nell'URL (`/en/about`, `/fr/about`). Ecco la struttura che otterrai:

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="Installa next-i18next, i18next e react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="Crea i file di traduzione per namespace">

Ogni locale ha un file JSON per namespace. Una pagina carica solo i namespace che usa.

<Tabs group="locale">
 <Tab value='en' label='Inglese'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Francese'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> Anche i file in `public/locales/` funzionano, ma solo su un normale server Node. Su Vercel o su altre piattaforme serverless, `public/` non è nel filesystem a runtime, quindi tieni i file nell'app e caricali con `resourceLoader` (step successivo).

</Step>
<Step number={3} title="Configura next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

Importa il tipo da `next-i18next/proxy` in modo che la configurazione si possa caricare senza problemi nel proxy. Imposta `hideDefaultLocale: true` se la lingua predefinita non deve avere prefisso (`/about` invece di `/en/about`).

</Step>
<Step number={4} title="Rileva la locale in proxy.ts (middleware di Next.js 16)">

Next.js 16 sostituisce `middleware.ts` con `proxy.ts`:

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

Il proxy legge la lingua dal cookie, poi dall'header `Accept-Language`, infine da `fallbackLng`, e reindirizza `/about` verso `/en/about`. Su Next.js 15 o versioni precedenti, usa `createMiddleware` da `next-i18next/middleware` in `middleware.ts`.

</Step>
<Step number={5} title="Carica le traduzioni nel root layout">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` pre-renderizza una versione di ogni pagina per lingua. `getResources()` serializza le traduzioni di cui i Client Components hanno bisogno. Senza il secondo e il terzo argomento, invia nell'HTML tutti i namespace di tutte le lingue supportate, quindi elenca i namespace usati dai tuoi Client Components e la lingua corrente più quella di fallback.

</Step>
<Step number={6} title="Usa le traduzioni nei Server Components con getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

Da Next.js 16.3 in poi, `getT()` legge la lingua dal segmento `[lng]` senza rendere dinamica la route, quindi il prerendering statico continua a funzionare. Route Handlers e Server Actions non hanno un segmento di route: passa tu la lingua con `getT("home", { lng })`.

Per usare `<Trans>` in un Server Component, importalo da `react-i18next/TransWithoutContext` e passagli sia `t` sia `i18n`.

</Step>
<Step number={7} title="Usa le traduzioni nei Client Components con useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` funziona perché il root layout avvolge l'app in `I18nProvider`. Il `<Trans>` per i Client Components è esportato da `next-i18next/client`.

</Step>
<Step number={8} title="Tipizza le chiavi di traduzione">

Punta `i18next` ai tuoi file inglesi. TypeScript controlla poi ogni chiave passata a `t()`, sul server e sul client.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

Con questa configurazione, `t("counter.increment")` compila e `t("counter.incremnt")` fallisce. TypeScript non verifica che il file francese abbia le stesse chiavi.

</Step>
<Step number={9} title="Cambia la lingua" isOptional={true}>

Con la locale nell'URL, cambiare lingua significa navigare verso lo stesso percorso con un altro prefisso:

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Selettore della lingua">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Il proxy salva la nuova lingua in un cookie per la visita successiva. Senza la locale nell'URL (`localeInPath: false`), usa invece l'hook `useChangeLanguage()` di `next-i18next/client`.

</Step>
<Step number={10} title="Traduci i metadata e aggiungi hreflang" isOptional={true}>

`getT` funziona anche in `generateMetadata`. Aggiungi `alternates.languages` perché Next.js generi i link `hreflang`:

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="Elenca tutte le locale nella sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

Ecco perché il matcher del proxy qui sopra esclude `sitemap.xml` e `robots.txt`: altrimenti verrebbero reindirizzati verso `/en/sitemap.xml`. In `robots.txt`, blocca le route private sotto ogni prefisso (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). La [guida su i18n e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md) copre il resto.

</Step>
</Steps>

### Pages Router

I progetti con il Pages Router mantengono l'API della v15 da `next-i18next/pages`: `appWithTranslation` in `_app`, `serverSideTranslations` in `getStaticProps`. Durante una migrazione i due router possono convivere nella stessa app; la configurazione è descritta nel [README di next-i18next](https://github.com/i18next/next-i18next).

## Cosa dice il benchmark su next-i18next

Il [benchmark i18n per Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md) costruisce la stessa app Next.js con 10 pagine e 10 locale con ogni libreria e misura cosa arriva al browser. `next-i18next` è stato testato alla versione 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Configurazione (gzip)             | Dimensione libreria | JS medio per pagina | Leak altre locale | Leak altre pagine |
| :-------------------------------- | ------------------: | ------------------: | ----------------: | ----------------: |
| Base (senza i18n)                 |                   - |            141.0 KB |              0.0% |              0.0% |
| `next-i18next`                    |             19.7 KB |            169.5 KB |             50.0% |             89.8% |
| `@intlayer/next-i18next` (compat) |              9.4 KB |            150.7 KB |              0.0% |              0.0% |
| `next-intlayer` (Intlayer nativo) |              5.5 KB |            141.3 KB |              0.0% |              0.0% |

Cosa ricordare:

- Quando tutti i namespace vengono caricati nella root, l'89.8% del contenuto tradotto che riceve una pagina appartiene ad altre pagine. Chiama `getT("namespace")` in ogni pagina e passa a `getResources()` solo i namespace usati dai tuoi Client Components.
- Per tenere le altre locale fuori dall'HTML, passa a `getResources()` la lingua corrente e quella di fallback, come nello step 5.
- Il provider e l'hook pesano circa 19.7 KB gzip su ogni pagina, qualunque sia il contenuto.

## Usi già next-i18next?

L'adapter [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-i18next.md) sostituisce il runtime tramite un plugin in `next.config.ts` e lascia invariati i tuoi import e componenti next-i18next. È la riga "compat" della tabella qui sopra. Per il codice i18next puro esiste [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/i18next.md). La [guida alla migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-i18next_to_intlayer.md) descrive il passaggio step by step.

## Domande frequenti

<FAQ>

<Question title="next-i18next supporta l'App Router di Next.js?">

Sì, dalla versione 16. Fornisce `getT()` per i Server Components, `useT()` per i Client Components e `createProxy()` per il rilevamento della locale. L'API del Pages Router è stata spostata in `next-i18next/pages`.

</Question>

<Question title="Come si usa next-i18next nei Server Components?">

Chiama `const { t } = await getT("namespace")` in qualsiasi Server Component, layout o `generateMetadata`. Prima, chiama una volta `initServerI18next(config)` nel root layout. Nei Route Handlers e nelle Server Actions, passa la lingua con `getT("namespace", { lng })`.

</Question>

<Question title="Come carico solo i namespace di cui una pagina ha bisogno?">

Sul server, `getT("home")` carica il namespace `home` per quella pagina. Per il client, passa l'elenco di namespace e lingue a `getResources(i18n, namespaces, languages)`, altrimenti li serializza tutti.

</Question>

<Question title="Meglio next-i18next o next-intl?">

Entrambi supportano l'App Router e i Server Components. next-intl legge messaggi ICU. next-i18next mantiene l'ecosistema i18next: i suoi plugin, i backend e le chiavi di plurale `_one` / `_other`. Il [confronto](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md) analizza dimensione del bundle, tipi e routing.

</Question>

<Question title="Mi serve ancora middleware.ts?">

Su Next.js 16, usa `proxy.ts` con `createProxy`. `createMiddleware` di `next-i18next/middleware` resta disponibile per Next.js 15 e versioni precedenti.

</Question>

</FAQ>

## Per approfondire

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)
- [Configurare next-intl in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-intl.md)
- [Configurare Intlayer in Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n per Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)
- [Internazionalizzazione e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md)
- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Una volta che hai namespace come common.json e about.json tipizzati tramite la module augmentation di i18next, di fatto hai definito uno schema di contenuto. La domanda successiva è dove vive quello schema e chi lo modifica. Sanity lo tratta come un elemento di primo piano: modelli campi, riferimenti e validazione nel codice, e gli editor lavorano su quello stesso modello in Sanity Studio invece di modificare a mano un JSON per ogni locale.

I contenuti vivono nel Content Lake come JSON strutturato, interrogabile con GROQ e servito tramite API, con la locale come campo anziché come cartella. In un setup con l'App Router di Next.js, puoi recuperare un namespace sul server, passarlo al tuo provider i18n esattamente come si aspetta questo pattern, e lasciare che la stessa fonte alimenti app, email e agenti. Man mano che locale e superfici crescono, lo schema resta il contratto; il livello di distribuzione resta i18next.

</Sponsor>
