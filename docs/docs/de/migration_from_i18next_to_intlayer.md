---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Von i18next zu Intlayer migrieren"
description: "Migrieren Sie eine JavaScript- oder TypeScript-App Schritt für Schritt von i18next zu Intlayer, zuerst mit dem @intlayer/i18next-Adapter, damit nichts bricht."
keywords:
  - i18next
  - intlayer
  - Migration
  - Internationalisierung
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migration von i18next zu Intlayer

## Warum von i18next zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Laden Sie nur die Inhalte, die jede Seite braucht, statt ganzer JSON-Dateien. Intlayer hilft Ihnen, **die Größe Ihres Bundles und Ihrer Seiten um bis zu 50 % zu reduzieren**.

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

Es gibt zwei ergänzende Strategien für die Migration von `i18next` zu Intlayer:

1. **Kompatibilitätsadapter (empfohlen für bestehende Apps)**: Installieren Sie `@intlayer/i18next`. Dieses Paket bietet **genau dieselbe API** wie `i18next`, delegiert aber die gesamte Übersetzungsarbeit im Hintergrund an Intlayer. Sie behalten Ihre bestehenden Aufrufe für `i18next.t()`, `i18next.changeLanguage()` und `createInstance()` bei, die einzige Änderung ist der Importpfad und die Initialisierung.

2. **Vollständige Migration**: Ersetzen Sie schrittweise `i18next`-APIs durch native Intlayer-Werkzeuge und platzieren Sie Inhalte lokal in `.content.ts`-Dateien.

Dieser Leitfaden behandelt zuerst **Strategie 1** (schneller Kompatibilitätsadapter) und geht dann auf die optionale vollständige Migration ein.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

Die folgenden Schritte sind das Minimum, das erforderlich ist, um Ihre bestehende `i18next`-App auf Intlayer laufen zu lassen, ohne Codeänderungen vornehmen zu müssen.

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

Er erkennt `i18next` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/i18next`
- verschiebt `i18next` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- fügt `i18nextVitePlugin` zu `vite.config.ts` hinzu
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien, um die schnelle Migration abzuschließen.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Kernpakete und den Kompatibilitätsadapter:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Lassen Sie `i18next` installiert: Der Adapter führt es als Peer Dependency und nutzt seine Typen (`devDependencies` genügt).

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
      // Entspricht der Platzhalter-Syntax von i18next: {{name}}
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
<Step number={4} title="Bundler-Aliase aktualisieren (Optional)">

Wenn Sie einen Bundler verwenden (Vite, Webpack, esbuild), können Sie einen Modul-Alias einfügen, sodass `import ... from 'i18next'` automatisch auf `@intlayer/i18next` aufgelöst wird. Dadurch entfällt die Notwendigkeit, Importe in Ihrer Codebasis manuell zu ändern.

**Für Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` kapselt das Plugin `intlayer()` von `vite-intlayer` und fügt automatisch den Alias `i18next` → `@intlayer/i18next` für Sie hinzu. Wenn Sie das normale `intlayer()`-Plugin von `vite-intlayer` verwenden, werden die Wörterbücher zwar kompiliert, der Alias wird jedoch **nicht** hinzugefügt, dann müssten Sie Importe manuell in `@intlayer/i18next` umbenennen (siehe nächster Schritt).

</Step>

</Steps>

Das war's für die schnelle Migration. Ihre App läuft nun auf Intlayer, während alle Importe und `i18next`-APIs intakt bleiben.

## Vollständige Migration

Die folgenden Schritte sind optional und können inkrementell durchgeführt werden. Sie schalten die volle Funktionalität von Intlayer frei: visueller Editor, Intlayer Studio, typisierte Inhaltsdateien, KI-gestützte Übersetzung und mehr.

<Steps>
<Step number={5} title="Importe explizit umbenennen (Optional)" isOptional={true}>

Wenn Sie die Abhängigkeit in Ihren Quelldateien explizit machen möchten oder keinen Bundler-Plugin zur Aliasbildung von Importen verwenden, können Sie die Importe manuell umbenennen:

| Vorher                                     | Nachher                                              |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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

Sobald der Kompatibilitätsadapter vorhanden ist, kann der folgende Standard-`i18next`-Code gelöscht werden:

| Datei / Muster                       | Warum er nicht mehr benötigt wird                                                                                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aufrufe von `i18next.init()`         | Intlayer initialisiert alles automatisch; es gibt keinen Ladeschritt zur Laufzeit. Behalten Sie einen Aufruf, der Optionen wie `defaultNS` oder `interpolation` setzt: Der Adapter wendet sie an. |
| `i18next.use(...)`                   | Intlayer verwendet keine i18next-Plugins, Backends oder Spracherkenner.                                                                                                                           |
| JSON-Sprachpakete (`locales/*.json`) | JSON-Bundles werden nur benötigt, solange eine Inhaltsregel sie liest. Sobald Sie zu `.content.ts`-Dateien migriert sind, können Sie den JSON-Ordner löschen.                                     |

Darüber hinaus **findet Intlayer jede `.content.ts`- und `.content.json`-Datei** in Ihrer Codebase (überall im Projekt, außer in `node_modules` und Build-Ausgaben). Legen Sie `my-component.content.ts` neben `my-component.ts`, und sie wird zur Build-Zeit erfasst: ohne Konfiguration, Import, Registrierung oder zentralen Index.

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

<Question title="Was ersetzt i18next-browser-languagedetector und i18next-http-backend nach der Migration?">

Nichts muss per HTTP geladen werden: Intlayer kompiliert Ihre Dictionaries zur Build-Zeit. Bei der Spracherkennung ist das anders. Die Instanz von `@intlayer/i18next` startet mit `lng` oder Ihrer `defaultLocale` und führt keinen Detector aus. Lesen Sie die Locale des Besuchers selbst aus und übergeben Sie sie an `i18next.changeLanguage()`.

</Question>

<Question title="Warum werden die an i18next.init() übergebenen resources nach der Migration ignoriert?">

Der Adapter liest Nachrichten aus kompilierten Intlayer-Dictionaries, an `init()` oder `createInstance()` übergebene `resources` werden daher ignoriert und eine Warnung ausgegeben. Richten Sie eine Content Rule auf die JSON-Dateien, die `resources` gefüllt haben, und entfernen Sie dann die Option. Behalten Sie den Rest des `init()`-Aufrufs, etwa `defaultNS` oder `interpolation`.

</Question>

<Question title="Wie werden i18next-Namespaces auf Intlayer-Dictionaries abgebildet?">

Aus einem Namespace wird ein Dictionary, `t('common:title')` liest also das Feld `title` des Dictionarys `common`. Verwenden Sie bei einer Datei pro Namespace einen Pfad wie `./src/locales/{{locale}}/{{key}}.json`. Liegen alle Namespaces als Keys der ersten Ebene in einer Datei pro Locale, behalten Sie `splitKeys: true`. Siehe [Content Rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md).

</Question>

<Question title="Kann ich ein Node.js-Backend ohne Bundler von i18next migrieren?">

Ja. Es gibt keinen Bundler, der Imports aliasen könnte, benennen Sie also in Ihren Serverdateien `from 'i18next'` in `from '@intlayer/i18next'` um und führen Sie vor dem Start des Servers `npx intlayer build` aus, damit die Dictionaries existieren. In Request-Handlern beschränkt `i18next.getFixedT(locale)` die Sprache auf einen Request.

</Question>

</FAQ>

## Weiterführende Themen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
