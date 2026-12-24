---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "Wie Intlayer funktioniert: Architektur"
description: Erfahren Sie, wie Intlayer intern funktioniert. Verstehen Sie die Architektur und die Komponenten, die Intlayer leistungsstark machen.
keywords:
  - Intlayer
  - Wie es funktioniert
  - Architektur
  - Komponenten
  - Interne Abläufe
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Nachrichtendateien werden mit Inhaltsregeln gelesen, die Sync-Plugins sind veraltet"
  - version: 9.11.0
    date: 2026-12-12
    changes: "`await getIntlayer` statt des veralteten `getIntlayerAsync` verwenden"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Compat-Adapter hinzugefügt, Pakete nach Kategorie gruppiert, Abhängigkeitsgraph aktualisiert, @intlayer/editor-react in @intlayer/design-system zusammengeführt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialer Verlauf"
author: aymericzip
---

# Wie Intlayer funktioniert

## Inhaltsverzeichnis

<TOC/>

## Übersicht

Intlayer verwaltet Inhalte pro Komponente: Sie können sie überall in Ihrer Codebase deklarieren, zum Beispiel neben der Komponente, die sie verwendet.

```bash
.
└── Komponenten
    └── MeineKomponente
        ├── index.content.cjs
        └── index.mjs
```

Intlayer findet alle Ihre `Inhaltsdeklarationsdateien`, egal in welchem Format, und generiert daraus `Wörterbücher`. Das geschieht in zwei Schritten:

- Build-Schritt
- Interpretationsschritt

![Build-Ablauf von Intlayer: Inhaltsdateien werden in den Ordner .intlayer kompiliert, den Ihre App mit useIntlayer liest](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### Build-Schritt der Wörterbücher

Der Build lässt sich auf drei Arten ausführen:

- mit der CLI über `npx intlayer build`
- mit der [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- mit einem App-Plugin wie [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/vite-intlayer/exports.md) oder dem Gegenstück für [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/next-intlayer/exports.md). Es baut Ihre Wörterbücher beim Start (dev) oder beim Build (prod) Ihrer Anwendung.

1. Deklaration von Inhaltsdateien
   - Zu den Formaten gehören TypeScript, JavaScript (ESM oder CommonJS), JSON, YAML und Markdown.
   - Die Dateien können überall im Projekt liegen. Standardmäßig heißen sie `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) in der [Konfigurationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md) ändern, welche Dateien gelesen werden.

2. Generierung von `Wörterbüchern`
   - Wörterbücher werden aus Inhaltsdateien generiert, standardmäßig in `.intlayer/dictionary`.
   - Sie werden in mehreren Formaten ausgegeben, um alle Anforderungen abzudecken und die Performance zu optimieren.

3. Generierung von Wörterbuchtypen

Aus Ihren Wörterbüchern generiert Intlayer Typen, damit Ihre Anwendung sie nutzen kann.

- Die Typen entstehen aus Ihren `Inhaltsdeklarationsdateien` und werden standardmäßig in `.intlayer/types` geschrieben.
- Mit [Module Augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), einem TypeScript-Feature, erweitert Intlayer seine eigenen Typen, sodass Ihr Editor verfügbare und erforderliche Argumente vorschlägt. Wörterbuchtypen und Typen der Sprachkonfiguration landen in `types/intlayer.d.ts`, die andere Pakete nutzen. Ihre `tsconfig.json` muss das Verzeichnis `.intlayer/types` einbeziehen.

### Interpretationsschritt der Wörterbücher

In Ihrer Anwendung lesen Sie Ihre Inhalte mit dem Hook `useIntlayer`.

```tsx
const MeineKomponente = () => {
  const content = useIntlayer("meine-komponente");
  return <div>{content.title}</div>;
};
```

Der Hook erkennt die Locale und gibt die passenden Inhalte zurück. Er interpretiert außerdem Markdown, verwaltet Pluralformen und mehr.

> Alle Funktionen von Intlayer finden Sie in der [Wörterbuchdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

- [Wörterbuchdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md)

## Entfernte Inhalte

Sie können Inhalte lokal deklarieren und dann nach Studio exportieren, damit Ihr nicht-technisches Team sie bearbeiten kann.

Sie pushen und pullen Inhalte zwischen Studio und Ihrer Anwendung, ähnlich wie mit Git beim Code.

Bei nach Studio ausgelagerten Wörterbüchern ruft Intlayer die entfernten Wörterbücher ab und führt sie mit Ihren lokalen zusammen. Ist Ihr Projekt dafür konfiguriert, geschieht das beim Start (dev) oder beim Build (prod) der Anwendung.

## Visueller Editor

Mit dem [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) aus dem separaten Paket `intlayer-editor` bearbeiten Sie Inhalte visuell.

- [visuelle Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

![visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- Der Server ist eine Fastify-Anwendung. Er beantwortet die Anfragen des Clients und macht die Inhalte Ihrer Anwendung (`dictionaries`, Konfiguration) auf der Client-Seite zugänglich.
- Der Client ist eine Preact-Anwendung, mit der Sie über eine visuelle Oberfläche mit Ihren Inhalten interagieren.

Ist der Editor aktiviert, umschließt `useIntlayer` jeden String mit einem `IntlayerNode`. Dieser kommuniziert über `window.postMessage` mit dem visuellen Editor, der Ihre Anwendung in einem iframe anzeigt. Der Editor hört auf diese Nachrichten und simuliert eine echte Interaktion mit Ihren Inhalten, sodass Sie Text im Kontext Ihrer Anwendung bearbeiten.

## Optimierung des App-Builds

Zwei Plugins verkleinern Ihr Bundle: `@intlayer/babel` und `@intlayer/swc`.

Sie analysieren den Abstract Syntax Tree (AST) Ihrer Anwendung und ersetzen Aufrufe von Intlayer-Funktionen durch optimierten Code. Produktions-Bundles importieren dann nur die verwendeten Wörterbücher, mit besserem Chunking.

Im Entwicklungsmodus importiert Intlayer die Wörterbücher zentral und statisch, was die Entwicklung einfach hält.

Setzen Sie `importMode = "dynamic"` im Abschnitt `dictionary` Ihrer [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md), um Wörterbücher per dynamischem Import zu laden. Die Option ist standardmäßig deaktiviert, um asynchrone Verarbeitung beim Rendern zu vermeiden.

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

> `@intlayer/babel` ist standardmäßig in `vite-intlayer` verfügbar.

> `@intlayer/swc` wird mit `next-intlayer` nicht standardmäßig installiert, da SWC-Plugins in Next.js noch experimentell sind.

Wie Sie den Build konfigurieren, steht in der [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

## Pakete

Intlayer besteht aus mehreren Paketen, jedes mit seiner Rolle im Übersetzungsprozess. Hier eine grafische Darstellung dieser Pakete:

<Tabs group="framework">
  <Tab label="React" value="react">

![Pakete von Intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![Pakete von Intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![Pakete von Intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![Pakete von Intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![Pakete von Intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![Pakete von Intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![Pakete von Intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![Pakete von Intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![Pakete von Intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Dev-Tools" value="dev-tools">

![Pakete von Intlayer: Dev-Tools](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Das `intlayer`-Paket wird in Anwendungen verwendet, um Inhalte in Inhaltsdateien zu deklarieren.

### Frontend-Frameworks

<Tabs group="framework">
  <Tab label="React" value="react">

Das `react-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in React-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Das `next-intlayer`-Paket wird als Schicht über `react-intlayer` verwendet, um Intlayer-Wörterbücher in Next.js-Anwendungen nutzbar zu machen. Es integriert wesentliche Funktionen, um Intlayer in einer Next.js-Umgebung zum Laufen zu bringen, wie Übersetzungsmiddleware, Routing oder die Konfiguration der Datei `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Das `vue-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in Vue-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Das `nuxt-intlayer`-Paket ist ein Nuxt-Modul, um Intlayer-Wörterbücher in Nuxt-Anwendungen nutzbar zu machen. Es integriert wesentliche Funktionen, damit Intlayer in einer Nuxt-Umgebung funktioniert, wie z. B. Übersetzungs-Middleware, Routing oder die Konfiguration der `nuxt.config.js`-Datei.

  </Tab>
  <Tab label="Svelte" value="svelte">

Das `svelte-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in Svelte-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Solid" value="solid">

Das `solid-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in Solid.js-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Preact" value="preact">

Das `preact-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in Preact-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Angular" value="angular">

Das `angular-intlayer`-Paket wird verwendet, um Intlayer-Wörterbücher zu interpretieren und in Angular-Anwendungen nutzbar zu machen.

  </Tab>
  <Tab label="Astro" value="astro">

Das `astro-intlayer`-Paket stellt die notwendigen Werkzeuge bereit, um Intlayer in Astro-Anwendungen zu integrieren. Es konfiguriert sprachenbasiertes Routing und die Verwaltung von Wörterbüchern.

  </Tab>
  <Tab label="Remix" value="remix">

Das `remix-intlayer`-Paket stellt die notwendigen Werkzeuge bereit, um Intlayer in Remix-Anwendungen zu integrieren. Es konfiguriert sprachenbasiertes Routing, serverseitigen Kontext und die Verwaltung von Wörterbüchern.

  </Tab>
  <Tab label="React Native" value="react-native">

Das `react-native-intlayer`-Paket bietet Tools, die Plugins für Intlayer integrieren, um mit dem Metro-Bundler zu arbeiten.

  </Tab>
  <Tab label="Lit" value="lit">

Das `lit-intlayer`-Paket bietet Tools und Komponenten zur Interpretation und Verwendung von Intlayer-Wörterbüchern in Lit-Anwendungen.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Das `vanilla-intlayer`-Paket bietet Tools zur Integration von Intlayer in Vanilla-JavaScript-, HTML- oder PHP-Anwendungen.

  </Tab>
</Tabs>

### Backend-Frameworks

<Tabs group="backend">
  <Tab label="Express" value="express">

Das `express-intlayer`-Paket wird verwendet, um Intlayer auf einem Express.js-Backend zu nutzen.

  </Tab>
  <Tab label="Fastify" value="fastify">

Das `fastify-intlayer`-Paket stellt ein Plugin für Fastify-Anwendungen bereit, um Internationalisierung zu unterstützen. Es erkennt die Locale des Benutzers und erweitert das Request-Objekt.

  </Tab>
  <Tab label="Hono" value="hono">

Das Paket `hono-intlayer` bietet eine Middleware für Hono-Anwendungen zur Handhabung der Internationalisierung. Sie erkennt die Sprache des Benutzers und füllt das Kontextobjekt.

  </Tab>
  <Tab label="Elysia" value="elysia">

Das `elysia-intlayer`-Paket stellt ein Plugin für Elysia-Anwendungen bereit, um Internationalisierung zu unterstützen. Es erkennt die Locale des Benutzers und injiziert ein `intlayer`-Objekt in den Route-Kontext.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Das Paket `adonis-intlayer` bietet eine Middleware für AdonisJS-Anwendungen zur Handhabung der Internationalisierung. Es erkennt die Locale des Benutzers und stellt Übersetzungsfunktionen bereit.

  </Tab>
</Tabs>

### Compat-Adapter

Compat-Adapter behalten die API einer bestehenden i18n-Bibliothek bei und liefern sie aus den Intlayer-Wörterbüchern, sodass Sie migrieren können, ohne Ihre Komponenten neu zu schreiben.

- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Das `@intlayer/i18next`-Paket stellt die API von `i18next` bereit (`init`, `t`, `changeLanguage`). Siehe den [i18next-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18next.md).
- Das `@intlayer/react-i18next`-Paket stellt die API von `react-i18next` bereit (`useTranslation`, `Trans`, `I18nextProvider`). Siehe den [react-i18next-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md).
- Das `@intlayer/next-i18next`-Paket stellt die API von `next-i18next` bereit (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Siehe den [next-i18next-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Das `@intlayer/next-intl`-Paket stellt die API von `next-intl` bereit (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Siehe den [next-intl-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md).
- Das `@intlayer/use-intl`-Paket stellt die API von `use-intl` bereit (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` baut darauf auf.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Das `@intlayer/react-intl`-Paket stellt die API von `react-intl` bereit (`useIntl`, `FormattedMessage`, `IntlProvider`). Siehe den [react-intl-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Das `@intlayer/vue-i18n`-Paket stellt die API von `vue-i18n` bereit (`createI18n`, `useI18n`). Siehe den [vue-i18n-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Das `@intlayer/nuxtjs-i18n`-Paket stellt die API von `@nuxtjs/i18n` bereit (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Siehe den [@nuxtjs/i18n-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Das `@intlayer/svelte-i18n`-Paket stellt die API von `svelte-i18n` bereit (`_`, `locale`, `format`). Siehe den [svelte-i18n-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Das `@intlayer/lingui`-Paket stellt die API von `Lingui` bereit (`useLingui`, `Trans`, `I18nProvider`). Siehe den [Lingui-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Das `@intlayer/ngx-translate`-Paket stellt die API von `ngx-translate` bereit (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Siehe den [ngx-translate-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Interne Pakete

Diese Pakete treiben die anderen Intlayer-Pakete an. Sie müssen sie in der Regel nicht selbst installieren.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Das `@intlayer/core` Paket ist das Hauptpaket von Intlayer. Es enthält Funktionen zur Übersetzung und Wörterbuchverwaltung. `@intlayer/core` ist plattformübergreifend und wird von anderen Paketen verwendet, um Wörterbücher zu interpretieren.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Das `@intlayer/engine` Paket wird verwendet, um Inhaltsdateien zu überwachen und das geänderte Wörterbuch bei jeder Änderung neu zu generieren.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

Das `@intlayer/entry` Paket gibt den Einstiegspfad der Intlayer-Wörterbücher zurück: die zusammengeführten Wörterbücher aus dem Stammverzeichnis sowie die nicht zusammengeführten, Remote-, dynamischen und Fetch-Wörterbücher aus den Unterpfaden `/unmerged`, `/remote`, `/dynamic` und `/fetch`. Da eine Suche im Dateisystem vom Browser aus nicht möglich ist, kann der Einstiegspfad der Wörterbücher mit Bundlern wie Webpack oder Rollup nicht ermittelt werden. Das Paket und seine Unterpfade sind so konzipiert, dass sie als Aliase verwendet werden können, um eine Optimierung des Bundlings über verschiedene Bundler wie Vite, Webpack und Turbopack zu ermöglichen.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Das `@intlayer/config` Paket wird verwendet, um Intlayer-Einstellungen zu konfigurieren, wie z. B. verfügbare Sprachen, Next.js Middleware-Parameter oder die integrierten Editor-Einstellungen.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Das `@intlayer/types`-Paket enthält die TypeScript-Typen, die von den Intlayer-Paketen gemeinsam genutzt werden.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Das `@intlayer/api` Paket ist ein API-SDK, um mit dem Backend zu interagieren.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Das `@intlayer/backend-contract`-Paket beschreibt die Routen und Schemas der Intlayer-Backend-API. Es wird vom Backend, von `@intlayer/api` und von der OpenAPI-Dokumentation gemeinsam genutzt.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Das `@intlayer/editor` Paket stellt die Dienstprogramme im Zusammenhang mit dem Wörterbuch-Editor bereit. Es enthält insbesondere die API, um eine Anwendung mit dem Intlayer-Editor zu verbinden, sowie Dienstprogramme zur Manipulation von Wörterbüchern. Dieses Paket ist plattformübergreifend.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Das `@intlayer/design-system`-Paket teilt die UI-Komponenten zwischen Studio und dem visuellen Editor. Es stellt außerdem über `@intlayer/design-system/editor` die React-Zustände, -Kontexte und -Hooks bereit, die eine Anwendung mit dem visuellen Editor verbinden.

  </Tab>
</Tabs>

### Devtools

Tools für Ihr Terminal, Ihren Code-Editor, Ihren Linter und Ihre KI-Agenten.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

Das `@intlayer/cli` Paket kann verwendet werden, um Wörterbücher mit dem Befehl `npx intlayer dictionaries build` zu generieren. Wenn `intlayer` bereits installiert ist, wird die CLI automatisch installiert und dieses Paket ist nicht erforderlich.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Das `@intlayer/mcp` Paket stellt einen MCP (Model Context Protocol) Server bereit, der KI-gestützte IDE-Unterstützung speziell für das Intlayer-Ökosystem liefert. Es lädt automatisch die Dokumentation und integriert sich in die Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Das `@intlayer/lsp`-Paket bietet einen auf Intlayer zugeschnittenen Language Server Protocol (LSP)-Server. Es bringt IDE-Funktionen wie Gehe zu Definition, Referenzen finden, Hover-Vorschauen, Autovervollständigung von Wörterbuchschlüsseln und Diagnosewarnungen.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Das `eslint-plugin-intlayer`-Paket bietet ESLint- und oxlint-Regeln, um unübersetzte Zeichenketten zu erkennen, Wörterbuchdefinitionen zu validieren und i18n-Best-Practices durchzusetzen.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Das `prettier-plugin-intlayer`-Paket formatiert Ihre Content-Deklarationsdateien: Es sortiert die Locales von `t()`, die Kategorien von `plural()` und die Bedingungen von `enu()`. Siehe das [Prettier-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/prettier.md).

  </Tab>
</Tabs>

### Erweiterungspakete

Optionale Pakete, die Intlayer um Funktionen erweitern oder Ihr Bundle optimieren.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Das optionale Paket `intlayer-editor` aktiviert den visuellen Editor, zum Beispiel mit `react-intlayer`. Es besteht aus zwei Teilen: Server und Client.

Der Client ist die Oberfläche des Editors, mit der sich Ihre Anwendung verbindet.

Der Server basiert auf Fastify, empfängt die Anfragen des Editors und verwaltet oder ändert Inhaltsdateien.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Das `@intlayer/ai`-Paket bietet SDK-Funktionen für Intlayer-Anwendungen, die automatisierte Übersetzungen und KI-gestützte Inhaltserstellung ermöglichen.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Das `@intlayer/analytics`-Paket bietet Tools zum Sammeln von Metriken zu Inhaltsimpressionen, Seiten-/Locale- und Knotenebenen-Analysen und unterstützt A/B-Tests von Inhalten.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Das `@intlayer/babel` Paket stellt Werkzeuge bereit, die das Bundling von Wörterbüchern für Vite- und Webpack-basierte Anwendungen optimieren.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Das `@intlayer/swc` Paket stellt Werkzeuge bereit, die das Bundling von Wörterbüchern für Next.js-Anwendungen optimieren.

  </Tab>
</Tabs>

### Framework-Kompatibilitätspakete

Diese Pakete integrieren Intlayer in Ihren Bundler.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Beinhaltet das Vite-Plugin zur Integration von Intlayer mit dem [Vite-Bundler](https://vite.dev/guide/why.html#why-bundle-for-production) sowie Middleware zur Erkennung der bevorzugten Sprache des Benutzers, Verwaltung von Cookies und Handhabung von URL-Weiterleitungen.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Das `@intlayer/webpack` Paket wird verwendet, um eine Webpack-Konfiguration bereitzustellen, die eine auf Webpack basierende Anwendung mit Intlayer kompatibel macht. Das Paket stellt außerdem ein Plugin bereit, das zu einer bestehenden Webpack-Anwendung hinzugefügt werden kann.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Beinhaltet die `react-scripts-intlayer` Befehle und Plugins zur Integration von Intlayer in Anwendungen, die auf Create React App basieren. Diese Plugins basieren auf [craco](https://craco.js.org/) und enthalten zusätzliche Konfigurationen für den [Webpack](https://webpack.js.org/) Bundler.

  </Tab>
</Tabs>

### Plugins

Plugins werden im Feld `plugins` Ihrer Konfigurationsdatei hinzugefügt.

Plugins greifen in den Build der Wörterbücher ein. Um JSON- oder PO-Nachrichtendateien (next-intl, i18next, vue-i18n, react-intl, Lingui) zu lesen, brauchen Sie kein Plugin mehr: Deklarieren Sie sie mit [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md). Die Pakete `@intlayer/sync-json-plugin` und `@intlayer/sync-po-plugin` sind in v10 veraltet.

## Chat mit unserer intelligenten Dokumentation

- [Stellen Sie Ihre Fragen an unsere intelligente Dokumentation](https://intlayer.org/de/doc/chat)

## Häufig gestellte Fragen

<FAQ>

<Question title="Wann werden Wörterbücher erstellt, zur Build-Zeit oder zur Laufzeit?">

Zur Build-Zeit. Das Bundler-Plugin oder `npx intlayer build` scannt Ihre `.content.ts`-Dateien, löst sie in Wörterbücher im Ordner `.intlayer` auf und generiert die passenden TypeScript-Typen. Zur Laufzeit lesen Ihre Komponenten nur das Ergebnis, sodass auf dem Anfragepfad kein Parsen oder Laden von Dateien stattfindet.

</Question>
<Question title="Wie viel trägt i18n zu meiner Bundle-Größe bei?">

Viel weniger als bei einem Namespace-basierten Setup, denn eine Seite lädt niemals einen Katalog herunter, den sie nicht rendert. Serverseitig gerendertes Markup löst seinen Inhalt auf dem Server auf, und der Build-Zeit-Compiler ersetzt `useIntlayer`-Aufrufe durch genau die Wörterbucheinträge, die eine Komponente verwendet, sodass ungenutzte Schlüssel und ungenutzte Sprachen entfernt werden. [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) teilen den Rest pro Locale auf. Gemessen an den üblichen Alternativen reduziert Intlayer die Bundle- und Seitengröße um bis zu 50 %. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und den [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md).

- [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `i18next`, `next-intl` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja, und es gibt zwei Wege. Sie können die Inhalte schrittweise migrieren mit dem [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md) oder dem [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md). Oder Sie behalten Ihre aktuelle API vollständig bei: Die [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) stellen genau dieselbe API wie `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` und `Lingui` bereit, aber aus Intlayer-Wörterbüchern bedient, sodass sich Importe ändern und der Komponentencode nicht.

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Deklarieren Sie sie mit [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), dann bleiben Ihre `/messages/{locale}/{namespace}.json`-Dateien die Single Source of Truth. Das [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) und das [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) für gettext-Kataloge funktionieren weiterhin, sind aber seit v10 deprecated. Mit [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) teilen Sie Inhalte nach Sprache auf, statt Locales in einer Datei zu gruppieren.

- [Content-Regeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. Führen Sie `npx intlayer extract` aus; Intlayer liest Ihre Quelldateien, zieht die für den Nutzer sichtbaren Strings heraus und schreibt neben jede eine `.content`-Datei, sodass Sie ein Diff prüfen, statt Strings einzeln in einen Katalog zu kopieren. Siehe den [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Für eine vollständig automatisierte Pipeline macht der [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit auf JSX-, TSX-, Vue- und Svelte-Quellcode und generiert die Wörterbücher bei jeder Änderung, sodass es keine von Hand zu pflegenden Schlüssel gibt. Er arbeitet mit statischer Analyse, sodass Strings, die nur zur Laufzeit existieren, unerreichbar bleiben, und er braucht einige Annotationen, um für den Nutzer sichtbaren Text von Anwendungslogik zu unterscheiden.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Was ist der Ordner .intlayer und sollte ich ihn committen?">

Es ist die generierte Ausgabe: die kompilierten Wörterbücher und die generierten Typen. Sie wird aus Ihren Inhaltsdateien abgeleitet, sollte also in `.gitignore` stehen und von Ihrem Build-Schritt neu erzeugt werden, genau wie ein `dist`-Ordner.

</Question>
<Question title="Wie wird die aktive Locale bestimmt?">

Zuerst zählt das URL-Präfix, wenn `routing.mode` eines verwendet. Dann die in den Quellen von `routing.storage` gespeicherte Locale (standardmäßig ein Cookie), dann der `Accept-Language`-Header, dann Ihre Standard-Locale. Eine Locale, die der Nutzer ausdrücklich wählt, wird persistiert, sodass sie den nächsten Besuch übersteht. Siehe die [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Question>
<Question title="Was ist der Unterschied zwischen lokalen und entfernten Wörterbüchern?">

Ein lokales Wörterbuch wird in Ihrer Codebasis deklariert und mit Ihrer Anwendung kompiliert. Ein entferntes Wörterbuch wird in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) verwaltet und zur Laufzeit aufgelöst, sodass es sich ohne Deployment ändern kann. Beide werden über dieselben Hooks gelesen, und entfernter Inhalt fällt auf die lokale Deklaration zurück, wenn er nicht verfügbar ist.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Question>
<Question title="Funktioniert Intlayer ohne TypeScript?">

Ja. Inhaltsdateien können in TypeScript, JavaScript, ESM, CommonJS oder JSON geschrieben werden. TypeScript schaltet die generierten Typen und die Autovervollständigung frei, ist also das empfohlene Setup, aber nicht erforderlich.

</Question>
<Question title="Wie teilen sich Server-Rendering und Client-Rendering denselben Inhalt?">

Der Server löst den Inhalt serverseitig gerenderter Komponenten direkt auf, sodass für dieses Markup kein Wörterbuch an den Client gesendet wird. Client-Komponenten lesen dieselben Wörterbücher über den Provider, der die auf dem Server aufgelöste Locale erhält, sodass das erste Client-Rendering zum Server-HTML passt und keine andere Sprache aufblitzt.

</Question>
<Question title="Wie vermeidet Intlayer eine Hydration-Diskrepanz bei der Locale?">

Die Locale wird einmal auf dem Server aufgelöst und an den Provider übergeben, statt im Browser erneut erkannt zu werden. Weil der Client mit derselben Locale startet, die der Server gerendert hat, passt das Markup, was bei clientseitiger Locale-Erkennung üblicherweise bricht.

</Question>
<Question title="Kann ich Intlayer ohne globalen Provider verwenden?">

Ja. `getIntlayer` und `getDictionary` sind einfache Funktionen, die keinen Provider benötigen, und `useIntlayer` funktioniert auch außerhalb eines Providers. Wird keine Locale übergeben, lösen sie auf dem Server die Locale der aktuellen Anfrage auf (über die Intlayer-Middleware für Express, Fastify, Hono, AdonisJS, Elysia, Remix und Astro oder `IntlayerProvider` in React Server Components), dann die von deinem Sprachumschalter im Browser gespeicherte Locale, dann die `defaultLocale`. Mit `await` kann `getIntlayer` außerdem auf die Locale der Anfrage warten, wenn diese nur asynchron lesbar ist, etwa über `headers()` und `cookies()` in Next.js. Jede Anfrage löst ihre eigenen Cookies und Header auf, gleichzeitige Nutzer teilen sich also nie eine Locale. Siehe [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md)

Der Unterschied betrifft Reaktivität und Rendering-Kosten, nicht den Inhalt:

- **Mit einem Provider** liegt die Locale im Zustand des Frameworks. Jedes `useIntlayer` abonniert sie, ein Locale-Wechsel rendert die Komponenten also direkt neu, ohne Neuladen. Auf einer serverseitig gerenderten Seite übergibt der Provider dem Client die vom Server gerenderte Locale, das Markup stimmt also immer überein. Die Kosten sind der Provider-Code im Bundle und das erneute Rendern seiner Konsumenten bei jedem Wechsel.
- **Ohne Provider** ist ein Lesezugriff ein memoisierter Funktionsaufruf: kein Kontextzugriff, kein Abonnement, und für dieselbe `key + locale` wird dasselbe Objekt zurückgegeben. Bei einem Locale-Wechsel wird nichts neu gerendert: Die neue Locale erscheint beim nächsten Aufruf, typischerweise nach einer Navigation oder einem Neuladen. Die gespeicherte Locale wird einmal gelesen und bis zum nächsten Wechsel zwischengespeichert, was einem Bundle, das Intlayer bereits enthält, etwa 100 Byte (gzip) hinzufügt. Der Kompromiss betrifft serverseitig gerenderte Seiten außerhalb jeder Anfrage-Integration: Der Server rendert die `defaultLocale`, während der Browser die gespeicherte liest, was zu einem Hydration-Mismatch führen kann.

Behalte den Provider für interaktive Apps, die die Locale direkt wechseln oder auf dem Server rendern. Verzichte darauf bei Backends, Skripten, statischen Seiten, deren Locale aus der URL kommt (übergib sie explizit), oder Code, der Inhalte nur einmal liest.

</Question>
<Question title="Muss ich neu bauen, wenn ich eine Übersetzung hinzufüge?">

In der Entwicklung nein: Das Plugin überwacht Ihre Inhaltsdateien und baut die betroffenen Wörterbücher beim Speichern neu. In der Produktion sind die Wörterbücher Teil des Builds, es sei denn, der Inhalt ist entfernt, in welchem Fall [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) und der [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md) die Änderung ohne Deployment anwenden.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md)

</Question>

</FAQ>
