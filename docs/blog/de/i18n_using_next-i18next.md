---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next mit dem Next.js 16 App Router: Setup-Anleitung"
description: "next-i18next v16 in einer Next.js-16-App mit App Router einrichten: proxy.ts, getT in Server Components, useT in Client Components, Namespaces und SEO-Metadaten."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - nextjs i18n
  - Internationalisierung
  - Blog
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

# So richten Sie next-i18next mit dem Next.js 16 App Router ein

## Inhaltsverzeichnis

<TOC/>

## Was ist next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) ist eine dünne Schicht über `i18next` und `react-i18next`, die die Anbindung an Next.js übernimmt: Locale-Erkennung im Proxy, die Trennung zwischen Server und Client und die Übergabe der geladenen Übersetzungen an den Browser.

Seit Version 16 unterstützt es den App Router. Server Components rufen `await getT()` auf, Client Components rufen `useT()` auf, und `createProxy()` erkennt die Sprache in `proxy.ts`. Die API des Pages Routers (`appWithTranslation`, `serverSideTranslations`) gibt es weiterhin unter `next-i18next/pages`.

Es funktioniert mit React Server Components: Jede Server Component, jedes Layout und jedes `generateMetadata` kann direkt `await getT("namespace")` aufrufen, ohne `t` als Prop weiterzureichen.

Sie wählen noch eine Bibliothek aus? Lesen Sie [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md) oder die [next-intl-Anleitung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-intl.md).

## next-i18next im Next.js App Router einrichten

Die Anleitung verwendet next-i18next 16 mit Next.js 16 und die Locale in der URL (`/en/about`, `/fr/about`). Diese Struktur erhalten Sie am Ende:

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
<Step number={1} title="next-i18next, i18next und react-i18next installieren">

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
<Step number={2} title="Übersetzungsdateien pro Namespace erstellen">

Jede Locale erhält eine JSON-Datei pro Namespace. Eine Seite lädt nur die Namespaces, die sie verwendet.

<Tabs group="locale">
 <Tab value='en' label='Englisch'>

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
 <Tab value='fr' label='Französisch'>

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

> Dateien in `public/locales/` funktionieren auch, aber nur auf einem normalen Node-Server. Auf Vercel oder anderen Serverless-Plattformen liegt `public/` zur Laufzeit nicht im Dateisystem. Behalten Sie die Dateien daher in der App und laden Sie sie mit `resourceLoader` (nächster Schritt).

</Step>
<Step number={3} title="next-i18next konfigurieren">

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

Importieren Sie den Typ aus `next-i18next/proxy`, damit die Konfiguration gefahrlos im Proxy geladen werden kann. Setzen Sie `hideDefaultLocale: true`, wenn die Standardsprache kein Präfix haben soll (`/about` statt `/en/about`).

</Step>
<Step number={4} title="Die Locale in proxy.ts erkennen (Next.js-16-Middleware)">

Next.js 16 ersetzt `middleware.ts` durch `proxy.ts`:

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

Der Proxy liest die Sprache aus dem Cookie, dann aus dem Header `Accept-Language`, dann aus `fallbackLng`, und leitet `/about` auf `/en/about` weiter. Unter Next.js 15 oder älter verwenden Sie `createMiddleware` aus `next-i18next/middleware` in `middleware.ts`.

</Step>
<Step number={5} title="Übersetzungen im Root-Layout laden">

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

`generateI18nStaticParams()` rendert pro Sprache eine Version jeder Seite vorab. `getResources()` serialisiert die Übersetzungen, die Client Components brauchen. Ohne das zweite und dritte Argument schickt es jeden Namespace jeder unterstützten Sprache im HTML mit. Geben Sie deshalb die Namespaces an, die Ihre Client Components verwenden, sowie die aktuelle Sprache und die Fallback-Sprache.

</Step>
<Step number={6} title="Übersetzungen in Server Components mit getT verwenden">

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

Ab Next.js 16.3 liest `getT()` die Sprache aus dem Segment `[lng]`, ohne die Route dynamisch zu machen, sodass statisches Prerendering weiterhin funktioniert. Route Handlers und Server Actions haben kein Routensegment: Übergeben Sie die Sprache dort selbst mit `getT("home", { lng })`.

Für `<Trans>` in einer Server Component importieren Sie es aus `react-i18next/TransWithoutContext` und übergeben sowohl `t` als auch `i18n`.

</Step>
<Step number={7} title="Übersetzungen in Client Components mit useT verwenden">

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

`useT` funktioniert, weil das Root-Layout die App in `I18nProvider` einbettet. `<Trans>` für Client Components wird aus `next-i18next/client` exportiert.

</Step>
<Step number={8} title="Ihre Übersetzungsschlüssel typisieren">

Verweisen Sie `i18next` auf Ihre englischen Dateien. TypeScript prüft dann jeden an `t()` übergebenen Schlüssel, auf dem Server wie auf dem Client.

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

Damit kompiliert `t("counter.increment")`, und `t("counter.incremnt")` schlägt fehl. TypeScript prüft nicht, ob die französische Datei dieselben Schlüssel hat.

</Step>
<Step number={9} title="Die Sprache wechseln" isOptional={true}>

Mit der Locale in der URL heißt Sprachwechsel, zum selben Pfad unter einem anderen Präfix zu navigieren:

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
    <nav aria-label="Sprachauswahl">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Der Proxy speichert die neue Sprache für den nächsten Besuch in einem Cookie. Ohne Locale in der URL (`localeInPath: false`) verwenden Sie stattdessen den Hook `useChangeLanguage()` aus `next-i18next/client`.

</Step>
<Step number={10} title="Metadaten übersetzen und hreflang hinzufügen" isOptional={true}>

`getT` funktioniert auch in `generateMetadata`. Fügen Sie `alternates.languages` hinzu, damit Next.js die `hreflang`-Links rendert:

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
<Step number={11} title="Jede Locale in der Sitemap auflisten" isOptional={true}>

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

Deshalb schließt der Matcher des Proxys oben `sitemap.xml` und `robots.txt` aus: Sonst würden sie auf `/en/sitemap.xml` umgeleitet. Sperren Sie in `robots.txt` private Routen unter jedem Präfix (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Den Rest behandelt der [Leitfaden zu i18n und SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md).

</Step>
</Steps>

### Pages Router

Projekte mit Pages Router behalten die v15-API aus `next-i18next/pages`: `appWithTranslation` in `_app`, `serverSideTranslations` in `getStaticProps`. Während einer Migration können beide Router in derselben App laufen. Das Setup ist im [README von next-i18next](https://github.com/i18next/next-i18next) beschrieben.

## Was der Benchmark über next-i18next sagt

Der [Next.js-i18n-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md) baut dieselbe Next.js-App mit 10 Seiten und 10 Locales mit jeder Bibliothek und misst, was beim Browser ankommt. `next-i18next` wurde in Version 16.3.0 getestet.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Setup (gzip)                       | Bibliotheksgröße | Ø Seiten-JS | Leak anderer Locales | Leak anderer Seiten |
| :--------------------------------- | ---------------: | ----------: | -------------------: | ------------------: |
| Basis (ohne i18n)                  |                - |    141.0 KB |                 0.0% |                0.0% |
| `next-i18next`                     |          19.7 KB |    169.5 KB |                50.0% |               89.8% |
| `@intlayer/next-i18next` (Compat)  |           9.4 KB |    150.7 KB |                 0.0% |                0.0% |
| `next-intlayer` (natives Intlayer) |           5.5 KB |    141.3 KB |                 0.0% |                0.0% |

Was Sie mitnehmen sollten:

- Wenn jeder Namespace im Root geladen wird, gehören 89.8% der übersetzten Inhalte, die eine Seite erhält, zu anderen Seiten. Rufen Sie `getT("namespace")` pro Seite auf und übergeben Sie `getResources()` nur die Namespaces, die Ihre Client Components verwenden.
- Um andere Locales aus dem HTML herauszuhalten, übergeben Sie `getResources()` die aktuelle Sprache und die Fallback-Sprache, wie in Schritt 5.
- Provider und Hook wiegen auf jeder Seite etwa 19.7 KB gzip, unabhängig vom Inhalt.

## Sie nutzen bereits next-i18next?

Der Adapter [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md) tauscht die Runtime über ein Plugin in `next.config.ts` aus und lässt Ihre next-i18next-Imports und -Komponenten unverändert. Er entspricht der Zeile „Compat“ in der Tabelle oben. Für reinen i18next-Code gibt es [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18next.md). Der [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-i18next_to_intlayer.md) beschreibt den Wechsel Schritt für Schritt.

## Häufig gestellte Fragen

<FAQ>

<Question title="Unterstützt next-i18next den Next.js App Router?">

Ja, seit Version 16. Es bietet `getT()` für Server Components, `useT()` für Client Components und `createProxy()` für die Locale-Erkennung. Die API des Pages Routers ist nach `next-i18next/pages` umgezogen.

</Question>

<Question title="Wie verwende ich next-i18next in Server Components?">

Rufen Sie `const { t } = await getT("namespace")` in einer beliebigen Server Component, einem Layout oder `generateMetadata` auf. Rufen Sie vorher einmal `initServerI18next(config)` im Root-Layout auf. In Route Handlers und Server Actions übergeben Sie die Sprache mit `getT("namespace", { lng })`.

</Question>

<Question title="Wie lade ich nur die Namespaces, die eine Seite braucht?">

Auf dem Server lädt `getT("home")` den Namespace `home` für diese Seite. Für den Client übergeben Sie die Liste der Namespaces und Sprachen an `getResources(i18n, namespaces, languages)`, sonst serialisiert es alle.

</Question>

<Question title="Soll ich next-i18next oder next-intl verwenden?">

Beide unterstützen den App Router und Server Components. next-intl liest ICU-Nachrichten. next-i18next behält das i18next-Ökosystem bei: seine Plugins, Backends und die Pluralschlüssel `_one` / `_other`. Der [Vergleich](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md) geht Bundle-Größe, Typen und Routing durch.

</Question>

<Question title="Brauche ich noch middleware.ts?">

Unter Next.js 16 verwenden Sie `proxy.ts` mit `createProxy`. `createMiddleware` aus `next-i18next/middleware` bleibt für Next.js 15 und älter erhalten.

</Question>

</FAQ>

## Weiterführende Links

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl in Next.js einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-intl.md)
- [Intlayer in Next.js 16 einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18next_vs_intlayer-i18next.md)
- [Next.js-i18n-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)
- [Internationalisierung und SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/internationalization_and_SEO.md)
- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Sobald Sie Namespaces wie common.json und about.json über die Module Augmentation von i18next typisiert haben, haben Sie faktisch ein Content-Schema definiert. Die nächste Frage ist, wo dieses Schema liegt und wer es bearbeitet. Sanity behandelt es als festen Bestandteil: Sie modellieren Felder, Referenzen und Validierung im Code, und Redakteure arbeiten in Sanity Studio mit genau diesem Modell, statt JSON pro Locale von Hand zu bearbeiten.

Die Inhalte liegen als strukturiertes JSON im Content Lake, sind per GROQ abfragbar und werden über eine API ausgeliefert, wobei die Locale ein Feld ist und kein Ordner. In einem Next.js-Setup mit App Router können Sie einen Namespace auf dem Server abrufen, ihn genau so an Ihren i18n-Provider übergeben, wie dieses Muster es vorsieht, und dieselbe Quelle Apps, E-Mails und Agents speisen lassen. Wenn Locales und Oberflächen wachsen, bleibt das Schema der Vertrag, und die Auslieferungsschicht bleibt i18next.

</Sponsor>
