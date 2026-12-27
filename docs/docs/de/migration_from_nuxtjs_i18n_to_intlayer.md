---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Von @nuxtjs/i18n zu Intlayer migrieren"
description: "Migrieren Sie eine Nuxt-App Schritt für Schritt von @nuxtjs/i18n zu Intlayer, zuerst mit dem @intlayer/nuxtjs-i18n-Adapter, damit nichts bricht."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - Migration
  - Internationalisierung
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migration von @nuxtjs/i18n zu Intlayer

## Warum von @nuxtjs/i18n zu Intlayer migrieren?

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

Da `@nuxtjs/i18n` unter der Haube von `vue-i18n` betrieben wird, gibt es zwei ergänzende Strategien für die Migration zu Intlayer:

1. **Kompatibilitätsadapter (empfohlen für bestehende Apps)**: Installieren Sie `@intlayer/nuxtjs-i18n`, das `@intlayer/vue-i18n` und `nuxt-intlayer` mitbringt. Er bietet die **gleiche API** wie `@nuxtjs/i18n`, übersetzt aber mit Intlayer. Ihre `$t`, `useI18n()` und das Nuxt-Routing bleiben unverändert; nur das Modul wechselt.

2. **Vollständige Migration**: Ersetzen Sie schrittweise `@nuxtjs/i18n`-APIs durch native Intlayer-Hooks (`useIntlayer`) und platzieren Sie Inhalte lokal in `.content.ts`-Dateien neben Ihren Komponenten.

Dieser Leitfaden behandelt zuerst **Strategie 1** (schneller Kompatibilitätsadapter) und geht dann auf die optionale vollständige Migration ein.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

Die folgenden Schritte sind das Minimum, das erforderlich ist, um Ihre bestehende Nuxt-App auf Intlayer laufen zu lassen, ohne Codeänderungen in Ihren Komponenten vornehmen zu müssen.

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

Er erkennt `@nuxtjs/i18n` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/nuxtjs-i18n`
- verschiebt `@nuxtjs/i18n` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- fügt das Modul `@intlayer/nuxtjs-i18n` zu `nuxt.config.ts` hinzu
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` enthält `nuxt-intlayer` und `@intlayer/vue-i18n`. `@nuxtjs/i18n` kann installiert bleiben (`devDependencies`), sobald Sie es aus Ihrer Nuxt-Konfiguration entfernt haben.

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
      // Entspricht der Platzhalter-Syntax von vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ordnet einer Locale den Pfad ihrer JSON-Datei zu, ausgehend vom Projektstamm. Intlayer überwacht diese Dateien in der Entwicklung. Die Option `format: 'vue-i18n'` stellt sicher, dass Platzhalter für `vue-i18n` korrekt geparst werden.

</Step>
<Step number={4} title="Nuxt-Konfiguration aktualisieren">

Ersetzen Sie in Ihrer `nuxt.config.ts` das Modul `@nuxtjs/i18n` durch `@intlayer/nuxtjs-i18n`. Es installiert `nuxt-intlayer`, stellt `$t` und `<NuxtLinkLocale>` bereit, importiert `useI18n()`, `useLocalePath()` und die übrigen Composables automatisch und legt den Alias `#i18n` an.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Ersetzt "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Keine i18n-Konfiguration mehr zu pflegen.** Die Wörterbücher werden zur **Build-Zeit** kompiliert. Locales, Standard-Locale und Routing kommen aus `intlayer.config.ts` (`routing.mode` ersetzt `strategy`); ein verbliebener `i18n`-Schlüssel wird ignoriert.

</Step>

</Steps>

Das war's für die schnelle Migration. Ihre Nuxt-App läuft nun auf Intlayer, während alle `$t`-Aufrufe und `useI18n()` intakt bleiben.

## Vollständige Migration

Die folgenden Schritte sind optional und können inkrementell durchgeführt werden. Sie schalten die volle Funktionalität von Intlayer frei: visueller Editor, Intlayer Studio, typisierte Inhaltsdateien, KI-gestützte Übersetzung und mehr.

<Steps>
<Step number={5} title="Importe explizit umbenennen (Optional)" isOptional={true}>

Das Modul legt den Alias `#i18n` an und importiert `useI18n()` automatisch, erstellt aber **keinen** Alias für `vue-i18n`. Wenn Ihr Code aus `vue-i18n` importiert, benennen Sie diese Importe um:

| Vorher                               | Nachher                                        |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

Sobald der Kompatibilitätsadapter vorhanden ist, kann der folgende Standard-Code gelöscht werden:

| Datei / Muster                             | Warum er nicht mehr benötigt wird                                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n`-Konfigurationen in `nuxt.config.ts` | Das Modul ignoriert sie: Locales, Standard-Locale und Routing kommen aus `intlayer.config.ts`.                                                                |
| `@nuxtjs/i18n` in `package.json`           | Ersetzt durch `@intlayer/nuxtjs-i18n`. Nur noch eine optionale Peer Dependency, wegen ihrer Typen.                                                            |
| JSON-Sprachpakete (`locales/*.json`)       | JSON-Bundles werden nur benötigt, solange eine Inhaltsregel sie liest. Sobald Sie zu `.content.ts`-Dateien migriert sind, können Sie den JSON-Ordner löschen. |

Darüber hinaus **findet Intlayer jede `.content.ts`- und `.content.json`-Datei** in Ihrer Codebase (standardmäßig überall im Projekt, außer in `node_modules` und Build-Ausgaben). Legen Sie `my-component.content.ts` neben `MyComponent.vue`, und sie wird zur Build-Zeit erfasst: ohne Konfiguration, Import, Registrierung oder zentralen Index.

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

Das Nuxt-Modul fügt sie der von Nuxt generierten tsconfig bereits hinzu.

## Git-Konfiguration

Fügen Sie das von Intlayer generierte Verzeichnis zu Ihrer `.gitignore` hinzu:

```plaintext fileName=".gitignore"
# Intlayer-generierte Dateien ignorieren
.intlayer
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie übertrage ich die Option strategy von @nuxtjs/i18n auf Intlayer?">

Setzen Sie `routing.mode` in `intlayer.config.ts`: `prefix_except_default` wird zu `'prefix-no-default'` (der Standard), `prefix` zu `'prefix-all'` und `no_prefix` zu `'no-prefix'`. Für `prefix_and_default` gibt es keine Entsprechung, planen Sie also Redirects ein, wenn Sie darauf angewiesen sind.

</Question>

<Question title="Behalten Besucher ihre Spracheinstellung, nachdem ich @nuxtjs/i18n abgelöst habe?">

Standardmäßig nicht. `@nuxtjs/i18n` speichert sie meist im Cookie `i18n_redirected`, Intlayer liest `INTLAYER_LOCALE`. Um vorhandene Cookies zu berücksichtigen, nennen Sie Ihres in der Konfiguration: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Verwenden Sie Ihren eigenen Namen, wenn Sie `cookieKey` geändert hatten.

</Question>

<Question title="Muss ich meine Imports von #i18n und vue-i18n in Nuxt ändern?">

Imports aus `#i18n` funktionieren weiter: Das Modul setzt Aliase dafür und importiert `useI18n()`, `useLocalePath()` und `useSwitchLocalePath()` automatisch. Für `vue-i18n` setzt es keinen Alias, benennen Sie also jeden direkten Import aus `vue-i18n` in `@intlayer/vue-i18n` um.

</Question>

</FAQ>

## Weiterführende Themen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Intlayer mit Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nuxt.md)
- [Intlayer mit Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+vue.md)
