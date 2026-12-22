---
createdAt: 2025-11-20
updatedAt: 2026-12-22
priority: 9
title: "SvelteKit i18n - Vollständiger Leitfaden zur Übersetzung Ihrer App"
description: "Intlayer in SvelteKit einrichten: Locale-Routing mit Hooks, übersetzte Inhalte in load-Funktionen und Komponenten, hreflang und Sitemap."
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - SvelteKit
  - JavaScript
  - SSR
slugs:
  - doc
  - environment
  - sveltekit
applicationTemplate: https://github.com/aymericzip/intlayer-sveltekit-template
applicationShowcase: https://intlayer-sveltekit-template.vercel.app
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Locale-Proxy in `hooks.server.ts` mit `createIntlayerWebProxyHandler` ausführen und den Guide auf SvelteKit 3 aktualisieren"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Inhaltsregeln statt `contentDir` und `compiler.output` verwenden"
  - version: 9.12.0
    date: 2026-12-11
    changes: "`localize` für lokalisierte Links und Navigation verwenden"
  - version: 9.11.0
    date: 2026-12-08
    changes: "SvelteKit 3 / SvelteKit 2 Tabs hinzugefügt und Beispiele auf Svelte-5-Syntax aktualisiert"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Aktualisieren der Solid useIntlayer API-Nutzung auf direkten Eigenschaftszugriff"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Init-Befehl hinzufügen"
  - version: 7.1.10
    date: 2025-11-20
    changes: "Historie initialisiert"
author: aymericzip
---

# Übersetzen Sie Ihre SvelteKit-Website mit Intlayer

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-sveltekit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-sveltekit-template.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-sveltekit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Inhaltsverzeichnis

<TOC/>

## Warum Intlayer gegenüber Alternativen?

Im Vergleich zu Hauptlösungen wie „svelte-i18n“ oder „i18next“ ist Intlayer eine Lösung, die über integrierte Optimierungen verfügt wie:

<AccordionGroup>
<Accordion header="Vollständige SvelteKit-Abdeckung">

Intlayer ist für die perfekte Zusammenarbeit mit SvelteKit optimiert, indem es **mehrsprachiges Routing**, **SSR-Unterstützung** und alle für die Skalierung der Internationalisierung (i18n) erforderlichen Funktionen bietet.

</Accordion>
<Accordion header="Bundle-Größe">

Anstatt riesige JSON-Dateien in Ihre Seiten zu laden, laden Sie nur den erforderlichen Inhalt. Intlayer hilft **Ihre Bundle- und Seitengröße um bis zu 50 % zu reduzieren**.

</Accordion>
<Accordion header="Wartbarkeit">

Durch die Festlegung des Inhaltsbereichs Ihrer Anwendung wird die Wartung für umfangreiche Anwendungen erleichtert. Sie können einen einzelnen Feature-Ordner duplizieren oder löschen, ohne die mentale Belastung durch die Überprüfung Ihrer gesamten Inhaltscodebasis auf sich nehmen zu müssen. Darüber hinaus ist Intlayer **vollständig typisiert (fully typed)**, um die Genauigkeit Ihrer Inhalte sicherzustellen.

</Accordion>
<Accordion header="KI-Agent">

Durch die gemeinsame Platzierung von Inhalten **reduziert sich der von Large Language Models (LLMs) benötigte Kontext**. Intlayer verfügt außerdem über eine Reihe von Tools, wie zum Beispiel eine **CLI** zum Testen auf fehlende Übersetzungen,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**, um die Entwicklererfahrung (DX) für KI-Agenten noch reibungsloser zu gestalten.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

Nutzen Sie die Automatisierung, um Ihre CI/CD-Pipeline mit dem LLM Ihrer Wahl auf Kosten Ihres KI-Anbieters zu übersetzen. Intlayer bietet außerdem einen **Compiler** zur Automatisierung der Inhaltsextraktion sowie [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) zur Unterstützung der **Übersetzung im Hintergrund**.

- [Webplattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Leistung">

Das Verbinden großer JSON-Dateien mit Komponenten kann zu Leistungs- und Reaktivitätsproblemen führen. Intlayer optimiert das Laden Ihrer Inhalte zur Erstellungszeit.

</Accordion>
<Accordion header="Skalierung mit Nicht-Entwickler">

Intlayer ist mehr als nur eine i18n-Lösung. Es bietet einen **selbstgehosteten [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)**, um Ihnen zu helfen Verwalten Sie Ihre mehrsprachigen Inhalte in **Echtzeit** und gestalten Sie die Zusammenarbeit mit Übersetzern, Textern und anderen Teammitgliedern reibungslos. Inhalte können lokal und/oder remote gespeichert werden.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Schritt-für-Schritt-Anleitung zur Einrichtung von Intlayer in einer SvelteKit-Anwendung

Siehe [Application Template](https://github.com/aymericzip/intlayer-sveltekit-template) auf GitHub.

Um zu beginnen, erstellen Sie ein neues SvelteKit-Projekt. Hier ist die finale Struktur, die wir erstellen werden:

```bash
.
├── intlayer.config.ts
├── package.json
├── src
│   ├── app.d.ts
│   ├── app.html
│   ├── hooks.server.ts
│   ├── lib
│   │   ├── LocaleSwitcher.svelte
│   │   └── LocalizedLink.svelte
│   ├── params.ts                 # SvelteKit 2: params/locale.ts
│   └── routes
│       ├── [[locale=locale]]
│       │   ├── +layout.svelte
│       │   ├── +layout.ts
│       │   ├── +page.svelte
│       │   ├── +page.ts
│       │   ├── about
│       │   │   ├── +page.svelte
│       │   │   ├── +page.ts
│       │   │   └── page.content.ts
│       │   ├── Counter.content.ts
│       │   ├── Counter.svelte
│       │   ├── Header.content.ts
│       │   ├── Header.svelte
│       │   ├── home.content.ts
│       │   └── layout.content.ts
│       ├── +layout.svelte
│       └── layout.css
├── static
│   ├── favicon.svg
│   └── robots.txt
├── tsconfig.json
└── vite.config.ts
```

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
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**: Das Kernpaket für i18n.
- **svelte-intlayer**: Stellt Context-Provider und Stores für Svelte/SvelteKit bereit.
- **vite-intlayer**: Das Vite-Plugin zur Integration von Inhaltsdeklarationen in den Build-Prozess.

</Step>
<Step number={3} title="Konfiguration Ihres Projekts">

Erstellen Sie eine Konfigurationsdatei im Stammverzeichnis Ihres Projekts:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

</Step>
<Step number={4} title="Integrieren Sie Intlayer in Ihre Vite-Konfiguration">

Aktualisieren Sie Ihre `vite.config.ts`, um das Intlayer-Plugin einzubinden. Dieses Plugin übernimmt die Transpilierung Ihrer Inhaltsdateien.

```typescript fileName="vite.config.ts"
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(), // Reihenfolge ist wichtig, Intlayer sollte vor SvelteKit stehen
    sveltekit({ adapter: adapter() }), // SvelteKit 3: die Optionen aus svelte.config.js
  ],
});
```

> SvelteKit 3 liest seine Optionen (`adapter`, `prerender`…) aus `sveltekit({...})` und lehnt eine `svelte.config.js`-Datei ab, und `tsconfig.json` erweitert `$app/tsconfig`. Mit SvelteKit 2 bleiben die Optionen in `svelte.config.js`, du rufst `sveltekit()` ohne Argument auf und erweiterst `./.svelte-kit/tsconfig.json`.

</Step>
<Step number={5} title="Deklarieren Sie Ihren Inhalt">

Erstellen Sie Ihre Inhaltsdeklarationsdateien irgendwo in Ihrem `src`-Ordner (z. B. `src/lib/content` oder neben Ihren Komponenten). Diese Dateien definieren den übersetzbaren Inhalt für Ihre Anwendung mithilfe der Funktion `t()` für jede Locale.

```ts fileName="src/features/hero/hero.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero-section",
  content: {
    title: t({
      en: "Welcome to SvelteKit",
      fr: "Bienvenue sur SvelteKit",
      es: "Bienvenido a SvelteKit",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

</Step>
<Step number={6} title="Verwenden Sie Intlayer in Ihren Komponenten">

Jetzt kannst du die Funktion `useIntlayer` in einer beliebigen Svelte-Komponente verwenden. Sie gibt einen reaktiven Store zurück, der sich automatisch aktualisiert, wenn sich das Locale ändert. Die Funktion respektiert automatisch das aktuelle Locale (sowohl bei SSR als auch bei clientseitiger Navigation).

-Präfix verwenden, um auf den reaktiven Wert zuzugreifen (z. B. `$content.title`).

```svelte fileName="src/lib/components/Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  // "hero-section" entspricht dem in Schritt 5 definierten Schlüssel
  const content = useIntlayer("hero-section");
  const Title = $derived($content.title);
</script>

<!-- Inhalt als einfachen Inhalt rendern -->
<h1>{$content.title}</h1>
<!-- Um den Inhalt mit dem Editor bearbeitbar zu rendern -->
<h1><Title /></h1>
<!-- Um den Inhalt als String darzustellen -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

</Step>
<Step number={7} title="Routing einrichten" isOptional={true}>

Die folgenden Schritte zeigen, wie man lokalisierungsbasiertes Routing in SvelteKit einrichtet. Dadurch können Ihre URLs das Locale-Präfix enthalten (z. B. `/en/about`, `/fr/about`) für bessere SEO und Benutzererfahrung.

```bash
.
└─── src
    ├── app.d.ts                  # Definiert den Locale-Typ
    ├── hooks.server.ts           # Verwalten des Locale-Routings
    ├── params.ts                 # Definiert den Locale-Parameter (SvelteKit 2: params/locale.ts)
    └── routes
        ├── [[locale=locale]]     # In einer Routengruppe einwickeln, um die Locale zu setzen
        │   ├── +layout.svelte    # Lokales Layout für die Route
        │   ├── +layout.ts
        │   ├── +page.svelte
        │   ├── +page.ts
        │   └── about
        │       ├── +page.svelte
        │       └── +page.ts
        └── +layout.svelte         # Root-Layout für Schriftarten und globale Styles
```

</Step>
<Step number={8} title="Serverseitige Lokalerkennung (Hooks) verwalten">

Der Server braucht die Locale, um während des SSR den richtigen Inhalt zu rendern. Das URL-Präfix entscheidet: `/fr/about` wird auf Französisch angezeigt, für Besucher wie für Crawler. Bei einer URL ohne Präfix liest der Intlayer-Proxy die gespeicherte Locale (Cookie) oder den `Accept-Language`-Header und leitet weiter, zum Beispiel von `/about` nach `/fr/about` für einen französischen Besucher.

Das Vite-Plugin `intlayer()` führt diesen Proxy auf dem Dev-Server aus. Auf dem Produktionsserver führst du ihn in `src/hooks.server.ts` mit `createIntlayerWebProxyHandler` aus:

```typescript fileName="src/hooks.server.ts"
import { building, dev } from "$app/env";
import * as builtConfiguration from "@intlayer/config/built";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from "intlayer";
import { createIntlayerWebProxyHandler } from "vite-intlayer/web-proxy-handler";

type ProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]["configuration"];

const runIntlayerProxy = createIntlayerWebProxyHandler({
  // Gebaute Konfiguration deines Projekts (ohne Secrets)
  configuration: builtConfiguration as unknown as ProxyConfiguration,
  isDevServer: dev,
  // Server-Endpoints bekommen kein Locale-Präfix
  ignore: (request) => request.url?.startsWith("/api/"),
});

export const handle: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // Eine vorgerenderte Seite wird einmal für alle Besucher gerendert: nur ihre URL bestimmt die Locale
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    // Locale-Weiterleitung, z. B. "/about" → "/fr/about"
    if (outcome.kind === "response") return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // Das URL-Präfix gewinnt: "/fr" wird auf Französisch angezeigt, auch für einen Crawler ohne Cookie
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // <html lang dir> aus src/app.html
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%lang%", getLocaleLang(locale))
        .replace("%dir%", getHTMLTextDir(locale)),
  });

  // Set-Cookie der vom Proxy ermittelten Locale
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};
```

Füge dann die Platzhalter `%lang%` und `%dir%` in `src/app.html` ein:

```html fileName="src/app.html"
<!doctype html>
<html lang="%lang%" dir="%dir%">
  <head>
    %sveltekit.head%
  </head>
  <body>
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

> Der Proxy folgt dem Abschnitt `routing` deiner Konfiguration (Präfix-Modus, Speicherung im Cookie oder Header). Siehe [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

> SvelteKit 2: importiere `Handle` aus `@sveltejs/kit` sowie `building` und `dev` aus `$app/environment`.

> Mit `adapter-node` werden vorgerenderte Seiten als statische Dateien ausgeliefert, bevor `handle` läuft: der Proxy gilt nur für die anderen URLs.

Wenn die Locale nicht konfiguriert ist, möchten wir einen 404-Fehler zurückgeben. Um dies zu erleichtern, können wir eine `match`-Funktion erstellen, um zu überprüfen, ob die Locale gültig ist:

<Tabs group="sveltekit-version">
<Tab label="SvelteKit 3" value="sveltekit-3">

```ts fileName="src/params.ts"
import { defineParams } from "@sveltejs/kit/params";
import { locales } from "intlayer";

export const params = defineParams({
  locale: (param) => locales.find((locale) => locale === param),
});
```

</Tab>
<Tab label="SvelteKit 2" value="sveltekit-2">

```ts fileName="src/params/locale.ts"
import { locales, type Locale } from "intlayer";

export const match = (param: string): param is Locale =>
  locales.includes(param as Locale);
```

</Tab>
</Tabs>

> **Hinweis:** Stellen Sie sicher, dass Ihre `src/app.d.ts` die Locale-Definition enthält:
>
> ```typescript
> declare global {
>   namespace App {
>     interface Locals {
>       locale: import("intlayer").Locale;
>     }
>   }
> }
> ```

Für die Datei `+layout.svelte` können wir alles entfernen, um nur statischen Inhalt zu behalten, der nicht mit i18n zusammenhängt:

```svelte fileName="src/routes/+layout.svelte"
<script lang="ts">
	 import './layout.css';

    let { children } = $props();
</script>

<div class="app">
	{@render children()}
</div>

<style>
	.app {
    /*  */
	}
</style>
```

Erstellen Sie dann eine neue Seite und ein Layout unter der Gruppe `[[locale=locale]]`:

```ts fileName="src/routes/[[locale=locale]]/+layout.ts"
import { defaultLocale } from "intlayer";
import type { LayoutLoad } from "./$types";

export const prerender = true;

export const load: LayoutLoad = ({ params }) => ({
  // "params.locale" ist eine deklarierte Locale, geprüft durch src/params.ts
  locale: params.locale ?? defaultLocale,
});
```

```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
<script lang="ts">
	import { untrack } from 'svelte';
	import { useIntlayer, setupIntlayer } from "svelte-intlayer";
	import Header from './Header.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Initialisiere Intlayer mit der Locale aus der Route
	const intlayer = setupIntlayer(untrack(() => data.locale));
	// Locale beim Wechsel zwischen Locales synchron halten
	$effect.pre(() => {
		intlayer.setLocale(data.locale);
	});
	// Verwende das Layout-Inhaltsverzeichnis
	const layoutContent = useIntlayer('layout');
</script>

<Header />

<main>
	{@render children()}
</main>

<footer>
	<p>
		{$layoutContent.footer.prefix.value}{' '}
		<a href="https://svelte.dev/docs/kit">{$layoutContent.footer.linkLabel.value}</a>{' '}
		{$layoutContent.footer.suffix.value}
	</p>
</footer>

<style>
  /*  */
</style>
```

```ts fileName="src/routes/[[locale=locale]]/+page.ts"
export const prerender = true;
```

```svelte fileName="src/routes/[[locale=locale]]/+page.svelte"
<script lang="ts">
	import { useIntlayer } from "svelte-intlayer";

	// Verwenden Sie das Inhaltswörterbuch für die Startseite
	const homeContent = useIntlayer('home');
</script>

<svelte:head>
	<title>{$homeContent.title.value}</title>
</svelte:head>

<section>
	<h1>
		{$homeContent.title}
	</h1>
</section>

<style>
  /*  */
</style>
```

</Step>
<Step number={9} title="Internationalisierte Links" isOptional={true}>

Für SEO wird empfohlen, Ihre Routen mit dem Locale zu versehen (z. B. `/en/about`, `/fr/about`). Diese Komponente fügt automatisch jedem Link das aktuelle Locale als Präfix hinzu.

```svelte fileName="src/lib/components/LocalizedLink.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Hilfsfunktion, um die URL mit dem aktuellen Locale zu versehen
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

SvelteKit 3 hat den Alias `$lib` entfernt. Um die Komponente zu importieren, deklariere einen Subpath-Import `#lib` in `package.json` (SvelteKit 2: `$lib/components/LocalizedLink.svelte`):

```json fileName="package.json"
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

```svelte fileName="src/routes/[[locale=locale]]/Header.svelte"
<script lang="ts">
  import LocalizedLink from "#lib/components/LocalizedLink.svelte";
</script>

<LocalizedLink href="/about">Über uns</LocalizedLink>
```

Externe Links, relative Pfade (`#faq`, `../`) und Dateien (`/logo.png`) bleiben unverändert.

<Tabs group="localized-link">
  <Tab label="Komponente" value="component">

Im Code lokalisieren Sie das Ziel auf dieselbe Weise. Mit dem folgenden Hook führt `localizedGoto("/about")` zu `/fr/about`:

```typescript fileName="src/lib/useLocalizedGoto.ts"
import { goto } from "$app/navigation";
import { localizeHref } from "intlayer";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedGoto = () => {
  const { locale } = useLocale();

  return (url: string, options?: Parameters<typeof goto>[1]) =>
    goto(localizeHref(url, get(locale)), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Um aus dem Code zu navigieren, umschließen Sie das `goto` von SvelteKit mit `localize`: `localizedGoto("/about")` führt zu `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { goto } from "$app/navigation";
import { localize } from "svelte-intlayer/navigation";

export const localizedGoto = localize(goto);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Die Option `navigation` lokalisiert `goto` (`$app/navigation`) beim Build, nur in Ihrem Code: Die Imports bleiben unverändert, und `goto("/about")` führt zu `/fr/about`.

```ts fileName="vite.config.ts"
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { svelteKitNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [intlayer({ navigation: svelteKitNavigation() }), sveltekit()],
});
```

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Sprachumschalter" isOptional={true}>

Um den Benutzern das Wechseln der Sprache zu ermöglichen, aktualisieren Sie die URL.

```svelte fileName="src/lib/components/LanguageSwitcher.svelte"
<script lang="ts">
  import { getLocalizedUrl, getLocaleName } from 'intlayer';
  import { useLocale } from "svelte-intlayer";
  import { page } from '$app/state';
  import { goto } from '$app/navigation';

  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (newLocale) => {
      const localizedPath = getLocalizedUrl(page.url.pathname, newLocale);
      // Behält Scroll-Position und Fokus (SvelteKit 2: noScroll: true, keepFocus: true)
      goto(localizedPath, { reset: false });
    },
  });
</script>

<ul class="locale-list">
  {#each availableLocales as localeEl}
    <li>
      <a
        href={getLocalizedUrl(page.url.pathname, localeEl)}
        onclick={(e) => {
          e.preventDefault();
          setLocale(localeEl); // Setzt die Locale im Store und löst onLocaleChange aus
        }}
        class:active={$locale === localeEl}
      >
        {getLocaleName(localeEl)}
      </a>
    </li>
  {/each}
</ul>

<style>
  /* */
</style>
```

</Step>
<Step number={11} title="Backend-Proxy hinzufügen" isOptional={true}>

Das Plugin `intlayer()` führt den Locale-Proxy auf dem Dev- und dem Preview-Server von Vite aus, `hooks.server.ts` in Produktion (Schritt 8). Um bestimmte Requests unberührt zu lassen, etwa deine API-Routen, übergib beiden eine `ignore`-Funktion:

> Seit Intlayer v9 ist `intlayerProxy()` direkt im `intlayer()`-Plugin gebündelt und standardmäßig durch die Option `routing.enableProxy` (`true` standardmäßig) aktiviert. Eine separate Registrierung wie unten gezeigt ist jetzt optional, sie wird für Rückwärtskompatibilität und Setups beibehalten, die die Plugin-Reihenfolge kontrollieren müssen. Setzen Sie `routing.enableProxy: false`, um sich abzumelden. Siehe die [v9 Release Notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v9.md).

- [v9 Release Notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v9.md)

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { sveltekit } from "@sveltejs/kit/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    sveltekit(),
  ],],
});
```

</Step>
<Step number={12} title="Einrichtung des visuellen Editors und von Intlayer Studio" isOptional={true}>

Um den intlayer Editor einzurichten, müssen Sie der [intlayer Editor Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) folgen.

- [intlayer Editor Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

Um Intlayer Studio einzurichten, müssen Sie der [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) folgen.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

Um den Intlayer-Editor-Selektor visualisieren zu können, müssen Sie die Komponentensyntax in Ihrem Intlayer-Inhalt verwenden.

```svelte fileName="Component.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("component");

  const Component = $derived($content.component);
</script>

<div>

  <!-- Inhalt als einfachen Inhalt rendern -->
  <h1>{$content.title}</h1>

  <!-- Inhalt als Komponente rendern (vom Editor erforderlich) -->
  <Component />
</div>
```

</Step>
<Step number={13} title="Inhalt Ihrer Komponenten extrahieren" isOptional={true}>

Wenn Sie eine bestehende Codebasis haben, kann die Transformation von Tausenden von Dateien zeitaufwendig sein.

Um diesen Prozess zu erleichtern, bietet Intlayer einen [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) / [Extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) an, um Ihre Komponenten zu transformieren und den Inhalt zu extrahieren.

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Um es einzurichten, können Sie einen `compiler`-Abschnitt in Ihrer `intlayer.config.ts`-Datei hinzufügen:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Rest Ihrer Konfiguration
  compiler: {
    /**
     * Gibt an, ob der Compiler aktiviert sein soll.
     */
    enabled: true,

    /**
     * Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen. Auf diese Weise kann der Compiler nur einmal ausgeführt werden, um die App zu transformieren, und dann entfernt werden.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extraktionsbefehl'>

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

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

Aktualisieren Sie Ihre `vite.config.ts`, um das `intlayerCompiler`-Plugin aufzunehmen:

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

Bauen Sie Ihre Anwendung, um Ihre Komponenten zu transformieren und den Inhalt zu extrahieren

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
bun run build # Or bun run dev
```

 </Tab>
</Tabs>
</Step>

</Steps>

### Git-Konfiguration

Es wird empfohlen, die von Intlayer generierten Dateien zu ignorieren.

```plaintext fileName=".gitignore"
# Ignoriere die von Intlayer generierten Dateien
.intlayer
```

### Weiterführende Informationen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Welche verschiedenen Lösungen gibt es, um eine SvelteKit-App zu internationalisieren?">

- **`svelte-i18n`** und **`typesafe-i18n`**: store-basierte Message-Kataloge, von Hand in die load-Funktionen eingebunden.
- **`Paraglide`**: kompilierte Nachrichten mit einer starken Typisierung, ausschließlich auf die Message-Ebene fokussiert.
- **`Intlayer`**: Inhalte werden neben jeder Komponente deklariert und zur Build-Zeit kompiliert, mit Locale-bewusstem Routing, serverseitiger Locale-Erkennung, KI-Übersetzung, visuellem Editor und Intlayer Studio.

Bei SvelteKit zeigt sich der Unterschied in den serverseitigen Teilen: Locale-Erkennung in Hooks, lokalisierte Links und die Editor-Integration kommen mit der Bibliothek, statt pro Projekt zusammengesetzt zu werden. Siehe [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md) und den [Svelte-i18n-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md).

- [warum Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/interest_of_intlayer.md)
- [Svelte-i18n-Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)

</Question>
<Question title="Wie viel trägt i18n zu meiner SvelteKit-Bundle-Größe bei?">

Viel weniger als bei einem Namespace-basierten Setup, denn eine Seite lädt niemals einen Katalog herunter, den sie nicht rendert. Serverseitig gerendertes Markup löst seinen Inhalt auf dem Server auf, und der Build-Zeit-Compiler ersetzt `useIntlayer`-Aufrufe durch genau die Wörterbucheinträge, die eine Komponente verwendet, sodass ungenutzte Schlüssel und ungenutzte Sprachen entfernt werden, und [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) teilen den Rest pro Locale auf. Gemessen an den üblichen Alternativen reduziert Intlayer die Bundle- und Seitengröße um bis zu 50 %. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und den [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md).

- [dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)

</Question>
<Question title="Kann ich von `svelte-i18n` oder `typesafe-i18n` migrieren, ohne meine Komponenten neu zu schreiben?">

Weitgehend. Folgen Sie dem [Svelte-I18n-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md), um die Inhalte zu übernehmen. Sie können auch schrittweise migrieren: Das [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) behält Ihre vorhandenen JSON-Kataloge als Single Source of Truth und generiert daraus Intlayer-Wörterbücher, sodass beide Ebenen synchron bleiben, während Sie Komponenten nach und nach umziehen.

- [Svelte-I18n-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)
- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Das [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) behält Ihre `/messages/{locale}/{namespace}.json`-Dateien als Single Source of Truth und generiert daraus Intlayer-Wörterbücher, in beide Richtungen. Ein [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) macht dasselbe für gettext-Kataloge, und [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) lassen Sie Inhalte nach Sprache aufteilen, statt Locales in einer Datei zu gruppieren.

- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. Führen Sie `npx intlayer extract` aus; Intlayer liest Ihre Komponenten, zieht die für den Nutzer sichtbaren Strings heraus und schreibt neben jede eine `.content`-Datei, sodass Sie ein Diff prüfen, statt Strings einzeln in einen Katalog zu kopieren. Schritt 13 dieses Leitfadens führt Sie hindurch.

Für eine vollständig automatisierte Pipeline macht der [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit: Er scannt Ihren JSX-, TSX-, Vue- und Svelte-Quellcode bei jeder Änderung, generiert die Wörterbücher und hält sie über Hot Module Replacement synchron, sodass es überhaupt keine von Hand zu pflegenden Schlüssel gibt.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

Zwei Einschränkungen sollten Sie kennen, bevor Sie den Compiler aktivieren. Er arbeitet mit statischer Analyse, sodass Strings, die nur zur Laufzeit existieren, etwa API-Fehlercodes oder CMS-Felder, unerreichbar bleiben. Und er muss für den Nutzer sichtbaren Text von Anwendungslogik wie `className="active"` oder einem Statuscode unterscheiden, was in einer großen Codebasis einige Annotationen erfordert. Der [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md) vermeidet beides, indem er Sie einbezieht.

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Funktioniert Intlayer mit serverseitigem Rendering und Prerendering von SvelteKit?">

Ja. Schritt 8 behandelt die serverseitige Locale-Erkennung in `hooks.server.ts`, sodass die erste HTML-Antwort bereits die richtige Sprache trägt, was Suchmaschinen und Social-Crawler lesen. Vorgerenderte Routen lösen ihren Inhalt zur Build-Zeit auf.

</Question>
<Question title="Wie richte ich lokalisierte Routen und internationalisierte Links ein?">

Die Schritte 7 und 9 behandeln das. Ein Locale-Segment auf dem Routenbaum plus `localizeHref` für Links hält die Navigation innerhalb der aktiven Sprache, und `routing.mode` entscheidet, ob die Standard-Locale überhaupt ein Präfix erhält. Siehe die [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Question>
<Question title="Wie baue ich einen Sprachumschalter in Svelte?">

Schritt 10 zeigt die Komponente. `useLocale` stellt die aktive Locale, die deklarierten Locales und einen Setter bereit, der die Wahl in einem Cookie persistiert, während `getLocalizedUrl` den aktuellen Pfad umschreibt, sodass der Leser nach dem Wechsel auf derselben Seite bleibt.

</Question>
<Question title="Wie übersetze ich eine SvelteKit-App automatisch mit KI?">

Führen Sie `npx intlayer fill` aus, das fehlende Übersetzungen mit dem LLM Ihrer Wahl unter Verwendung Ihres eigenen Anbieters und API-Schlüssels füllt, und `--git-diff` beschränkt den Lauf auf die im Branch geänderten Inhalte. Siehe den [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md) und die [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md).

- [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)
- [CI/CD-Integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/CI_CD.md)

</Question>
<Question title="Unterstützt Intlayer Pluralformen, Genus und Rich Text?">

Ja: [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md), [genusbasierte Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md), Bedingungen, [Einfügungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md) und [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md) für Zahlen, Daten und Währungen.

- [Pluralformen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)
- [genusbasierte Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)
- [Einfügungen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [Formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/formatters.md)

</Question>
<Question title="Wie können Übersetzer die Inhalte bearbeiten, ohne den Code anzufassen?">

Über den [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md), der auf Ihrer eigenen Infrastruktur läuft und es jedem ermöglicht, Text direkt in der laufenden App zu bearbeiten, oder [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), das Inhalte auslagert, sodass sie sich ohne Deployment ändern können.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Question>
<Question title="Ist Intlayer kostenlos und Open Source?">

Ja, unter der Apache-2.0-Lizenz, kommerzielle Nutzung eingeschlossen. Das gehostete Studio ist ein optionaler kostenpflichtiger Dienst, der auch [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) werden kann.

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
