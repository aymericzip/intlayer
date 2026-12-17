---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "Intlayer Agent Skills für KI-Coding-Agenten"
description: "Geben Sie Ihrem KI-Coding-Agenten die Intlayer-Skills: Einrichtungsanleitungen für Inhalte, Metadaten, Sitemaps und Server Actions."
keywords:
  - Intlayer
  - Agent Skills
  - AI Agent
  - Internationalisierung
  - Dokumentation
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## Setup

### CLI verwenden

Der Befehl `intlayer init skills` ist der am einfachsten Weg, um Agenten-Skills in Ihrem Projekt einzurichten. Er erkennt Ihre Umgebung und installiert die notwendigen Konfigurationsdateien für Ihre bevorzugten Plattformen.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK verwenden

```bash
npx skills add aymericzip/intlayer-skills
```

### VS Code Erweiterung verwenden

1. Öffnen Sie die Befehlspalette (Strg+Umschalt+P oder Cmd+Umschalt+P).
2. Geben Sie `Intlayer: Setup AI Agent Skills` ein.
3. Wählen Sie die Plattform, die Sie verwenden (z. B. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` usw.).
4. Wählen Sie die Skills aus, die Sie installieren möchten (z. B. `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Drücken Sie die Eingabetaste.

## Skills-Liste

**intlayer-config**

- Ermöglicht dem Agenten, die spezifischen i18n-Einstellungen Ihres Projekts zu verstehen, wodurch er Locales, Routing-Muster und Fallback-Strategien genau konfigurieren kann.

**intlayer-cli**

- Ermöglicht dem Agenten, Ihren Übersetzungslebenszyklus autonom zu verwalten, einschließlich der Prüfung fehlender Übersetzungen, des Aufbaus von Wörterbüchern und der Synchronisierung von Inhalten über die Kommandozeile.

**intlayer-angular**

- Statten Sie den Agenten mit Framework-spezifischem Fachwissen aus, um reaktive i18n-Muster und Signale gemäß den Best Practices von Angular korrekt zu implementieren.

**intlayer-astro**

- Vermittelt dem Agenten das Wissen für den Umgang mit serverseitigen Übersetzungen und lokalisierten Routing-Mustern, die für das Astro-Ökosystem spezifisch sind.

**intlayer-content**

- Lehrt den Agenten die Nutzung fortgeschrittener Inhaltsknoten – wie Pluralisierung, Bedingungen und Markdown – um reichhaltige, dynamische und lokalisierte Wörterbücher aufzubauen.

**intlayer-next-js**

- Verleiht dem Agenten die Tiefe, um i18n über Next.js Server- und Client-Komponenten hinweg zu implementieren und so SEO-Optimierung sowie nahtloses lokalisiertes Routing sicherzustellen.

**intlayer-react**

- Bietet dem Agenten spezialisiertes Wissen für die effiziente Implementierung deklarativer i18n-Komponenten und Hooks in jeder React-basierten Umgebung.

**intlayer-preact**

- Optimiert die Fähigkeit des Agenten, i18n für Preact zu implementieren, sodass er leichtgewichtige, lokalisierte Komponenten mit Signalen und effizienten reaktiven Mustern schreiben kann.

**intlayer-solid**

- Ermöglicht dem Agenten, die feinkörnige Reaktivität von SolidJS für ein leistungsstarkes, lokalisiertes Inhaltsmanagement zu nutzen.

**intlayer-svelte**

- Lehrt den Agenten Svelte-Stores und idiomatische Syntax für reaktive und typsichere lokalisierte Inhalte in Svelte- und SvelteKit-Apps zu verwenden.

**intlayer-remote-content**

- Ermöglicht dem Agenten die Integration und Verwaltung von Remote-Inhalten, sodass er Live-Synchronisierung und Remote-Übersetzungs-Workflows über das Intlayer CMS abwickeln kann.

**intlayer-usage**

- Standardisiert den Ansatz des Agenten für Projektstruktur und Inhaltsdeklaration und stellt sicher, dass er den effizientesten Workflows für Ihr i18n-Projekt folgt.

**intlayer-vue**

- Statten Sie den Agenten mit Vue-spezifischen Mustern aus – einschließlich Composables und Nuxt-Unterstützung –, um moderne, lokalisierte Webanwendungen zu erstellen.

**intlayer-compiler**

- Vereinfacht den Workflow des Agenten durch die automatische Inhaltsextraktion, sodass er übersetzbare Strings direkt in Ihren Code schreiben kann, ohne manuelle Wörterbuchdateien.

**intlayer-bundle-optimization**

- Zeigt dem Agenten, wie er das Bundle verkleinert, indem er mit `build.purge` ungenutzte Wörterbuchfelder entfernt, mit `build.minify` Schlüssel kürzt und mit `importMode` festlegt, wie die Wörterbücher geladen werden.

**intlayer-dynamic-dictionaries**

- Zeigt dem Agenten, wie er mehrere Inhaltsdateien unter einem Wörterbuchschlüssel zusammenfasst und in `useIntlayer` mit `item` einen Eintrag aus einer Sammlung oder mit `variant` eine Inhaltsvariante auswählt.

**intlayer-lit**

- Bringt dem Agenten bei, Lit-Webkomponenten mit den ReactiveControllers `useIntlayer` und `useLocale` zu übersetzen.

**intlayer-vanilla**

- Ermöglicht dem Agenten, reine JavaScript- / TypeScript-Seiten mit `vanilla-intlayer` zu lokalisieren, mit oder ohne Bundler.

**intlayer-remix**

- Stellt dem Agenten die Router-Middleware von Remix 3 und die request-bezogenen Hooks `useIntlayer` / `useLocale` bereit.

**intlayer-backend**

- Befähigt den Agenten, Serverantworten in Express, Fastify, Hono, NestJS, AdonisJS und Elysia über ein gemeinsames Muster aus Middleware + `t` / `getIntlayer` zu übersetzen.

**intlayer-dev-tools**

- Lässt den Agenten das Intlayer-Tooling rund um Ihren Code einrichten: ESLint-Regeln für hartcodierte Strings, den Language Server, die VS Code- und Chrome-Erweiterungen, den MCP-Server und Übersetzungsprüfungen in CI/CD.

**intlayer-markdown**

- Bringt dem Agenten bei, Markdown-Inhalte (`md()`, `.content.md`-Dateien, externe Dateien) zu deklarieren und sie mit MDX-Komponenten, einem globalen `MarkdownProvider`, Suspense und serverseitigem Parsing zu rendern.

**intlayer-compat**

- Führt den Agenten durch die Migration von i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n oder Lingui mit Kompatibilitätsadaptern, die die ursprüngliche API beibehalten, sodass Übersetzungsaufrufe nicht neu geschrieben werden müssen.

**intlayer-database**

- Zeigt dem Agenten, wie er mehrsprachige Tabellen mit Zod definiert, Daten mit `@intlayer/db` liest und schreibt und Felder mit Auto Fill übersetzen lässt. Außerdem lernt er, wie Benutzer ihre eigenen Datensätze im Browser bearbeiten können.

**intlayer-analytics**

- Zeigt dem Agenten, wie er Seitenaufrufe und angezeigte Inhalte mit `@intlayer/analytics` erfasst, A/B-Tests mit Content-Varianten über `useExperiment` und `useConversion` durchführt und die Ergebnisse pro Variante auswertet.

**intlayer-feature-flags**

- Zeigt dem Agenten, wie er typisierte Feature Flags in `intlayer.config.ts` deklariert, ihre Werte in jedem Framework mit `useFlag` oder `getFlag` ausliest und sie über Live Sync direkt im CMS ohne neuen Build ändert.
