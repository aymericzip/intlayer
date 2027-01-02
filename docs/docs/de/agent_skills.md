---
createdAt: 2026-02-09
updatedAt: 2026-12-26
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

`intlayer init skills` ist der einfachste Weg, Agenten-Skills einzurichten. Der Befehl erkennt Ihre Umgebung und installiert die Konfigurationsdateien, die Ihre Plattformen benötigen.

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
4. Wählen Sie die Skills aus, die Sie installieren möchten (z. B. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Drücken Sie die Eingabetaste.

## Skills-Liste

**intlayer-config**

- Vermittelt dem Agenten die i18n-Einstellungen Ihres Projekts, damit er Locales, Routing-Muster und Fallback-Strategien präzise konfigurieren kann.

**intlayer-cli**

- Der Agent verwaltet Übersetzungen selbstständig über die Kommandozeile: fehlende Übersetzungen prüfen, Wörterbücher bauen und Inhalte synchronisieren.

**intlayer-angular**

- Zeigt dem Agenten, wie er reaktive i18n-Muster und Signale nach den Best Practices von Angular implementiert.

**intlayer-astro**

- Deckt serverseitige Übersetzungen und die Astro-spezifischen Muster für lokalisiertes Routing ab.

**intlayer-content**

- Zeigt dem Agenten, wie er mit Content-Knoten wie Pluralisierung, Bedingungen und Markdown reichhaltige, dynamische und lokalisierte Wörterbücher aufbaut.

**intlayer-next-js**

- Deckt i18n in Server- und Client-Komponenten von Next.js ab, mit SEO-Optimierung und lokalisiertem Routing.

**intlayer-react**

- Deckt deklarative i18n-Komponenten und Hooks in jeder React-basierten Umgebung ab.

**intlayer-preact**

- Zeigt dem Agenten, wie er mit dem Hook `useIntlayer` leichtgewichtige, lokalisierte Preact-Komponenten schreibt.

**intlayer-solid**

- Nutzt die feingranulare Reaktivität von SolidJS für performante lokalisierte Inhalte.

**intlayer-svelte**

- Zeigt dem Agenten, wie er mit Svelte-Stores und idiomatischer Syntax reaktive, typsichere lokalisierte Inhalte in Svelte- und SvelteKit-Apps umsetzt.

**intlayer-remote-content**

- Der Agent kann Remote-Inhalte integrieren und verwalten, einschließlich Live-Synchronisation und Remote-Übersetzung über Intlayer Studio.

**intlayer-usage**

- Vermittelt dem Agenten die effizienteste Projektstruktur und die Workflows zur Content-Deklaration für i18n.

**intlayer-vue**

- Deckt Vue-Muster ab, einschließlich Composables und Nuxt-Unterstützung, für lokalisierte Web-Apps.

**intlayer-compiler**

- Der Agent schreibt übersetzbare Strings direkt in Ihren Code: Inhalte werden automatisch extrahiert, ohne manuelle Wörterbuchdateien.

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

- Zeigt dem Agenten, wie er Seitenaufrufe und angezeigte Inhalte mit `@intlayer/analytics` erfasst, Ziele mit `useTracker` trackt und die Ergebnisse von A/B-Tests pro Variante auswertet.

**intlayer-feature-flags**

- Zeigt dem Agenten, wie er typisierte Feature Flags in `intlayer.config.ts` deklariert, ihre Werte in jedem Framework mit `useFlag` oder `getFlag` ausliest und sie über Live Content direkt in Studio ohne neuen Build ändert.

**intlayer-ab-testing**

- Zeigt dem Agenten, wie er einen A/B-Test für Inhalte oder Code durchführt: das Experiment deklarieren, eine Variante pro Testgruppe schreiben, Besucher auswählen, Ziele messen und den Test beenden.

**intlayer-live-content**

- Zeigt dem Agenten, wie er `intlayer live` einrichtet, bereitstellt und Fehler behebt, damit Änderungen aus Studio ohne neuen Build in der laufenden App ankommen.

## Häufig gestellte Fragen

<FAQ>

<Question title="Welche AI-Coding-Agenten können Intlayer Agent Skills verwenden?">

`intlayer init skills` unterstützt Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro und weitere. Der Befehl erkennt Ihre Plattform, wenn er kann. Andernfalls geben Sie sie selbst an:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Wo werden die Intlayer Skills in meinem Projekt installiert?">

Jeder Skill ist ein Ordner mit einer `SKILL.md`-Datei im Skills-Verzeichnis Ihres Agenten: `.claude/skills` für Claude Code, `.cursor/skills` für Cursor, `.windsurf/skills` für Windsurf, `.github/skills` für GitHub Copilot. Committen Sie sie, wenn die Agenten Ihres Teams denselben Anweisungen folgen sollen.

</Question>

<Question title="Wie aktualisiere ich Intlayer Agent Skills nach einem Upgrade von Intlayer?">

Führen Sie `npx intlayer upgrade` aus. Neben der Migration von Packages und Konfiguration werden dabei die bereits in Ihrem Projekt und seinen Workspaces installierten Intlayer Skills aktualisiert. Sie können auch `npx intlayer init skills` erneut ausführen, um Skills hinzuzufügen, die Sie beim ersten Mal nicht ausgewählt haben. Siehe den [upgrade-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/upgrade.md).

</Question>

</FAQ>
