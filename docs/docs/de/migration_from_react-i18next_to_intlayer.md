---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Von react-i18next zu Intlayer migrieren"
description: "Migrieren Sie eine React- oder Next.js-App Schritt für Schritt von react-i18next zu Intlayer, zuerst mit den Kompatibilitätsadaptern, damit nichts bricht."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migration von react-i18next / i18next zu Intlayer

## Warum von react-i18next / i18next zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Laden Sie nur die Inhalte, die jede Seite braucht, statt ganzer JSON-Dateien. In einem statischen TanStack-Start-Build (React) wiegt die Library `react-intlayer` **4,8 KiB** gzipped, gegenüber 20,0 KiB bei `react-i18next` ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)).

![Bibliotheksgröße auf TanStack Start (React), gzip: 4,8 KiB für react-intlayer, 3,7 für lingui, 13,0 für use-intl und 20,0 für react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

Es gibt zwei ergänzende Strategien für die Migration von `react-i18next` / `i18next` zu Intlayer:

1. **Kompatibilitätsadapter (empfohlen für bestehende Apps)**: Installieren Sie `@intlayer/react-i18next` (für React-Komponenten) und/oder `@intlayer/i18next` (für die Kern-`i18n`-Instanz). Diese Pakete bieten **genau dieselbe API** wie `react-i18next` / `i18next`, delegieren jedoch die gesamte Übersetzungsarbeit an Intlayer. Sie behalten Ihre bestehenden Aufrufe für `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` bei, die einzige Änderung ist der Importpfad.

2. **Vollständige Migration**: Ersetzen Sie schrittweise `react-i18next`-APIs durch native Intlayer-Hooks (`useIntlayer`, `IntlayerProvider`) und platzieren Sie Inhalte lokal in `.content.ts`-Dateien neben Ihren Komponenten.

Dieser Leitfaden behandelt zuerst **Strategie 1** (schneller Kompatibilitätsadapter) und geht dann auf die optionale vollständige Migration ein.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

Die folgenden Schritte sind das Minimum, das erforderlich ist, um Ihre bestehende `react-i18next`-App auf Intlayer laufen zu lassen, ohne Codeänderungen vornehmen zu müssen.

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

Er erkennt `react-i18next` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und die Adapter `@intlayer/react-i18next` und `@intlayer/i18next`
- verschiebt `react-i18next` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- fügt das Adapter-Plugin zu `vite.config.ts` oder `next.config.ts` hinzu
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Lassen Sie `react-i18next` und `i18next` installiert: Die Adapter führen sie als Peer Dependencies und nutzen ihre Typen (`devDependencies` genügt).

</Step>
<Step number={3} title="Intlayer konfigurieren">

Der Befehl `intlayer init` erstellt eine initiale Datei `intlayer.config.ts`. Aktualisieren Sie sie so, dass sie Ihren bestehenden Locales entspricht, und verweisen Sie eine Inhaltsregel auf Ihre Nachrichtendateien:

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
      // Entspricht der Platzhalter-Syntax von react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** ordnet einer Locale den Pfad ihrer JSON-Datei zu, ausgehend vom Projektstamm. Intlayer überwacht diese Dateien in der Entwicklung. Die Option `format: 'i18next'` stellt sicher, dass Platzhalter wie `{{name}}` korrekt geparst werden.

</Step>
<Step number={4} title="Das Intlayer-Plugin zu Ihrem Bundler hinzufügen">

Kapseln Sie Ihre bestehende Bundler-Konfiguration mit dem Kompatibilitäts-Plugin. Dieses integriert das Kern-Intlayer-Plugin, verbindet die Inhaltsüberwachung und, entscheidend, **injiziert Modul-Aliase**, sodass Ihre bestehenden Aufrufe für `import … from 'react-i18next'` (und `'i18next'`) zur Build-Zeit nahtlos auf `@intlayer/react-i18next` / `@intlayer/i18next` umgeleitet werden. Es sind keine Änderungen an den Quelldateien erforderlich.

**Für Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` kapselt das Plugin `intlayer()` von `vite-intlayer` und fügt automatisch die Aliase für `react-i18next` / `i18next` hinzu. Wenn Sie das normale `intlayer()`-Plugin von `vite-intlayer` verwenden, werden die Wörterbücher zwar kompiliert, die Aliase jedoch **nicht** hinzugefügt, dann müssten Sie Importe manuell in `@intlayer/*` umbenennen (siehe Schritt 5).

**Für Next.js:**

Wenn Sie `next-i18next` (Pages Router-Integration) verwenden, installieren Sie `@intlayer/next-i18next` und `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Fügen Sie dann das Kompatibilitäts-Plugin zu Ihrer `next.config.ts` hinzu (es injiziert die Aliase für `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* Ihre Optionen */};

export default withIntlayer(nextConfig);
```

> **Sie benötigen `i18next.init()` oder manuelles Provider-Bootstrapping nicht mehr.** Intlayer kompiliert alle Wörterbücher **zur Build-Zeit**, daher entfällt das Laden zur Laufzeit. Der aliasierte Provider übernimmt die Initialisierung für Sie.

</Step>

</Steps>

Das war's für die schnelle Migration. Ihre App läuft nun auf Intlayer, während alle Importe und `react-i18next`-APIs intakt bleiben.

> **Typisierte Übersetzungsschlüssel.** Sobald Ihre Dictionaries kompiliert sind, importieren Sie `useTranslation` aus `@intlayer/react-i18next` und Ihre i18next-Instanz (für `getFixedT`) aus `@intlayer/i18next` (siehe Schritt 5), um sie anhand Ihrer Inhalte zu typisieren: Ihre IDE vervollständigt Schlüssel, und ungültige Pfade sind TypeScript-Fehler zur Build-Zeit. Unveränderte `react-i18next` / `i18next`-Importe behalten die Typen der ursprünglichen Bibliothek. Eine weitere Einrichtung ist nicht nötig.
>
> ```tsx
> // 'about' ist ein registrierter Dictionary-Schlüssel → t() akzeptiert nur gültige Pfade
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autovervollständigt
> t("does.not.exist"); // ✗ TypeScript-Fehler
>
> // Serverseite (i18next Instanz)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typisiert
> ```

## Vollständige Migration

Die folgenden Schritte sind optional und können inkrementell durchgeführt werden. Sie schalten die volle Funktionalität von Intlayer frei: visueller Editor, Intlayer Studio, typisierte Inhaltsdateien, KI-gestützte Übersetzung und mehr.

<Steps>
<Step number={5} title="Importe explizit umbenennen (Optional)" isOptional={true}>

Die Intlayer-Plugins kümmern sich bereits um das Aliasing auf Bundler-Ebene. Wenn Sie die Abhängigkeit in Ihren Quelldateien explizit machen möchten, können Sie die Importe manuell umbenennen:

| Vorher                                             | Nachher                                                      |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Für Next.js (`next-i18next`):

| Vorher                                                                         | Nachher                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

Sobald die Kompatibilitätsadapter vorhanden sind, kann der folgende Standard-`react-i18next` / `i18next`-Code gelöscht werden:

| Datei / Muster                         | Warum er nicht mehr benötigt wird                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aufrufe von `i18next.init()`           | Der Intlayer-Provider initialisiert alles automatisch; es gibt keinen Ladeschritt zur Laufzeit.                                                               |
| `I18nextProvider` / `initReactI18next` | Das Intlayer-Plugin verarbeitet Injection und Bootstrapping intern.                                                                                           |
| JSON-Sprachpakete (`locales/*.json`)   | JSON-Bundles werden nur benötigt, solange eine Inhaltsregel sie liest. Sobald Sie zu `.content.ts`-Dateien migriert sind, können Sie den JSON-Ordner löschen. |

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

<Question title="Wie lade ich Übersetzungen nach der Migration von react-i18next per Lazy Loading?">

Sie brauchen `i18next-http-backend` nicht mehr, und `loadNamespaces()` tut im Adapter nichts. Intlayer teilt die Inhalte zur Build-Zeit nach Dictionary auf. Um jede Locale bei Bedarf zu laden, setzen Sie `dictionary.importMode` in `intlayer.config.ts` auf `'dynamic'`. Der Dynamic-Modus beruht auf Suspense, behalten Sie also eine `<Suspense>`-Boundary um übersetzte Komponenten.

</Question>

<Question title="Kann ich useIntlayer und useTranslation von react-i18next in derselben App verwenden?">

Ja. Sobald der Adapter eingerichtet ist, lesen beide Hooks Intlayer-Dictionaries, Sie können also eine Komponente nach der anderen migrieren. Vorhandene Komponenten behalten `useTranslation`, neue deklarieren eine `.content.ts`-Datei und rufen `useIntlayer` aus `react-intlayer` auf. Wenn Sie einen Namespace verschieben, entfernen Sie seine JSON-Einträge, damit jeder Key nur an einer Stelle deklariert ist.

</Question>

<Question title="Überschreibt die AI-Übersetzung meine vorhandenen JSON-Dateien von react-i18next?">

`intlayer fill` läuft standardmäßig im Modus `complete`: Es ergänzt, was fehlt, und lässt vorhandene Übersetzungen unverändert. Es schreibt in Ihre JSON-Dateien und behält Key-Reihenfolge, Verschachtelung und Einrückung bei. `--mode review` geht auch vorhandene Keys erneut durch. Siehe den [`fill`-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md).

</Question>

</FAQ>

## Weiterführende Themen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Intlayer mit React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [Intlayer mit Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
