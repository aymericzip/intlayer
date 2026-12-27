---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Von next-i18next zu Intlayer migrieren"
description: "Migrieren Sie eine Next.js-App Schritt für Schritt von next-i18next zu Intlayer, zuerst mit dem @intlayer/next-i18next-Adapter, damit nichts bricht."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - Migration
  - Internationalisierung
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migration von next-i18next zu Intlayer

## Warum von next-i18next zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Laden Sie nur die Inhalte, die jede Seite braucht, statt ganzer JSON-Dateien. In einem statischen Next.js-Build wiegt die Library `next-intlayer` **5,2 KiB** gzipped, gegenüber 21,3 KiB bei `next-i18next` ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)).

![Gzipped Library-Größe in einem statischen Next.js-Build: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Wartbarkeit">

Gescopte Inhalte **erleichtern die Wartung** großer Apps: Duplizieren oder löschen Sie einen Feature-Ordner, ohne Ihre gesamte Content-Codebase zu prüfen. Intlayer ist außerdem **vollständig typisiert**, damit Ihre Inhalte korrekt bleiben.

Intlayer hat zudem die **aktivste Entwicklung** im i18n-Ökosystem: schnelle Fixes, regelmäßig neue Framework-Adapter und eine Core-API, die anhand von Feedback aus der Produktion verfeinert wird.

</Accordion>
<Accordion header="KI-Agent">

Colocated Inhalte **reduzieren den Kontext**, den LLMs benötigen. Eine **CLI** zum Testen auf fehlende Übersetzungen, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)** verbessern außerdem die Developer Experience mit KI-Agenten.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)

</Accordion>
<Accordion header="Automatisierung">

Nutzen Sie Automatisierung zur Übersetzung in Ihrer CI/CD-Pipeline unter Verwendung des LLM Ihrer Wahl zum Preis Ihres KI-Anbieters. Intlayer bietet auch einen **Compiler** zur Automatisierung der Inhaltsextraktion sowie [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md), die **Übersetzungen im Hintergrund** unterstützt.

- [Web-Plattform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
<Accordion header="Leistung">

Das Verknüpfen riesiger JSON-Dateien mit Komponenten kann zu Leistungs- und Reaktivitätsproblemen führen. Intlayer optimiert das Laden Ihrer Inhalte zur Build-Zeit.

</Accordion>
<Accordion header="Skalierbarkeit mit Nicht-Entwicklern">

Ein **selbst gehosteter [visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)** lassen Übersetzer, Texter und Teammitglieder mehrsprachige Inhalte in **Echtzeit** verwalten. Inhalte können lokal, remote oder beides gespeichert werden.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Migrationsstrategien

Da `next-i18next` unter der Haube `react-i18next` und `i18next` kapselt, gibt es zwei ergänzende Strategien für die Migration zu Intlayer:

1. **Kompatibilitätsadapter (empfohlen für bestehende Apps)**: Installieren Sie `@intlayer/next-i18next`, `@intlayer/react-i18next` und `@intlayer/i18next`. Diese Pakete bieten **genau dieselbe API** wie ihre Gegenstücke, delegieren jedoch die gesamte Übersetzungsarbeit an Intlayer. Sie behalten Ihre bestehenden Aufrufe für `useTranslation`, `appWithTranslation`, `serverSideTranslations` und das Next.js-Seitenrouting unverändert bei, die einzige Änderung ist die Initialisierung.

2. **Vollständige Migration**: Ersetzen Sie schrittweise `next-i18next`-APIs durch native Intlayer-Hooks (`useIntlayer`) und platzieren Sie Inhalte lokal in `.content.ts`-Dateien neben Ihren Komponenten.

Dieser Leitfaden behandelt zuerst **Strategie 1** (schneller Kompatibilitätsadapter) und geht dann auf die optionale vollständige Migration ein.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

Die folgenden Schritte sind das Minimum, das erforderlich ist, um Ihre bestehende Next.js Pages Router-App auf Intlayer laufen zu lassen, ohne Codeänderungen in Ihren Seiten und Komponenten vornehmen zu müssen.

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

Er erkennt `next-i18next` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und die Adapter `@intlayer/next-i18next`, `@intlayer/react-i18next` und `@intlayer/i18next`
- verschiebt `next-i18next` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- umschließt `next.config.ts` mit dem Adapter-Plugin
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien, um die schnelle Migration abzuschließen.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Kernpakete und die Kompatibilitätsadapter:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Lassen Sie `next-i18next`, `react-i18next` und `i18next` installiert: Die Adapter führen sie als Peer Dependencies und nutzen ihre Typen (`devDependencies` genügt).

</Step>
<Step number={3} title="Intlayer konfigurieren">

Der Befehl `intlayer init` erstellt eine initiale Datei `intlayer.config.ts`. Aktualisieren Sie sie so, dass sie Ihren bestehenden Locales entspricht, und verweisen Sie eine Inhaltsregel auf Ihre `next-i18next`-Nachrichtendateien (normalerweise in `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Fügen Sie hier alle Ihre bestehenden Locales hinzu
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // Entspricht der Platzhalter-Syntax von i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** ordnet einer Locale und einem Namespace (`key`) den Pfad ihrer JSON-Datei zu, ausgehend vom Projektstamm. Intlayer überwacht diese Dateien in der Entwicklung. Die Option `format: 'i18next'` stellt sicher, dass Platzhalter für `next-i18next` korrekt geparst werden.

</Step>
<Step number={4} title="Next.js-Konfiguration aktualisieren">

Kapseln Sie Ihre bestehende `next.config.ts` (oder `.js`) mit `createNextI18nPlugin` aus `@intlayer/next-i18next/plugin`. Dieser Wrapper wendet `withIntlayer` an **und** injiziert die Aliase `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, sodass Ihre bestehenden Aufrufe für `import { useTranslation } from 'next-i18next'` zur Build-Zeit nahtlos umgeleitet werden. Es sind keine Änderungen an den Quelldateien erforderlich.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: den integrierten i18n-Block behalten, er routet die Locales
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Behalten Sie `next-i18next.config.js`, solange `next.config.ts` den `i18n`-Block daraus importiert**: Der Pages Router routet damit die Locales, und das Plugin liest `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` und `interpolation.escapeValue` aus der Datei. Das Laden der Wörterbücher braucht keine Konfiguration: Intlayer kompiliert alle Wörterbücher **zur Build-Zeit**.
>
> Bevorzugen Sie das einfache `withIntlayer` aus `next-intlayer/server`? Es kompiliert Ihre Wörterbücher, fügt jedoch **nicht** die Aliase für `next-i18next` / `react-i18next` / `i18next` hinzu, dann müssten Sie Importe manuell in `@intlayer/*` umbenennen (siehe Schritt 5).

</Step>

</Steps>

Das war's für die schnelle Migration. Ihre Next.js-App läuft nun auf Intlayer, während alle Aufrufe von `useTranslation`, `serverSideTranslations` und `appWithTranslation` intakt bleiben.

> **Typisierte Übersetzungsschlüssel.** Sobald Ihre Dictionaries kompiliert sind, importieren Sie `useTranslation` aus `@intlayer/next-i18next` und Ihre i18next-Instanz (für `getFixedT`) aus `@intlayer/i18next` (siehe Schritt 5), um sie anhand Ihrer Inhalte zu typisieren: Ihre IDE vervollständigt Schlüssel, und ungültige Pfade sind TypeScript-Fehler zur Build-Zeit. Unveränderte `next-i18next` / `react-i18next` / `i18next`-Importe behalten die Typen der ursprünglichen Bibliothek. Eine weitere Einrichtung ist nicht nötig.
>
> ```tsx
> // Pages Router, 'about' ist ein registrierter Dictionary-Namespace
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autovervollständigt
> t("does.not.exist"); // ✗ TypeScript-Fehler
>
> // getStaticProps / getServerSideProps (i18next Instanz)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typisiert
> ```

## Vollständige Migration

Die folgenden Schritte sind optional und können inkrementell durchgeführt werden. Sie schalten die volle Funktionalität von Intlayer frei: visueller Editor, Intlayer Studio, typisierte Inhaltsdateien, KI-gestützte Übersetzung und mehr.

<Steps>
<Step number={5} title="Importe explizit umbenennen (Optional)" isOptional={true}>

Das Intlayer-Plugin kümmert sich bereits um das Aliasing auf Bundler-Ebene. Wenn Sie die Abhängigkeit in Ihren Quelldateien explizit machen möchten, können Sie die Importe manuell umbenennen:

| Vorher                                                                         | Nachher                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Es handelt sich um **direkte Ersetzungen (Drop-in Replacements)**, Call-Signaturen, Argumente oder Rückgabetypen müssen nicht geändert werden.

</Step>
<Step number={6} title="Aktivieren der KI-gestützten Übersetzungsautomatisierung" isOptional={true}>

Sobald Intlayer konfiguriert ist, können Sie die CLI verwenden, um fehlende Übersetzungen automatisch aufzufüllen:

```bash packageManager="npm"
# Fehlende Übersetzungen testen (zu CI hinzufügen)
npx intlayer test

# Fehlende Übersetzungen mit KI auffüllen
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Fügen Sie die KI-Konfiguration zu `intlayer.config.ts` hinzu:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> Sehen Sie sich die [Intlayer CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) an, um alle verfügbaren Optionen zu erkunden.

- [Intlayer CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

</Step>

</Steps>

## Was Sie nach der Migration löschen können

Sobald der Kompatibilitätsadapter vorhanden ist, kann der folgende Standard-`next-i18next`-Code gelöscht werden:

| Datei / Muster                              | Warum er nicht mehr benötigt wird                                                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                    | Das Laden der Wörterbücher wandert in die `intlayer.config.ts`. Behalten Sie die Datei für den `i18n`-Routing-Block oder Laufzeitoptionen wie `fallbackNS`.   |
| `next-i18next` in `package.json`            | In die `devDependencies` verschieben: `@intlayer/next-i18next` nimmt seinen Platz im Bundle ein, führt es aber weiterhin als Peer Dependency.                 |
| JSON-Sprachpakete (`public/locales/*.json`) | JSON-Bundles werden nur benötigt, solange eine Inhaltsregel sie liest. Sobald Sie zu `.content.ts`-Dateien migriert sind, können Sie den JSON-Ordner löschen. |

Darüber hinaus **findet Intlayer jede `.content.ts`- und `.content.json`-Datei** in Ihrer Codebase (überall im Projekt, außer in `node_modules` und Build-Ausgaben). Legen Sie `my-component.content.ts` neben `MyComponent.tsx`, und sie wird zur Build-Zeit erfasst: ohne Konfiguration, Import, Registrierung oder zentralen Index.

## TypeScript einrichten

Intlayer nutzt Modul-Erweiterungen, um volles TypeScript-Intellisense für Ihre Übersetzungsschlüssel bereitzustellen. Stellen Sie sicher, dass Ihre `tsconfig.json` die automatisch generierten Typen enthält:

```json5 fileName="tsconfig.json"
{
  // ... Ihre bestehenden TypeScript-Konfigurationen
  "include": [
    // ... Ihre bestehenden TypeScript-Konfigurationen
    ".intlayer/**/*.ts", // Fügen Sie die automatisch generierten Typen hinzu
  ],
}
```

## Git-Konfiguration

Fügen Sie das von Intlayer generierte Verzeichnis zu Ihrer `.gitignore` hinzu:

```plaintext fileName=".gitignore"
# Intlayer-generierte Dateien ignorieren
.intlayer
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich von next-i18next migrieren, ohne auf den App Router umzusteigen?">

Ja. Behalten Sie den Pages Router, Ihr `getStaticProps` und `appWithTranslation` und umschließen Sie `next.config.ts` mit `createNextI18nPlugin()`. Ihre Locale-URLs bleiben gleich, weil weiterhin der eingebaute `i18n`-Block von Next.js sie routet. Eine Migration zum App Router ist ein eigenes Projekt, das Sie später planen können.

</Question>

<Question title="Brauche ich nach der Migration von next-i18next noch serverSideTranslations?">

Sie können die Aufrufe stehen lassen. Die Version des Adapters lädt keine JSON-Dateien mehr: Sie gibt die Props-Struktur zurück, die `appWithTranslation` erwartet, und wendet einen Config-Override an, wenn Sie einen übergeben. In der Entwicklung loggt sie, dass der Aufruf mit Intlayer keinen Zweck hat. Neue Seiten brauchen ihn nicht, um ihre Dictionaries zu erhalten.

</Question>

<Question title="Funktioniert next-i18next.config.js nach der Migration zu Intlayer noch?">

Teilweise. Das Plugin liest daraus `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` und `interpolation.escapeValue`, und der Pages Router verwendet weiterhin ihren `i18n`-Block. Das Laden der Nachrichten wandert nach `intlayer.config.ts`, deklarieren Sie dort also dieselben Locales und richten Sie eine Content Rule auf `public/locales`.

</Question>

</FAQ>

## Weiterführende Themen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Intlayer mit Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_page_router.md)
