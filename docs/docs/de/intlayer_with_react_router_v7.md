---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Vollständiger Leitfaden zur Übersetzung Ihrer App"
description: "Intlayer in React Router v7 einrichten: lokalisierte Routensegmente, übersetzte Loader und Komponenten, hreflang und mehrsprachige Sitemap."
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Lokalisierungs-Routing
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Inhaltsregeln statt `contentDir` und `compiler.output` verwenden"
  - version: 9.12.0
    date: 2026-12-11
    changes: "`localize` für lokalisierte Links und Navigation verwenden"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualisieren der Solid useIntlayer API-Nutzung auf direkten Eigenschaftszugriff"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Init-Befehl hinzufügen"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Layout aktualisieren und 404 behandeln"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Dokumentation aktualisiert"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Hinzugefügt für React Router v7"
author: aymericzip
---

# Übersetzen Sie Ihre React Router v7-Website mit Intlayer

Fügen Sie Intlayer zu einer React Router v7-App hinzu: eine URL pro Sprache (`/about`, `/fr/about`), übersetzte Seiten und Metadaten sowie ein Sprachumschalter.

Jeder Schritt behandelt konfigurationsbasiertes Routing (`routes.ts`) und dateisystembasiertes Routing (`@react-router/fs-routes`).

## Inhaltsverzeichnis

<TOC/>

## Warum Intlayer gegenüber Alternativen?

Was Intlayer anders macht als `react-i18next` und `i18next`:

<AccordionGroup>
<Accordion header="Vollständige Abdeckung des React Routers">

React Router verwaltet die URLs, nicht den Text: Dafür fügen Sie eine i18n-Bibliothek hinzu. Mit Intlayer ist die Locale ein einfaches Segment `/:locale?`, und dieselben Funktionen lokalisieren Ihre Links, Ihre `meta` und Ihre Sitemap. Der Text einer Route liegt in einer Datei direkt daneben, sodass Sie beides zusammen verschieben oder löschen.

</Accordion>
<Accordion header="Bundle-Größe">

Eine Seite lädt nur den Inhalt, den ihre Komponenten verwenden, und keine ganze JSON-Datei.

</Accordion>
<Accordion header="Wartbarkeit">

Jedes Feature hat seinen Inhalt im eigenen Ordner. Duplizieren oder löschen Sie den Ordner, und die Übersetzungen gehen mit. Der Inhalt ist typisiert: Ein falscher Schlüssel erscheint als Typfehler.

</Accordion>
<Accordion header="KI-Agent">

Ihr Agent findet eine Komponente und ihren Text nebeneinander und braucht daher weniger Kontext. Die CLI prüft auf fehlende Übersetzungen, und diese Tools geben dem Agenten die Doku und die Befehle:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

`intlayer fill` übersetzt fehlende Inhalte, auch in Ihrer CI/CD, mit dem LLM Ihrer Wahl: Sie bezahlen nur Ihren KI-Anbieter. Der Compiler extrahiert den Text Ihrer Komponenten, und Intlayer Studio übersetzt im Hintergrund:

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Leistung">

Große JSON-Dateien, die an Komponenten hängen, können das Laden und die Re-Renders verlangsamen. Intlayer bereitet den Inhalt zur Build-Zeit vor.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwicklern">

Übersetzer und Texter bearbeiten den Text im visuellen Editor, den Sie selbst hosten können, oder in Intlayer Studio. Der Inhalt kann in Ihrem Repository, remote oder an beiden Orten liegen.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Bibliotheksgröße auf TanStack Start (React), gzip: 4,8 KiB für react-intlayer, 3,7 für lingui, 13,0 für use-intl und 20,0 für react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Gemessen auf TanStack Start, mit demselben Paket `react-intlayer` ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)). Einen Vergleich Funktion für Funktion finden Sie in [Warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md).

## Schritt-für-Schritt-Anleitung zur Einrichtung von Intlayer in einer React Router v7-Anwendung

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code (konfigurationsbasiert)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Code (Dateisystem-Routen)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo (konfigurationsbasiert)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Siehe das [Konfigurationsbasierte Routing-Template](https://github.com/aymericzip/intlayer-react-router-v7-template) oder das [Dateisystem-Routen-Template](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) auf GitHub.

<Steps>
<Step number={1} title="Schnelleinrichtung mit `intlayer init`">

Führen Sie den Befehl `init` im Stammverzeichnis Ihres Projekts aus:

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

Er erkennt Ihr Framework und Ihren Paketmanager und führt dann Folgendes aus:

- installiert die Intlayer-Pakete für Ihren Stack
- erstellt die Konfigurationsdatei `intlayer.config.ts`
- fügt die Intlayer-Typen zu `tsconfig.json` und `.intlayer` zu `.gitignore` hinzu
- fügt das Plugin `intlayer()` zu `vite.config.ts` hinzu
- registriert die Lint- und Prettier-Plugins von Intlayer, wenn Ihr Projekt ESLint, oxlint oder Prettier verwendet

Mit `--interactive` fragt er außerdem, wie die Locale in Ihren URLs erscheint und wie Sie Ihre Inhalte deklarieren, und bietet dann optionale Tools an: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien, tragen Sie Ihre Locales in `intlayer.config.ts` ein und fahren Sie mit Schritt 5 fort.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Pakete mit Ihrem Paketmanager:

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

  Konfiguration, [Inhaltsdateien](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md), Übersetzung und [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md).

- **react-intlayer**
  Der Provider und die Hooks für React.

- **vite-intlayer**
  Das Vite-Plugin, das auch die Sprache des Besuchers erkennt und weiterleitet.

</Step>
<Step number={3} title="Konfiguration Ihres Projekts">

<Tabs group="routing-type">
<Tab label="Config-basiertes Routing" value="config-based">

### Architektur

Die Routen werden in `app/routes.ts` deklariert, mit einem optionalen Segment `/:locale?`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Konfiguration

Deklarieren Sie die Sprachen Ihrer App:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system-Routes" value="fs-routes">

### Architektur

`flatRoutes` liest die Routen aus den Dateinamen: Ein Punkt trennt zwei URL-Segmente, und `($locale)` ist die optionale Locale:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Konfiguration

Deklarieren Sie die Sprachen Ihrer App:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> In derselben Datei legen Sie den Routing-Modus, übersetzte URLs, den Cookie-Namen und die weiteren Optionen fest:

- [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Step>
<Step number={4} title="Integrieren Sie Intlayer in Ihre Vite-Konfiguration">

Fügen Sie das Plugin `intlayer()` hinzu:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Es kompiliert Ihre Inhaltsdateien und überwacht sie während der Entwicklung.

</Step>
<Step number={5} title="Konfigurieren der React Router v7 Routen">

<Tabs group="routing-type">
<Tab label="Config-basiertes Routing" value="config-based">

Beginnen Sie jede Route mit dem optionalen Segment `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Lokalisierte Startseite
  route("/:locale?/about", "routes/about/page.tsx"), // Lokalisierte Über-Seite
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system-Routes" value="fs-routes">

Lassen Sie `flatRoutes` die Dateinamen lesen:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignorieren Sie Inhaltsdeklarationsdateien, damit sie nicht als Routen behandelt werden
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` verhindert, dass Inhaltsdateien zu Routen werden.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Layout-Komponenten erstellen">

Der Root-Loader liest die Locale aus der URL, und `Layout` übergibt sie an `IntlayerProvider`.

#### Root-Layout

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Deklarieren Sie Ihre Inhalte">

Deklarieren Sie den Text der Seite in einer Datei direkt daneben, in jeder Sprache:

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      de: "Willkommen bei React Router v7 + Intlayer",
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      de: "Erstellen Sie mit React Router v7 und Intlayer ganz einfach mehrsprachige Anwendungen.",
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      de: "Erfahren Sie mehr über uns",
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      de: "Startseite",
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Inhaltsdateien können überall im Projekt liegen: [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) legen fest, wo Intlayer danach sucht.

> Bei dateisystembasiertem Routing nennen Sie diese Datei `app/routes/($locale)._index.content.ts`.

> Für weitere Details siehe die [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

- [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

</Step>
<Step number={8} title="Erstellen Sie locale-bewusste Komponenten">

Drei Ansätze stehen zur Wahl: eine kleine Komponente (am leichtesten), `localize()` (behält die Typen des Routers) oder die Option `navigation` des Plugins (keine Imports ändern, für bestehende Apps).

<Tabs group="localized-link">
  <Tab label="Komponente" value="component">

Eine Komponente, die ihr Ziel mit `localizeHref` lokalisiert:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.

Im Code lokalisieren Sie das Ziel auf dieselbe Weise. Mit dem folgenden Hook führt `navigate("/about")` zu `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Umschließen Sie `Link` (`react-router`) mit `localize`: Props und Typen bleiben erhalten, und interne URLs werden für die aktuelle Sprache lokalisiert. Ein französischsprachiger Nutzer, der auf `/about` klickt, landet auf `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.
- Übergeben Sie `locale`, um auf eine andere Sprache zu verlinken: `<LocalizedLink to="/about" locale="es">` verlinkt auf `/es/about`.

`localize` umschließt auch Navigations-Hooks. Mit dem folgenden Hook führt `navigate("/about")` zu `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Die Option `navigation` lokalisiert `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) beim Build, nur in Ihrem Code: Die Imports bleiben unverändert, und `<Link to="/about">` führt zu `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

Mit dem Plugin folgen Links der aktuellen Sprache. Für einen Link zu einer anderen Sprache, etwa in einem Sprachumschalter, verwenden Sie `localize()` und dessen Prop `locale` (vorheriger Tab).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Verwenden Sie Intlayer in Ihren Seiten">

Lesen Sie den Inhalt in der Komponente mit `useIntlayer` und in `meta` mit `getIntlayer`. Dank `validatePrefix` gibt der Loader für eine nicht unterstützte Sprache wie `/xx` einen 404 zurück.

#### Lokalisierte Startseite

<Tabs group="routing-type">
<Tab label="Config-basiertes Routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system-Routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> Weitere Informationen zum `useIntlayer` Hook finden Sie in der [Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useIntlayer.md).

- [useIntlayer Hook Dokumentation | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useIntlayer.md)

> Wenn Ihre App bereits existiert, holen der Compiler und der Befehl `extract` den Text aus Ihren Komponenten (Schritt 13):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

</Step>
<Step number={10} title="Erstellen Sie eine Locale-Switcher-Komponente">

Jeder Link öffnet die aktuelle Seite in einer anderen Sprache, und `setLocale` speichert die Wahl für den nächsten Besuch. Die Komponente liest eine Inhaltsdatei `locale-switcher` mit einem einzigen Feld, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-basiertes Routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - z.B. FR */}
              {localeItem}
            </span>
            <span>
              {/* Sprache in aktueller Locale - z.B. Francés mit aktueller Locale auf Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Sprache in ihrer eigenen Locale - z.B. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Sprache auf Englisch - z.B. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system-Routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Seite neu laden, um die neue Locale anzuwenden
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - z.B. FR */}
              {localeItem}
            </span>
            <span>
              {/* Sprache in aktueller Locale - z.B. Francés mit aktueller Locale auf Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Sprache in ihrer eigenen Locale - z.B. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Sprache auf Englisch - z.B. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> Weitere Informationen zum `useLocale` Hook finden Sie in der [Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md).

- [useLocale Hook Dokumentation | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="HTML-Attribute-Verwaltung hinzufügen">

Dieser Hook aktualisiert `lang` und `dir` am `<html>`-Tag, wenn die Sprache wechselt. `dir` ist für Sprachen wichtig, die von rechts nach links geschrieben werden, etwa Arabisch:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

Rufen Sie ihn in der Komponente `App` von `app/root.tsx` auf:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Middleware hinzufügen">

Seit v9 enthält das Plugin `intlayer()` einen Proxy. Bei einer URL ohne Locale liest er das Locale-Cookie, dann die Sprachen des Browsers, und leitet zur richtigen Sprache weiter. Mit `ignore` lassen Sie Ihre API-Routen außen vor.

> `react-router-serve` führt den Proxy nicht aus: Lokalisierte URLs funktionieren weiterhin, aber Besucher werden nicht weitergeleitet. Um Besucher auch in Produktion weiterzuleiten, verwenden Sie einen Nitro-Build, der den Proxy enthält. Auf Ihrem eigenen Node.js-Server binden Sie [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/vite-intlayer/intlayerProxy.md) aus `vite-intlayer` als Middleware ein und verschieben das Paket nach `dependencies`.

> Zum Abschalten setzen Sie `routing.enableProxy` in `intlayer.config.ts` auf `false`.

- [v9 Release Notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Extrahieren Sie den Inhalt Ihrer Komponenten" isOptional={true}>

In einer bestehenden App müssen Sie den Text nicht von Hand verschieben.

`intlayer extract` holt ihn aus Ihren Komponenten und schreibt neben jede eine `.content`-Datei. Der Compiler macht dasselbe bei jedem Build.

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Die Optionen stehen im Abschnitt `compiler` von `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Rest Ihrer Config
  compiler: {
    /**
     * Zeigt an, ob der Compiler aktiviert sein soll.
     */
    enabled: true,

    /**
     * Zeigt an, ob die Komponenten nach der Transformation gespeichert werden sollen.
     *
     * - Falls `true`, schreibt der Compiler die Komponentendatei auf die Festplatte. So wird die Transformation permanent, und der Compiler überspringt die Transformation beim nächsten Prozess. Auf diese Weise kann der Compiler die App transformieren und anschließend entfernt werden.
     *
     * - Falls `false`, wird der Compiler den `useIntlayer()` Funktionsaufruf nur in die Buildausgabe einfügen und die Basis-Codebasis intakt halten. Die Transformation wird nur im Speicher durchgeführt.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract-Befehl'>

Führen Sie den Extractor aus, um Ihre Komponenten zu transformieren und den Inhalt zu extrahieren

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
 <Tab value='Babel-Compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Der Compiler ist Teil des Plugins `intlayer()`: Sie müssen nichts hinzufügen.

 </Tab>
 <Tab value='intlayer < 9'>

Aktualisieren Sie Ihre `vite.config.ts`, um das `intlayerCompiler` Plugin einzuschließen:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Fügt das Compiler-Plugin hinzu
  ],
});
```

 </Tab>
 </Tabs>

Bauen Sie dann die App, oder starten Sie sie im Entwicklungsmodus:

```bash packageManager="npm"
npm run build # Oder npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Oder pnpm run dev
```

```bash packageManager="yarn"
yarn build # Oder yarn dev
```

```bash packageManager="bun"
bun run build # Oder bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## TypeScript konfigurieren

Binden Sie die generierten Typen ein, um Autovervollständigung und Typfehler für Ihre Inhalte zu erhalten.

`intlayer init` erledigt das für Sie:

```json5 fileName="tsconfig.json"
{
  // ... Ihre vorhandenen Konfigurationen
  include: [
    // ... Ihre vorhandenen includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Git-Konfiguration

Der Ordner `.intlayer` wird aus Ihren Inhaltsdateien generiert und gehört nicht in Git.

`intlayer init` erledigt das für Sie:

```plaintext fileName=".gitignore"
# Von Intlayer generierte Dateien ignorieren
.intlayer
```

## VS Code Extension

Installieren Sie die Intlayer-Erweiterung für VS Code:

- [Vom VS Code Marketplace installieren](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 auf useIntlayer in Home.tsx öffnet die Inhaltsdatei home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Diese Extension bietet:

- **Autocompletion** für Übersetzungsschlüssel.
- **Echtzeit-Fehlererkennung** für fehlende Übersetzungen.
- **Inline-Vorschau** des übersetzten Inhalts.
- **Quick Actions** zum einfachen Erstellen und Aktualisieren von Übersetzungen.

Die Erweiterung extrahiert auch den Text einer Komponente und führt `build`, `fill` und `test` aus einem eigenen Tab aus. In anderen Editoren bietet der [LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) Navigation und Autovervollständigung.

- [Intlayer VS Code Extension-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

## Weiter geht's

Übersetzer können den Text direkt in der laufenden App bearbeiten, oder außerhalb des Codes in Intlayer Studio:

![Visueller Editor: ein in der App ausgewählter Text mit seinen Werten auf Englisch, Französisch und Spanisch in einem Seitenpanel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

## Dokumentationsreferenzen

- [Intlayer Documentation](https://intlayer.org)
- [React Router v7 Documentation](https://reactrouter.com/)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

Ihre React Router v7-App hat jetzt eine URL pro Sprache, typisierte Inhalte und einen Sprachumschalter.

## Häufig gestellte Fragen

<FAQ>

<Question title="Welche verschiedenen Lösungen stehen zur Verfügung, um eine React Router v7 App zu internationalisieren?">

React Router v7 wird ohne Message Layer ausgeliefert, daher kombinieren Sie es mit einer i18n-Bibliothek:

- **`react-i18next` / `i18next`**: Ausgereift, aber standardmäßig ohne Typen und immer als ganzer Namespace geladen.
- **`react-intl`** und **`Lingui`**: Leichtere Bundles und etwas Typisierung, aber die Kataloge bleiben zentral.
- **`Intlayer`**: Typen, Tree Shaking und Bearbeitungstools nutzen dieselben Inhaltsdateien.

Siehe [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md) und das [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md).

- [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Wie viel fügt i18n zur Bundle-Größe meiner React Router App hinzu?">

Unter TanStack Start wiegt die Bibliothek 4,8 KB (gzip), gegenüber 13,0 KB bei `use-intl` und 20,0 KB bei `react-i18next` ([TanStack Start-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)). Der Rest ist Ihr Text: Laden Sie mit [dynamischen Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) nur eine Sprache auf einmal, und entfernen Sie ungenutzte Felder mit der Option `purge` ([Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)).

- [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `react-i18next` oder `react-intl` migrieren, ohne meine Komponenten umzuschreiben?">

Ja. Die [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) bieten dieselbe API wie `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` und `Lingui`, lesen aber Intlayer-Dictionaries. Ihre Komponenten bleiben, wie sie sind. Um schrittweise auf `useIntlayer` umzusteigen, folgen Sie den [Migrationsguides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration.md).

- [react-i18next Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md)
- [i18next Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine bestehenden JSON-Übersetzungsdateien behalten?">

Ja. Richten Sie eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) auf Ihre JSON- oder gettext-PO-Dateien, und Intlayer liest und schreibt sie an Ort und Stelle. In v9 verwenden Sie die Plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) und [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md). Auch `.content`-Dateien lassen sich [nach Sprache](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) aufteilen.

- [Sync JSON Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [Sync PO Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Pro-Locale-Dateien](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meinen Inhalt Schlüssel für Schlüssel verschieben?">

Nein. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) holt den Text aus Ihren Komponenten und schreibt neben jede eine `.content`-Datei.

Der [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) macht dasselbe bei jedem Build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

Text, den es nur zur Laufzeit gibt, etwa Meldungen einer API, müssen Sie weiterhin deklarieren.

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

</Question>
<Question title="Welche Editor- und AI-Agent-Tools sind verfügbar?">

Fünf Komponenten, alle optional:

- **[VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: öffnet die Inhaltsdatei zu einem `useIntlayer`-Schlüssel, extrahiert den Text einer Komponente und führt `build`, `fill` und `test` aus.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Navigation in anderen Editoren, mit Vorschau und Autovervollständigung der Schlüssel.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: lässt Ihren KI-Assistenten die aktuelle Doku lesen und Befehle wie `intlayer fill` ausführen.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: bringen Ihrem KI-Agenten Ihr Routing-Setup und die Inhaltstypen bei.
- **[ESLint Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: die Regel `no-raw-text` meldet hartcodierten Text.

</Question>
<Question title="Wie füge ich ein Locale-Segment zu meinen Routen hinzu?">

Beginnen Sie die Route mit `/:locale?`, oder nennen Sie die Datei bei dateisystembasiertem Routing `($locale).about.tsx` (Schritt 5). Im Loader können Sie mit `validatePrefix` für eine nicht unterstützte Sprache einen 404 zurückgeben (Schritt 9).

</Question>
<Question title="Muss ich das Locale in die URL einfügen?">

Nein. `routing.mode` akzeptiert `"prefix-no-default"` (Standard: `/about` und `/fr/about`), `"prefix-all"`, `"no-prefix"` und `"search-params"`. Jede Sprache kann auch [ihre eigene Domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_domains.md) haben. In jedem Fall erzeugt `getMultilingualUrls` die `hreflang`-Links. Siehe die [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Question>
<Question title="Funktioniert es mit React Router im Framework-Modus, mit SSR und Loadern?">

Ja. Der Inhalt steht im HTML, das der Server sendet. In einem Loader oder einer Action übergeben Sie `params.locale` an `getIntlayer`, so wie es `meta` in Schritt 9 tut. Bei der Client-Navigation behält `LocalizedLink` die Sprache bei.

</Question>
<Question title="Wie füge ich hreflang-Tags für SEO hinzu?">

Erstellen Sie die URLs mit `getMultilingualUrls`, und geben Sie sie mit einem `x-default`-Eintrag aus der `meta`-Funktion der Route zurück. Für die Sitemap schreibt `generateSitemap` dieselben Links. Deklarieren Sie ihre Route mit `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="Wie baue ich einen Sprachschalter, der auf der aktuellen Seite bleibt?">

Entfernen Sie die Locale mit `getPathWithoutLocale` aus dem aktuellen Pfad, und übergeben Sie den Pfad dann an `getLocalizedUrl` (Schritt 10). Um die Query-Parameter zu behalten, hängen Sie `search` aus `useLocation` an den Pfad an. Um die Scrollposition zu behalten, geben Sie dem `Link` die Prop `preventScrollReset`.

</Question>
<Question title="Wie übersetze ich die App automatisch mit AI?">

Führen Sie [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md) aus. Der Befehl übersetzt fehlende Inhalte mit Ihrem eigenen KI-Anbieter und API-Schlüssel. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md) übersetzt `--git-diff` nur, was sich im Branch geändert hat.

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)

</Question>
<Question title="Unterstützt Intlayer Plurale, Geschlecht und Rich Text?">

Ja: [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md), [geschlechtsspezifische Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md), Bedingungen, [Insertionen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md) und [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md) für Zahlen, Daten und Währungen.

- [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)
- [geschlechtsspezifische Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)
- [Insertionen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md)

</Question>
<Question title="Wie können Übersetzer den Inhalt bearbeiten, ohne den Code zu berühren?">

Im [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) klicken sie auf einen Text der laufenden App, und die Änderung wird in Ihre Inhaltsdateien geschrieben. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) wird der Inhalt außerhalb des Codes verwaltet, und [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) aktualisiert die App ohne Deployment.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Question>
<Question title="Welche Auswirkungen hat der visuelle Editor auf die Performance? Ist er überdimensioniert, wenn ich ihn nicht benötige?">

Keine, wenn Sie den [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) nicht aktivieren.

- [visuelle Editor von Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

Aktiviert fügt er etwa 5 KB hinzu, die nur geladen werden, wenn der Editor in Gebrauch ist. Die Oberfläche selbst läuft in einer separaten App.

</Question>
<Question title="Ist Intlayer kostenlos und Open Source?">

Ja, unter der Apache-2.0-Lizenz, auch für kommerzielle Projekte. Das gilt für die Bibliothek, die CLI, den Compiler und den visuellen Editor. Das gehostete Intlayer Studio ist ein optionaler kostenpflichtiger Dienst, und Sie können es [selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
