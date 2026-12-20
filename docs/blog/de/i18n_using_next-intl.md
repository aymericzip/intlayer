---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl in Next.js 16: Setup-Anleitung für den App Router"
description: "next-intl in Next.js 16 Schritt für Schritt einrichten: getRequestConfig, Locale-Routing mit proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Internationalisierung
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

# So richten Sie next-intl in Next.js 16 ein (App Router)

`next-intl` ist eine i18n-Bibliothek, die für den Next.js App Router gebaut wurde. Sie übernimmt das Locale-Routing, ICU-Nachrichten und Übersetzungen in Server Components wie in Client Components.

Diese Anleitung richtet sie in einer Next.js-16-App ein, mit dem Code des [next-intl-Templates](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Sie wählen noch eine Bibliothek aus? Lesen Sie zuerst [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)

## Inhaltsverzeichnis

<TOC/>

## Schnellstart

1. Installieren Sie das Package `next-intl` von npm.
2. Erstellen Sie `src/i18n.ts` mit Ihren Locales, der Request-Konfiguration (`getRequestConfig`) und den Routing-Helfern.
3. Registrieren Sie diese Datei in `next.config.ts` mit `createNextIntlPlugin("./src/i18n.ts")`.
4. Exportieren Sie die next-intl-Middleware aus `src/proxy.ts`. Next.js 16 ersetzt `middleware.ts` durch `proxy.ts`.
5. Verschieben Sie Ihre Routen unter `app/[locale]`, rufen Sie `setRequestLocale` im Layout auf und umschließen Sie Client Components mit `NextIntlClientProvider`.

## Schritt-für-Schritt-Einrichtung

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - So internationalisieren Sie Ihre Anwendung mit Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Projektstruktur:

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
    │       ├── (home) # / (Routengruppe, hält die Home-Ressourcen aus anderen Seiten heraus)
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
<Step number={1} title="next-intl installieren">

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
<Step number={2} title="Die Request-Konfiguration mit getRequestConfig erstellen">

`src/i18n.ts` enthält die Locales, den Loader für die Nachrichten und die Routing-Helfer. Sein Default-Export ist die Request-Konfiguration: next-intl ruft sie bei jeder Anfrage auf, um die Locale und die Nachrichten zu erhalten, die Server Components lesen können.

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

// Die JSON-Dateien jeder Locale werden zu einem eigenen Chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Erzeugt lokalisierte URLs: /about für die Standard-Locale, sonst /fr/about
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Request-Konfiguration: läuft bei jeder Anfrage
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 Jahr
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about statt /en/about
  // Optional: lokalisierte Pfadnamen
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Locale-bewusste Versionen von Link, redirect, usePathname und useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Aktuelle next-intl-Releases markieren `requestLocale` und `setRequestLocale` als deprecated, zugunsten von `next/root-params` aus Next.js. Beide funktionieren weiterhin, und das Template verwendet sie.

</Step>
<Step number={3} title="Das Plugin in next.config.ts registrieren">

Das Plugin teilt next-intl mit, wo die Request-Konfiguration liegt. Ohne Pfad sucht es nach `i18n/request.ts` oder `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Locales mit proxy.ts routen (createMiddleware)">

Next.js 16 markiert `middleware.ts` als deprecated, zugunsten von `proxy.ts`. Die Datei muss eine Funktion namens `proxy` oder eine Default-Funktion exportieren. Der aus `src/i18n.ts` exportierte `proxy` stammt von `createMiddleware`. Er ermittelt die Locale aus dem URL-Präfix, dann aus dem Cookie `NEXT_LOCALE`, dann aus dem Header `Accept-Language` und zuletzt aus der Standard-Locale, und leitet die Anfrage an diese Locale weiter. Unter Next.js 15 gehört derselbe Code in `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // API-Routen, Next.js-Interna und Dateien mit Endung überspringen
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Das [locale]-Layout hinzufügen">

Jede Route liegt unter `app/[locale]`, sodass jede Locale ihr eigenes URL-Segment bekommt (`/about`, `/fr/about`). Das Layout setzt `lang` und `dir` auf `<html>` und rendert jede Locale vorab.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Jede Locale zur Build-Zeit vorab rendern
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

  // Teilt getTranslations() mit, welche Locale beim statischen Rendering gilt
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Übersetzungsdateien erstellen">

Eine JSON-Datei pro Locale und Namespace, damit jede Seite nur lädt, was sie verwendet.

<Tabs group="locale">
 <Tab value='en' label='Englisch'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Französisch'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Englisch'>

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
 <Tab value='fr' label='Französisch'>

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
<Step number={7} title="Nur die benötigten Nachrichten mit NextIntlClientProvider senden">

Client Components lesen ihre Nachrichten aus `NextIntlClientProvider`. Wird der Provider aus einer Server Component gerendert und Sie lassen `messages` weg, übernimmt er sie aus der Request-Konfiguration, und damit geht jeder Namespace an den Browser. Übergeben Sie stattdessen mit `pick` eine Teilmenge. Server Components brauchen den Provider nicht.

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

  // Nur die Namespaces, die die Client Components dieser Route verwenden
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

Beide APIs liefern dieselbe `t`-Funktion. Verwenden Sie die, die zur Komponente passt:

- `getTranslations` (aus `next-intl/server`) ist async. Verwenden Sie sie in asynchronen Server Components wie Seiten und Layouts, in `generateMetadata` und in Server Actions.
- `useTranslations` (aus `next-intl`) ist ein Hook. Verwenden Sie ihn in Client Components innerhalb von `NextIntlClientProvider` und in Server Components, die nicht async sind.

`getFormatter` und `useFormatter` folgen derselben Aufteilung.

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
  // Liest aus NextIntlClientProvider, beschränkt auf einen verschachtelten Schlüssel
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
// Erhält übersetzte Strings und braucht daher keinen next-intl-Import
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

Das Template übergibt `ServerComponent` die Strings als Props. Da sie nicht async ist, könnte sie auch selbst `useTranslations("about.counter")` aufrufen.

</Step>
<Step number={9} title="Einen Sprachumschalter und lokalisierte Links hinzufügen" isOptional={true}>

Der Umschalter verlinkt auf denselben Pfad in einer anderen Locale und speichert die Wahl im Cookie `NEXT_LOCALE`.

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

  // Das Locale-Präfix entfernen, um den Basispfad zu erhalten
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
    <nav aria-label="Sprachauswahl">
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

Für Links innerhalb Ihrer Seiten verwenden Sie den `Link`, den `createNavigation` in `src/i18n.ts` zurückgibt. Er ergänzt das Präfix der aktiven Locale für Sie:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Die Locale in Server Actions lesen" isOptional={true}>

`getLocale` aus `next-intl/server` funktioniert in Server Actions und Route Handlers, zum Beispiel um ein E-Mail-Template auszuwählen.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Kontaktformular in Locale ${locale} erhalten`);
}
```

</Step>
<Step number={11} title="Metadaten, Sitemap und robots.txt lokalisieren" isOptional={true}>

Suchmaschinen brauchen übersetzte Titel und Beschreibungen sowie `hreflang`-Alternates, die auf jede Sprachversion der Seite verweisen.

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

// ... AboutLayout aus Schritt 7
```

Die Sitemap listet jede Seite einmal auf, mit ihren Sprachversionen als Alternates:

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

`robots.txt` muss private Routen in jeder Locale blockieren, nicht nur in der Standard-Locale:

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
<Step number={12} title="Ihre Schlüssel typisieren" isOptional={true}>

Erweitern Sie `AppConfig` von next-intl, um Autovervollständigung und Typfehler bei Schlüsseln zu erhalten:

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

Jede neue JSON-Datei muss zu `loadMessages` und zu diesem Typ hinzugefügt werden.

</Step>
</Steps>

## Was der Benchmark über next-intl sagt

Der [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md) baut dieselbe App mit 10 Seiten und 10 Locales mit jedem Setup (`next-intl` 4.14.2) und misst, was an den Browser ausgeliefert wird.

- [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Wichtige Kennzahlen (gzip):

| Setup                              | Bibliotheksgröße | Ø Seiten-JS | Leak anderer Locales | Leak anderer Seiten |
| :--------------------------------- | ---------------: | ----------: | -------------------: | ------------------: |
| Basis (ohne i18n)                  |                - |    141.0 KB |                 0.0% |                0.0% |
| `next-intl`                        |          14.7 KB |    153.6 KB |                 4.2% |               89.8% |
| `@intlayer/next-intl` (Compat)     |           8.0 KB |    148.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natives Intlayer) |           5.5 KB |    141.3 KB |                 0.0% |                0.0% |

- Wenn alle Nachrichten in einem gemeinsamen Layout geladen werden, gehören etwa 89.8% der übersetzten Inhalte, die an den Browser gehen, zu anderen Seiten. Ein `pick` pro Route (Schritt 7) entfernt sie, aber Sie müssen die Namespace-Listen von Hand aktuell halten.
- Die `next-intl`-Runtime fügt jeder Seite etwa 14.7 KB hinzu.

> Wenn Sie bereits next-intl einsetzen, behält der Compat-Adapter [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md) `useTranslations`, `getTranslations`, `useFormatter` und `next-intl/navigation` bei und ersetzt die Runtime darunter. Er braucht `npx intlayer init` und ein Plugin in `next.config.ts`. Im Benchmark wiegt er 8.0 KB bei 0% Leakage.

- [Compat-Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Funktioniert next-intl mit Next.js 16 und proxy.ts?">

Ja. Next.js 16 markiert `middleware.ts` als deprecated, zugunsten von `proxy.ts`. Exportieren Sie die mit `createMiddleware` erstellte Middleware aus `src/proxy.ts`, als Default-Export oder als Funktion namens `proxy`, und behalten Sie denselben `matcher` bei.

</Question>

<Question title="Brauche ich NextIntlClientProvider?">

Nur für Client Components, die next-intl-Hooks wie `useTranslations` oder `useFormatter` aufrufen. Server Components lesen die Request-Konfiguration direkt. Wird der Provider aus einer Server Component ohne `messages`-Prop gerendert, gibt er jede Nachricht der Anfrage weiter. Übergeben Sie deshalb ein `pick` der Namespaces, die Sie verwenden.

</Question>

<Question title="Soll ich useTranslations oder getTranslations verwenden?">

`getTranslations` in asynchronen Server Components, in `generateMetadata` und in Server Actions. `useTranslations` in Client Components und in Server Components, die nicht async sind.

</Question>

<Question title="Wie lade ich nur die Nachrichten, die eine Seite braucht?">

Teilen Sie Ihr JSON in Namespaces auf und übergeben Sie `NextIntlClientProvider` mit `pick` nur die Namespaces, die eine Route verwendet. Ohne das gehören laut Benchmark etwa 89.8% der an den Browser gesendeten Inhalte zu anderen Seiten.

</Question>

<Question title="next-intl oder next-i18next?">

Beide funktionieren mit dem App Router. next-intl verwendet ICU-Nachrichten, next-i18next das Format und die Plugins von i18next. Der Vergleich [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md) behandelt Bundle-Größe, Typen und Server Components.

</Question>

</FAQ>

## Weiterführende Links

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-intl_vs_intlayer-next-intl.md)
- [next-i18next in Next.js einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-i18next.md)
- [Intlayer mit Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [Internationalisierung und SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md)
- [i18n-Benchmark-Suite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
