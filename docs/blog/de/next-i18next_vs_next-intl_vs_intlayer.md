---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (Vergleich 2027)"
description: "next-intl, next-i18next 16 und Intlayer im Next.js 16 App Router: Server Components, proxy.ts, Bundle-Größe, Content-Leakage und typisierte Schlüssel."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - Internationalisierung
  - Blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: Welche i18n-Bibliothek für Next.js im Jahr 2027?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Alle drei Bibliotheken übersetzen eine Next.js-16-App mit App Router, inklusive Server Components und `proxy.ts`. Sie unterscheiden sich darin, wo die Inhalte liegen, wie viel davon beim Browser ankommt und wie viel Typisierung und Aufteilung Sie selbst verdrahten müssen.

Für ein vollständiges Setup folgen Sie dem [next-intl-Tutorial](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-intl.md) oder dem [next-i18next-Tutorial](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-i18next.md).

- [next-intl-Tutorial](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-intl.md)
- [next-i18next-Tutorial](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18n_using_next-i18next.md)

<TOC/>

## Kurz gesagt

- **Bereits auf next-i18next oder i18next**: Bleiben Sie bei next-i18next. Version 16 unterstützt den App Router (`getT()` in Server Components, `useT()` in Client Components, `createProxy()` für `proxy.ts`) samt dem gesamten Plugin-Ökosystem von i18next.
- **Neue App-Router-App, am besten dokumentierte Option**: next-intl. Sein `useTranslations` funktioniert in Client Components und in nicht asynchronen Server Components, und es liest ICU-Nachrichten nativ.
- **Viele Seiten und Locales, und es ist Ihnen wichtig, was jede Seite herunterlädt**: Intlayer. Im Next.js-Benchmark hielten nur `next-intlayer` und seine beiden Compat-Adapter jede Seite bei 0% Inhalten anderer Seiten und 0% Inhalten anderer Locales, ohne die Nachrichten von Hand aufzuteilen. Mit im Layout geladenen Nachrichten lieferten next-intl und next-i18next etwa 90% Inhalte aus, die zu anderen Seiten gehören.
- **Typisierte Schlüssel, die Sie nicht pflegen müssen**: Intlayer generiert seine Typen aus den Content-Dateien. next-intl (über `AppConfig`) und i18next (über `CustomTypeOptions`) typisieren Schlüssel anhand einer Deklaration, die Sie synchron halten müssen.
- **Übersetzungen, die ein TMS oder eine Agentur als ICU-JSON liefert**: next-intl. next-i18next braucht das Plugin `i18next-icu`. Intlayer liest ICU mit `format: "icu"`, aber seine Dateien pro Komponente brauchen Tooling, bevor ein Übersetzer einen einzigen Katalog erhalten kann.

Die Grenzen von Intlayer: Es braucht ein Build-Plugin, sein Ökosystem ist kleiner, und über Komponenten verteilte Inhalte lassen sich schwerer an ein TMS übergeben. Seine Compat-Adapter behalten die API von next-intl oder next-i18next bei, sodass eine Migration nicht mit einem Rewrite beginnt (siehe FAQ).

## Funktionsvergleich

| Funktion                     | `next-intl`                                                 | `next-i18next` 16             | Intlayer (`next-intlayer`)                                |
| :--------------------------- | :---------------------------------------------------------- | :---------------------------- | :-------------------------------------------------------- |
| Wo die Inhalte liegen        | Ein JSON pro Locale                                         | JSON pro Locale und Namespace | `.content.ts` (oder JSON, Markdown) neben den Komponenten |
| Server Components            | `useTranslations` (sync), `getTranslations` (async)         | `getT()` (mit await)          | `useIntlayer` (sync)                                      |
| Client Components            | `useTranslations`                                           | `useT()`                      | `useIntlayer`, derselbe Import wie auf dem Server         |
| Locale-Routing in `proxy.ts` | `createMiddleware(routing)`                                 | `createProxy(config)`         | `intlayerProxy`                                           |
| Inhalte pro Seite laden      | Manuell: pro Route eine Teilmenge der Nachrichten übergeben | Manuell: Namespaces pro Seite | Automatisch, durch das Build-Plugin                       |
| Typisierte Schlüssel         | Opt-in (`AppConfig`)                                        | Opt-in (`CustomTypeOptions`)  | Standardmäßig generiert                                   |
| Fehlende Übersetzungen       | Fallback zur Laufzeit                                       | Fallback zur Laufzeit         | Build-Warnungen, `npx intlayer content test` in der CI    |
| ICU-Nachrichten              | Nativ                                                       | Plugin `i18next-icu`          | `format: "icu"`                                           |
| Rich Text                    | `t.rich`                                                    | `<Trans>`                     | JSX, Markdown und HTML im Inhalt                          |
| hreflang / Sitemap           | Alternate-`Link`-Header, Sitemap von Hand                   | Von Hand                      | Helfer `getMultilingualUrls`                              |
| KI-Übersetzung               | Nicht eingebaut                                             | Nicht eingebaut               | `intlayer fill` mit eigenem API-Schlüssel                 |
| Visuelles Bearbeiten         | Über ein externes TMS                                       | Über ein externes TMS         | Lokaler visueller Editor, optionales CMS                  |
| Ökosystem                    | Groß                                                        | Am größten (i18next)          | Kleiner                                                   |

## Bundle-Größe und Content-Leakage

Der [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md) baut dieselbe App-Router-App mit 10 Seiten und 10 Locales mit jeder Bibliothek und misst, was eine Seite herunterlädt. Versionen in diesem Durchlauf: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Next.js-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Wichtige Kennzahlen (gzip):

| Setup                              | Bibliotheksgröße | Ø Seiten-JS | Leak anderer Locales | Leak anderer Seiten | Ø Komponente |
| :--------------------------------- | ---------------: | ----------: | -------------------: | ------------------: | -----------: |
| Basis (ohne i18n)                  |                - |    141.0 KB |                 0.0% |                0.0% |       0.9 KB |
| `next-intl` (statisch)             |          14.7 KB |    153.6 KB |                 4.2% |               89.8% |      21.8 KB |
| `next-intl` (dynamisch)            |          14.7 KB |    153.6 KB |                 9.7% |               89.9% |      21.8 KB |
| `@intlayer/next-intl` (Compat)     |           8.0 KB |    148.7 KB |                 0.0% |                0.0% |       8.1 KB |
| `next-i18next` (statisch)          |          19.7 KB |    218.5 KB |                 0.0% |               89.8% |      78.5 KB |
| `next-i18next` (dynamisch)         |          19.7 KB |    169.5 KB |                50.0% |               89.8% |      26.1 KB |
| `@intlayer/next-i18next` (Compat)  |           9.4 KB |    150.7 KB |                 0.0% |                0.0% |       9.7 KB |
| `next-intlayer` (natives Intlayer) |           5.5 KB |    141.3 KB |                 0.0% |                0.0% |       6.9 KB |

„Leak anderer Seiten“ ist der Anteil der übersetzten Inhalte einer Seite, der zu anderen Routen gehört. „Leak anderer Locales“ ist der Anteil, der in anderen Sprachen geschrieben ist. Bei einer App mit 10 Seiten und 10 Locales heißt „alles ausliefern“, dass ein Besuch bis zu 100-mal so viele Inhalte herunterlädt, wie er rendert.

![Theoretisches Content-Leakage je nach Architektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl und next-i18next**: Mit im Layout geladenen Nachrichten gehören etwa 90% der Inhalte, die eine Seite erhält, zu anderen Seiten. Scoping pro Route entfernt sie (`pick` vor `NextIntlClientProvider`, Namespaces bei next-i18next), aber nichts erzwingt es. Eine gemeinsam genutzte Komponente, die einen `common`-Schlüssel liest, macht `common` zu einer Abhängigkeit jeder Route.
- **next-i18next mit dynamischem Laden** lieferte in diesem Durchlauf weiterhin 50% Inhalte aus anderen Locales aus. Rufen Sie im Layout `getResources(i18n, namespaces, languages)` mit expliziten Argumenten auf: Ohne sie wird jede Sprache ins HTML serialisiert.
- **Intlayer** löst die Inhalte zur Build-Zeit pro Komponente auf, sodass eine Seite ihre eigenen Inhalte in ihrer eigenen Locale enthält und sonst nichts. Der Preis dafür sind das Build-Plugin (`@intlayer/swc` oder `@intlayer/babel`) und `importMode: "dynamic"` in der Konfiguration.

Die Rohdaten finden Sie im [Benchmark-Repository](https://github.com/intlayer-org/benchmark-i18n).

## Server Components und proxy.ts

Alle drei Bibliotheken unterstützen die Server Components des App Routers nativ. Sie unterscheiden sich in der Form der API:

- **next-intl**: `useTranslations` funktioniert in nicht asynchronen Server Components. `getTranslations` deckt asynchrone Komponenten und `generateMetadata` ab.
- **next-i18next 16**: `getT()` aus `next-i18next/server` wird in Server Components mit `await` aufgerufen, und `useT()` aus `next-i18next/client` bedient Client Components. Eine Komponente, die in beiden Bäumen vorkommt, muss sich für eines von beiden entscheiden.
- **Intlayer**: `useIntlayer` ist auf dem Server synchron. Seit 9.4 funktioniert derselbe Import aus `next-intlayer` in Server und Client Components.

Dieselbe Server Component in jeder Bibliothek:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ de: "Zähler", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 hat `middleware.ts` in `proxy.ts` umbenannt. Locale-Erkennung und Weiterleitungen in jeder Bibliothek:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Locales und der Routing-Modus werden in `intlayer.config.ts` festgelegt.

  </Tab>
</Tabs>

## Organisation der Inhalte und TMS-Workflow

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Zentrale Kataloge (next-intl, next-i18next) lassen sich leicht in ein TMS wie Crowdin, Phrase oder Lokalise exportieren, und die Integrationen gibt es bereits. Der Preis zeigt sich, wenn die App wächst: eine gemeinsame Datei pro Locale, Schlüssel, die sich niemand zu löschen traut, und Scoping pro Route, das von Hand gepflegt wird.

Intlayer legt jedes Dictionary neben seine Komponente, sodass Inhalte mit dem Code verschoben und gelöscht werden. Der Kompromiss betrifft das TMS: Ein Tool, das ein flaches JSON pro Locale erwartet, braucht einen Exportschritt. Intlayer deckt diesen Workflow selbst ab, mit `intlayer fill` (KI-Übersetzung mit Ihrem eigenen API-Schlüssel), einem visuellen Editor und einer CLI, die fehlende Übersetzungen in der CI meldet.

## Beliebtheit und Aktivität

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer ist ein Monorepo, daher umfasst seine Commit-Zahl jedes Framework-Package, die CLI und die Docs. Lesen Sie sie als Zeichen von Aktivität, nicht von Qualität.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Die Downloads begünstigen die Bibliotheken, die zuerst erschienen sind: Jedes Projekt, das sie vor Jahren gewählt hat, installiert sie bei jedem CI-Lauf erneut. KI-Assistenten verstärken das, weil sie die Bibliotheken vorschlagen, die sie im Training am häufigsten gesehen haben.

## Fazit

Die drei Bibliotheken decken den App Router ab. next-i18next behält das i18next-Ökosystem und die Gewohnheiten, die ein Team damit hat. next-intl bleibt die einfachste gut dokumentierte Wahl, wenn die App klein oder mittelgroß ist und die Kataloge zentral liegen. Intlayer übernimmt die Aufteilung pro Seite, die Schlüsseltypen und die Prüfung auf fehlende Übersetzungen selbst, um den Preis eines Build-Plugins und eines jüngeren Ökosystems.

## Häufig gestellte Fragen

<FAQ>

<Question title="next-intl oder i18next für den Next.js App Router?">

Beide funktionieren. next-intl wurde für den App Router entworfen: eine Request-Konfiguration, `useTranslations` auf beiden Seiten und ICU-Nachrichten. i18next bringt über next-i18next 16 ein größeres Plugin-Ökosystem und dieselbe API wie `react-i18next` mit. Wählen Sie es, wenn Ihr Team oder Ihre anderen Apps bereits i18next verwenden.

</Question>

<Question title="Unterstützt next-i18next Server Components?">

Ja, nativ seit Version 16. Verwenden Sie `getT()` aus `next-i18next/server` in Server Components, `useT()` und `I18nProvider` aus `next-i18next/client` in Client Components und `createProxy()` aus `next-i18next/proxy` für das Routing. Die API des Pages Routers ist nach `next-i18next/pages` umgezogen. Anleitungen aus der Zeit vor Version 16 verdrahten `i18next` und `react-i18next` von Hand, was nicht mehr nötig ist.

</Question>

<Question title="Welche hat das kleinste Bundle?">

Im Benchmark oben wog die i18n-Runtime 5.5 KB bei `next-intlayer`, 14.7 KB bei next-intl und 19.7 KB bei next-i18next (gzip). Die Seiten lagen im besten Fall im Schnitt bei 141.3 KB, 153.6 KB und 169.5 KB, gegenüber 141.0 KB ohne i18n. Das Scoping der Inhalte zählt mehr als die Größe der Runtime: Achten Sie auf die Leakage-Spalten.

</Question>

<Question title="Kann ich von next-intl oder next-i18next migrieren, ohne Komponenten neu zu schreiben?">

Größtenteils. `@intlayer/next-intl` behält `useTranslations` und `getTranslations` bei, `@intlayer/next-i18next` behält `getT`, `useT` und `createProxy` bei. Beide lesen Ihre bestehenden Nachrichten, und im Benchmark erreichten beide 0% Leakage mit einer kleineren Runtime als die Originalbibliothek.

- [Compat-Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)
- [Compat-Adapter `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md)

</Question>

<Question title="Welche Bibliotheken unterstützen proxy.ts von Next.js 16?">

Alle drei. `createMiddleware` von next-intl wird unverändert aus `proxy.ts` exportiert. next-i18next 16 bietet `createProxy` und behält `createMiddleware` für Next.js 15 und älter. Intlayer exportiert `intlayerProxy`.

</Question>

</FAQ>

## Weiterführende Links

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Überblick über die i18n-Benchmarks, alle Frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)
- [Intlayer in Next.js 16 einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/i18next_vs_intlayer.md)
- [Wie man eine i18n-Bibliothek für React auswählt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/how_to_pick_react_i18n_library.md)
- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)
