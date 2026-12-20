---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl in Next.js 16: guida alla configurazione dell'App Router"
description: "Configura next-intl in Next.js 16 passo dopo passo: getRequestConfig, routing per locale con proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - internazionalizzazione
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

# Come configurare next-intl in Next.js 16 (App Router)

`next-intl` è una libreria i18n pensata per l'App Router di Next.js. Gestisce il routing per locale, i messaggi ICU e le traduzioni sia nei Server Components sia nei Client Components.

Questa guida la configura in un'app Next.js 16 con il codice del [template next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Stai ancora scegliendo una libreria? Leggi prima [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)

## Indice

<TOC/>

## Avvio rapido

1. Installa il package `next-intl` da npm.
2. Crea `src/i18n.ts` con le tue locale, la configurazione della richiesta (`getRequestConfig`) e gli helper di routing.
3. Registra quel file in `next.config.ts` con `createNextIntlPlugin("./src/i18n.ts")`.
4. Esporta il middleware di next-intl da `src/proxy.ts`. Next.js 16 sostituisce `middleware.ts` con `proxy.ts`.
5. Sposta le tue route sotto `app/[locale]`, chiama `setRequestLocale` nel layout e avvolgi i Client Components in `NextIntlClientProvider`.

## Configurazione passo dopo passo

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Come internazionalizzare la tua applicazione usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Struttura del progetto:

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, tiene le risorse della home fuori dalle altre pagine)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="Installa next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="Crea la configurazione della richiesta con getRequestConfig">

`src/i18n.ts` contiene le locale, il loader dei messaggi e gli helper di routing. Il suo export di default è la configurazione della richiesta: next-intl la chiama a ogni richiesta per ottenere la locale e i messaggi che i Server Components possono leggere.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// I file JSON di ogni locale diventano un chunk separato
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Costruisce gli URL localizzati: /about per la locale predefinita, altrimenti /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Configurazione della richiesta: viene eseguita a ogni richiesta
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 anno
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about invece di /en/about
  // Opzionale: pathname localizzati
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname e useRouter consapevoli della locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Le versioni attuali di next-intl segnano `requestLocale` e `setRequestLocale` come deprecati a favore di `next/root-params` di Next.js. Entrambi funzionano ancora, e il template li usa.

</Step>
<Step number={3} title="Registra il plugin in next.config.ts">

Il plugin indica a next-intl dove si trova la configurazione della richiesta. Senza un percorso, cerca `i18n/request.ts` o `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Gestisci il routing per locale con proxy.ts (createMiddleware)">

Next.js 16 depreca `middleware.ts` a favore di `proxy.ts`. Il file deve esportare una funzione chiamata `proxy` o una funzione di default. Il `proxy` esportato da `src/i18n.ts` viene da `createMiddleware`. Prende la locale dal prefisso dell'URL, poi dal cookie `NEXT_LOCALE`, poi dall'header `Accept-Language`, infine dalla locale predefinita, e instrada la richiesta verso quella locale. Su Next.js 15, metti lo stesso codice in `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Esclude le route API, gli interni di Next.js e i file con un'estensione
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Aggiungi il layout [locale]">

Ogni route vive sotto `app/[locale]`, quindi ogni locale ha il proprio segmento di URL (`/about`, `/fr/about`). Il layout imposta `lang` e `dir` su `<html>` e pre-renderizza ogni locale.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pre-renderizza ogni locale in fase di build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Indica a getTranslations() quale locale usare durante il rendering statico
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Crea i file di traduzione">

Un file JSON per locale e per namespace, così ogni pagina può caricare solo quello che usa.

<Tabs group="locale">
 <Tab value='en' label='Inglese'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Francese'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Inglese'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Francese'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="Invia solo i messaggi necessari con NextIntlClientProvider">

I Client Components leggono i loro messaggi da `NextIntlClientProvider`. Quando il provider viene renderizzato da un Server Component e ometti `messages`, li prende dalla configurazione della richiesta, il che significa che tutti i namespace finiscono nel browser. Passa invece un sottoinsieme con `pick`. I Server Components non hanno bisogno del provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Solo i namespace usati dai Client Components di questa route
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

Le due API restituiscono la stessa funzione `t`. Usa quella adatta al componente:

- `getTranslations` (da `next-intl/server`) è asincrona. Usala nei Server Components async come pagine e layout, in `generateMetadata` e nelle Server Actions.
- `useTranslations` (da `next-intl`) è un hook. Usalo nei Client Components dentro `NextIntlClientProvider` e nei Server Components non async.

`getFormatter` e `useFormatter` seguono la stessa divisione.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // Legge da NextIntlClientProvider, limitato a una chiave annidata
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Riceve strings già tradotte, quindi non ha bisogno di importare next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

Il template passa le strings come props a `ServerComponent`. Dato che non è async, potrebbe anche chiamare direttamente `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Aggiungi un selettore di lingua e link localizzati" isOptional={true}>

Il selettore punta allo stesso percorso in un'altra locale e salva la scelta nel cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Rimuove il prefisso della locale per ottenere il percorso base
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Selettore della lingua">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Per i link all'interno delle tue pagine, usa il `Link` restituito da `createNavigation` in `src/i18n.ts`. Aggiunge per te il prefisso della locale attiva:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Leggi la locale nelle Server Actions" isOptional={true}>

`getLocale` da `next-intl/server` funziona nelle Server Actions e nei Route Handlers, ad esempio per scegliere un template di email.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Modulo di contatto ricevuto nella locale ${locale}`);
}
```

</Step>
<Step number={11} title="Localizza metadata, sitemap e robots.txt" isOptional={true}>

I motori di ricerca hanno bisogno di titoli e descrizioni tradotti, oltre alle alternative `hreflang` che puntano a ogni versione della pagina in ciascuna locale.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout dello step 7
```

La sitemap elenca ogni pagina una sola volta, con le sue versioni per locale come alternative:

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` deve bloccare le route private in tutte le locale, non solo in quella predefinita:

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Tipizza le tue chiavi" isOptional={true}>

Estendi l'`AppConfig` di next-intl per avere autocompletamento ed errori di tipo sulle chiavi:

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Ogni nuovo file JSON va aggiunto a `loadMessages` e a questo tipo.

</Step>
</Steps>

## Cosa dice il benchmark su next-intl

Il [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md) costruisce la stessa app con 10 pagine e 10 locale con ogni configurazione (`next-intl` 4.14.2) e misura cosa arriva al browser.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Dati chiave (gzip):

| Configurazione                    | Dimensione libreria | JS medio per pagina | Leak altre locale | Leak altre pagine |
| :-------------------------------- | ------------------: | ------------------: | ----------------: | ----------------: |
| Base (senza i18n)                 |                   - |            141.0 KB |              0.0% |              0.0% |
| `next-intl`                       |             14.7 KB |            153.6 KB |              4.2% |             89.8% |
| `@intlayer/next-intl` (compat)    |              8.0 KB |            148.7 KB |              0.0% |              0.0% |
| `next-intlayer` (Intlayer nativo) |              5.5 KB |            141.3 KB |              0.0% |              0.0% |

- Quando tutti i messaggi vengono caricati in un layout condiviso, circa l'89.8% del contenuto tradotto inviato al browser appartiene ad altre pagine. Un `pick` per route (step 7) lo elimina, ma devi tenere aggiornate a mano le liste dei namespace.
- Il runtime di `next-intl` aggiunge circa 14.7 KB a ogni pagina.

> Se usi già next-intl, l'adapter di compatibilità [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md) mantiene `useTranslations`, `getTranslations`, `useFormatter` e `next-intl/navigation`, e sostituisce il runtime sottostante. Richiede `npx intlayer init` e un plugin in `next.config.ts`. Nel benchmark pesa 8.0 KB con 0% di leak.

- [Adapter di compatibilità `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/next-intl.md)

## Domande frequenti

<FAQ>

<Question title="next-intl funziona con Next.js 16 e proxy.ts?">

Sì. Next.js 16 depreca `middleware.ts` a favore di `proxy.ts`. Esporta il middleware creato da `createMiddleware` da `src/proxy.ts`, come export di default o come funzione chiamata `proxy`, e mantieni lo stesso `matcher`.

</Question>

<Question title="Ho bisogno di NextIntlClientProvider?">

Solo per i Client Components che chiamano hook di next-intl come `useTranslations` o `useFormatter`. I Server Components leggono direttamente la configurazione della richiesta. Se viene renderizzato da un Server Component senza la prop `messages`, il provider inoltra tutti i messaggi della richiesta, quindi passagli un `pick` dei namespace che usi.

</Question>

<Question title="Devo usare useTranslations o getTranslations?">

`getTranslations` nei Server Components async, in `generateMetadata` e nelle Server Actions. `useTranslations` nei Client Components e nei Server Components non async.

</Question>

<Question title="Come carico solo i messaggi di cui una pagina ha bisogno?">

Dividi il tuo JSON in namespace, poi passa a `NextIntlClientProvider` con `pick` solo i namespace usati da una route. Senza questo accorgimento, il benchmark ha rilevato che circa l'89.8% del contenuto inviato al browser appartiene ad altre pagine.

</Question>

<Question title="next-intl o next-i18next?">

Entrambi funzionano con l'App Router. next-intl usa i messaggi ICU, next-i18next usa il formato e i plugin di i18next. Il confronto [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md) analizza dimensione del bundle, tipi e Server Components.

</Question>

</FAQ>

## Per approfondire

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/next-intl_vs_intlayer-next-intl.md)
- [Configurare next-i18next in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/i18n_using_next-i18next.md)
- [Intlayer con Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_16.md)
- [Internazionalizzazione e SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/internationalization_and_SEO.md)
- [Suite di benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)
- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
