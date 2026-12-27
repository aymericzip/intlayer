---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Vollständige Anleitung zur Übersetzung Ihrer App"
description: "Intlayer in Remix 3 einrichten: Locale-Erkennung in der Router-Middleware, übersetzte Route-Handler und Views sowie lokalisierte URLs."
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Webstandards
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Lokalisierte Links hinzufügen: `localizeHref`, `localize(redirect)` und die JSX-Runtime von `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Verwendung der remix-intlayer Middleware und Hooks"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Erste Dokumentation für Remix 3"
author: aymericzip
---

# Übersetzen Sie Ihre Remix 3-Website mit Intlayer

Richten Sie i18n in einer **Remix 3**-App mit **Intlayer** ein: Routing nach Gebietsschema, typsichere Inhaltsdeklarationen und serverseitig gerenderte JSX-Komponenten, auf Node.js, Bun, Deno und Cloudflare Workers.

## Was ist Remix 3?

**Remix 3** ist ein **komponierbares, Runtime-unabhängiges Web-Framework, das vollständig auf Webstandards aufbaut**. Es ist weder an einen Bundler noch an eine proprietäre Server-API gebunden und wird als Packages mit jeweils einem Zweck ausgeliefert:

- **`remix/fetch-router`** (oder `remix/router`): Schlankes, standardkonformes Routing auf Basis der Fetch-API (`Request` und `Response`).
- **`remix/component`**: Ein JSX-Komponentenmodell (`jsxImportSource: "remix/component"`). Eine Komponente ist eine Setup-Funktion, die eine Render-Funktion zurückgibt, ähnlich wie React, aber der Zustand verbleibt in einfachen JavaScript-Closures.
- **`remix/middleware/render`**: Richtet `context.render(<Page />)` für jeden Request ein und streamt den JSX-Baum in eine HTML-`Response`.
- **`remix/node-fetch-server`**: Server-Adapter für Node.js mit nativer Unterstützung für Bun, Deno und Edge-Runtimes.
- **`remix/cookie`**: Kryptografisch sicheres Parsen und Serialisieren von Cookies.

**`remix-intlayer`** ergänzt eine Locale-Middleware und die Hooks `useIntlayer` / `useDictionary` / `useLocale` aus `react-intlayer`, gebunden an den Remix-Anfragekontext. Mit **Intlayer** erhalten Sie Typsicherheit zur Kompilierzeit, automatisierte KI-Übersetzungen, Server-Rendering ohne Overhead und Routing nach Gebietsschema.

## Inhaltsverzeichnis

<TOC/>

## Warum Intlayer gegenüber Alternativen wählen?

Im Vergleich zu `i18next` oder eigenen Übersetzungs-Loadern bietet Intlayer:

<AccordionGroup>
<Accordion header="Vollständige Unterstützung für Remix 3 und Webstandards">

`remix-intlayer` klinkt sich als Middleware in den Fetch-Router von Remix 3 ein und baut auf Webstandards auf (`Request`, `Response`, `Headers`, `URL`). Sie liest das Gebietsschema aus dem URL-Pfad, aus Cookies oder dem `Accept-Language`-Header und stellt es Handlern, Ansichten und `remix/component`-Komponenten bereit, ohne dass Sie es durchreichen müssen oder an eine Runtime gebunden sind.

</Accordion>
<Accordion header="Typsichere Inhaltsdeklarationen">

Keine losen JSON-Schlüssel und keine Abstürze wegen fehlender Schlüssel zur Laufzeit. TypeScript prüft jedes deklarierte Gebietsschema und warnt beim Build, wenn eine Übersetzung fehlt oder ungültig ist.

![TypeScript-Fehler in home.content.ts: Die Übersetzung en fehlt](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Kein Bundle-Overhead auf dem Server">

Remix 3 rendert JSX auf dem Server und streamt das HTML, sodass nur der Text des angefragten Gebietsschemas in die Ausgabe gelangt. Ein Hydration-Bundle oder Übersetzungskatalog ist nur nötig, wenn eine Komponente als `clientEntry` markiert ist.

</Accordion>
<Accordion header="Bereit für KI-Agenten und Automatisierung">

Die Inhaltsdeklarationen (`.content.ts`) liegen neben Ihrer Routen-Logik, was den Kontext verringert, den ein Large Language Model (LLM) braucht. `intlayer fill` und `intlayer test` automatisieren Übersetzungen in CI/CD, zu den Kosten Ihres eigenen KI-Anbieters.

</Accordion>
<Accordion header="Visueller Editor und Intlayer Studio">

Mit dem selbst gehosteten [Visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) und [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) passen Redakteure ohne Technikkenntnisse, Übersetzer und Texter Inhalte an, ohne den Code erneut zu deployen.

![Visueller Editor: ein in der App ausgewählter Text mit seinen Werten auf Englisch, Französisch und Spanisch in einem Seitenpanel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Schritt-für-Schritt-Anleitung

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - So internationalisieren Sie Ihre Anwendung mit Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Sehen Sie sich die [Anwendungsvorlage](https://github.com/aymericzip/intlayer-remix-3-template) auf GitHub an.

<Steps>
<Step number={1} title="Abhängigkeiten installieren">

Installieren Sie `intlayer`, `remix-intlayer` und `remix` (Version 3) mit Ihrem bevorzugten Paketmanager:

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

- **`intlayer`**: Internationalisierungs-Kernengine für Konfigurationsverwaltung, Wörterbuch-Deklaration (`t()`, `Dictionary`), CLI-Tools und Laufzeit-Interpreter.
- **`remix-intlayer`**: Die Remix 3-Integration: die `intlayer()`-Router-Middleware, die das Gebietsschema jeder Anfrage auflöst, und die Hooks `useIntlayer`, `useDictionary` und `useLocale`, die es an jeder nachgelagerten Stelle auslesen.
- **`remix`**: Das einheitliche Remix 3 Framework-Paket mit Exporten für `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` und `remix/node-fetch-server`.

</Step>
<Step number={2} title="Intlayer konfigurieren">

### Architektur

`intlayer()` wird in `createRouter()` vor `render()` registriert. Die Middleware entfernt das Gebietsschema-Präfix, bevor der Router abgleicht, sodass `src/routes.ts` jede Route einmal ohne `:locale`-Segment deklariert. Der Rest der Anfrage läuft in einem `AsyncLocalStorage`-Bereich, sodass `useIntlayer` / `useLocale` das Gebietsschema ohne Argument lesen. Inhaltsdeklarationen liegen neben Ihren Ansichten in `src/`:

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

### Konfiguration

Erstellen Sie eine Datei `intlayer.config.ts` im Stammverzeichnis Ihres Projekts, um Ihre unterstützten Sprachen und Internationalisierungseinstellungen zu definieren:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.GERMAN],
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
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.GERMAN],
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
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.GERMAN],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Weitere Konfigurationsoptionen finden Sie in der [Dokumentation zur Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Dokumentation zur Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Step>
<Step number={3} title="Mehrsprachige Inhalte deklarieren">

Deklarieren Sie Ihre lokalisierten Inhalte in einer `.content.ts`-Datei:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      de: "Willkommen bei Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      de: "Eine zusammensetzbare Anwendung auf Basis offener Webstandards mit nativer i18n.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      de: "Sprache wechseln:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer unterstützt auch JSON-, YAML- und CommonJS-Formate. Siehe die [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

- [Dokumentation zur Inhaltsdeklaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

![F12 auf useIntlayer in Home.tsx öffnet die Inhaltsdatei home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Intlayer-Wörterbücher erstellen">

Kompilieren Sie die Inhaltsdeklarationen, um TypeScript-Typen und Laufzeit-Registries zu generieren:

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

Dies kompiliert Ihre Inhalte in das Artefakt-Verzeichnis `.intlayer` und ermöglicht vollständige TypeScript-Autovervollständigung sowie schnelle Wörterbuch-Abfragen.

</Step>
<Step number={5} title="Intlayer-Middleware hinzufügen">

Remix 3 bietet eine zusammensetzbare Middleware-Pipeline über `createRouter({ middleware: [...] })`.

`remix-intlayer` liefert die `intlayer()`-Middleware, das Remix-Gegenstück zu den Proxys von `next-intlayer` und `vite-intlayer`. Für jede eingehende Anfrage:

1. **Routet sie das Gebietsschema** gemäß `routing.mode` (standardmäßig `prefix-no-default`). Eine URL ohne Präfix wird zur lokalisierten URL des erkannten Gebietsschemas weitergeleitet (Speicher-Cookie `INTLAYER_LOCALE` oder benutzerdefinierter Header `x-intlayer-locale`, dann die Standard-`Accept-Language`-Aushandlung, dann Ihre `defaultLocale`), sofern dieses Gebietsschema ein Präfix benötigt. Eine URL mit Präfix wie `/fr/about` wird **von der Route `/about`** auf Französisch bedient, `/en/about` wird zu `/about` weitergeleitet, und `routing.rewrite`-Regeln gelten in beide Richtungen (`/fr/about` → `/fr/a-propos`). Im Modus `search-params` steht das Gebietsschema als `?locale=` in der URL. Statische Assets und, mit `routing.domains`, Locale-Domains werden wie in den anderen Integrationen behandelt.
2. **Löst sie das Gebietsschema auf** und legt es im Remix-Anfragekontext als `context.intlayer` (oder `context.get(Intlayer)`) mit `locale`, `defaultLocale` und `availableLocales` ab.
3. **Speichert sie das Gebietsschema** über das konfigurierte Cookie / den Header, sodass Folgeanfragen dasselbe Gebietsschema auflösen.

Routen werden daher in jedem Routing-Modus nur einmal ohne `:locale`-Segment deklariert. Der Rest der Anfrage läuft in einem an den Anfragekontext gebundenen `AsyncLocalStorage`-Bereich, sodass die Hooks das Gebietsschema in Routen-Handlern, Ansichten und `remix/component`-Komponenten ohne Argument lesen:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Überall nachgelagert zur Middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` oder `useIntlayer("faq", { item: 2 })` überschreiben das Anfrage-Gebietsschema für einen Aufruf, und `useDictionary(homeContent)` liest ein importiertes Wörterbuch anstelle eines Schlüssels. Außerhalb einer Anfrage greifen die Hooks auf das Standard-Gebietsschema zurück.

> Die Middleware bereitet auch die Intlayer-Wörterbücher beim Serverstart vor, sodass ein fehlendes `intlayer build` die Registry nicht leer hinterlässt.

> Setzen Sie `routing.enableProxy: false` in `intlayer.config.ts`, um nur die Locale-Auflösung beizubehalten und das Routing selbst zu übernehmen. `intlayer({ ignore })` lässt passende Anfragen unverändert (zum Beispiel ein API-Präfix), und `intlayer({ isDevServer })` steuert, ob die gespeicherte Locale im standardmäßigen `enableProxy`-Automatikmodus Weiterleitungen auslöst.

</Step>
<Step number={6} title="Typsichere Routen definieren">

Definieren Sie Ihre Anwendungsrouten mit `route()` aus `remix/routes`. Deklarieren Sie sie einmal, ohne Locale-Segment. Die Middleware bedient daraus jede Sprache:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` bietet eine typsichere URL-Generierung in der gesamten Anwendung, und `getLocalizedPath` wendet den Routing-Modus darauf an:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Lokalisierte Seiten mit JSX rendern">

Remix 3 rendert die Benutzeroberfläche mit JSX-Komponenten aus `remix/component`. Eine Komponente ist eine **Setup-Funktion**, die ein `Handle` empfängt und eine **Render-Funktion** zurückgibt. Das Setup wird einmal pro Instanz ausgeführt, das Rendering bei jeder Aktualisierung, und Props werden über `handle.props` gelesen.

Beginnen Sie mit einer gemeinsamen `Document`-Hülle, die die `<html lang="..." dir="...">`-Attribute anhand des von der Middleware aufgelösten Gebietsschemas setzt:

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

Erstellen Sie dann die Startseite. Sie liest das lokalisierte Wörterbuch mit `useIntlayer` und rendert einen Sprachumschalter anhand der Prop `pathname`, die der Router in Schritt 8 übergibt:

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

> Remix JSX ist nicht React: `class` wird so geschrieben, wie es ist (`className` wird ebenfalls akzeptiert), und Re-Renderings werden explizit mit `handle.update()` ausgelöst. Interpolierte Werte werden automatisch maskiert. Die Intlayer-Hooks sind einfache Funktionen, die den Anfragebereich lesen, sodass sie sowohl in der Setup- als auch in der Render-Funktion aufgerufen werden können.

</Step>
<Step number={8} title="Router und Server verbinden">

Fügen Sie die `render()`-Middleware aus `remix/middleware/render` neben der Intlayer-Middleware hinzu. Sie richtet `context.render(node, init)` für jeden Request ein und streamt den JSX-Baum in eine HTML-`Response` (stellt `<!DOCTYPE html>` voran und setzt den `Content-Type`-Header):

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

> `context.render` akzeptiert ein optionales `ResponseInit` als zweites Argument, z. B. `context.render(<NotFoundPage />, { status: 404 })`. Das aufgelöste Gebietsschema bleibt vom Handler aus als `context.intlayer.locale` erreichbar, beispielsweise um eine `Response.json`-Antwort zu erstellen.

Stellen Sie den Router abschließend über einen standardmäßigen `fetch`-Handler bereit. Derselbe Router läuft auf Node.js, Bun, Deno und Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Server läuft unter http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Internationalisierte Links" isOptional={true}>

Die Middleware leitet französische Besucher von `/about` auf `/fr/about` um. Verlinken Sie direkt auf die lokalisierte URL: Das spart die Weiterleitung, und Suchmaschinen sehen die richtige URL. Diese Komponente lokalisiert ihr `href` für das Locale der Anfrage:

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

Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.

<Tabs group="localized-link">
  <Tab label="Komponente" value="component">

Lokalisieren Sie in einem Route-Handler die Weiterleitung auf dieselbe Weise. Mit der folgenden Funktion leitet `localizedRedirect("/about")` auf `/fr/about` um:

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

Umschließen Sie in einem Route-Handler `redirect` (`remix/response/redirect`) mit `localize`: `localizedRedirect("/about")` leitet auf `/fr/about` um.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Übergeben Sie `locale`, um auf eine andere Sprache umzuleiten: `localize(redirect, { locale: "es" })("/about")` leitet auf `/es/about` um.

  </Tab>
  <Tab label="Plugin" value="plugin">

Verwenden Sie `remix-intlayer` statt `remix/component` als JSX-Importquelle: Die `<a>`-Elemente Ihrer Views werden beim Rendern lokalisiert, ohne `LocalizedLink`, und `<a href="/about">` führt zu `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Mit dem Plugin folgen Links der Sprache der Anfrage. Ein Link zu einer anderen Sprache, etwa in einem Sprachumschalter, nennt sie mit `hreflang`: `<a href="/about" hreflang="es">` führt zu `/es/about`. Für Weiterleitungen verwenden Sie `localize(redirect)` (vorheriger Tab).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Übersetzungen prüfen und automatisch ausfüllen">

Intlayer bietet eine CLI, um fehlende Übersetzungen zu prüfen und automatisch per KI zu ergänzen:

```bash packageManager="npm"
# Fehlende Übersetzungen prüfen
npx intlayer test

# Fehlende Übersetzungen mit KI ergänzen
npx intlayer fill
```

```bash packageManager="pnpm"
# Fehlende Übersetzungen prüfen
pnpm dlx intlayer test

# Fehlende Übersetzungen mit KI ergänzen
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Fehlende Übersetzungen prüfen
yarn dlx intlayer test

# Fehlende Übersetzungen mit KI ergänzen
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Fehlende Übersetzungen prüfen
bun x intlayer test

# Fehlende Übersetzungen mit KI ergänzen
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript-Konfiguration

Legen Sie JSX auf die `remix/component`-Runtime fest und stellen Sie sicher, dass Ihre `tsconfig.json` die generierten `.intlayer`-Typen enthält:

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

> `jsxImportSource: "remix/component"` sorgt dafür, dass `<HomePage />` mit `createElement` von Remix anstelle von React aufgelöst wird.

## Fazit

Remix 3 und Intlayer ergeben einen schlanken, vollständig typisierten, zwischen Runtimes portierbaren Stack auf offenen Webstandards, von lokalisierten Marketingseiten bis zu global verteilten, am Edge gerenderten Diensten.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie erkenne ich in Remix 3 die Sprache des Nutzers?">

Registrieren Sie `intlayer()` in `createRouter()` vor `render()`. Im Standard-Routing-Modus wird zuerst das URL-Präfix verwendet. Ohne Präfix liest es die gespeicherte Locale (das Cookie `INTLAYER_LOCALE` oder den Header `x-intlayer-locale`), dann `Accept-Language`, dann Ihre `defaultLocale`. Lesen Sie das Ergebnis mit `useLocale()` an beliebiger Stelle im Request oder als `context.intlayer.locale` in einem Handler.

</Question>

<Question title="Wie füge ich hreflang-Tags zu einer Remix-3-App hinzu?">

Rendern Sie im `<head>` Ihrer Document-Komponente ein `<link rel="alternate">` pro Locale. `getMultilingualUrls` aus `intlayer` gibt die lokalisierte URL eines Pfads für jede deklarierte Locale zurück:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Stellen Sie jeder URL den Origin Ihrer Website voran, da Suchmaschinen absolute `hreflang`-Links erwarten.

</Question>

<Question title="Funktioniert Intlayer mit Remix 3 auf Cloudflare Workers oder Bun?">

Ja. `remix-intlayer` ist eine Middleware für den Fetch-Router, derselbe Router läuft also auf Node.js, Bun, Deno und Cloudflare Workers. Die Locale des Requests wird in `AsyncLocalStorage` aus `node:async_hooks` gehalten. Aktivieren Sie auf Cloudflare Workers das Compatibility Flag `nodejs_compat` in Ihrer Wrangler-Konfiguration, damit dieses Modul verfügbar ist.

</Question>

</FAQ>
