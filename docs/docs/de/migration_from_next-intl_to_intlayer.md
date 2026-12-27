---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Von next-intl zu Intlayer migrieren"
description: "Migrieren Sie eine Next.js-App Schritt für Schritt von next-intl zu Intlayer, zuerst mit dem @intlayer/next-intl-Adapter, damit nichts bricht."
keywords:
  - next-intl
  - intlayer
  - Migration
  - Internationalisierung
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migration von next-intl zu Intlayer

## Warum von next-intl zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Laden Sie nur die Inhalte, die jede Seite braucht, statt ganzer JSON-Dateien. In einem statischen Next.js-Build wiegt die Library `next-intlayer` **5,2 KiB** gzipped, gegenüber 13,2 KiB bei `next-intl` ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/nextjs.md)).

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

## Migrationsstrategie

Für eine bestehende App nutzen Sie den **Compat-Adapter**. `@intlayer/next-intl` bietet **exakt dieselbe API** wie `next-intl`, und Intlayer übernimmt darunter die Übersetzungsarbeit.

Behalten Sie `useTranslations`, `getTranslations`, `NextIntlClientProvider` und den Rest: **Nur der Importpfad ändert sich**, nicht die Call-Signaturen, Props oder Komponentenstruktur.

Später können Sie Dateien einzeln auf das umfangreichere `.content.ts`-Format von Intlayer umstellen, um den visuellen Editor, Intlayer Studio und Inhalte pro Komponente zu nutzen. Das ist optional.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

Die folgenden Schritte sind das Minimum, das erforderlich ist, um Ihre bestehende `next-intl`-App auf Intlayer laufen zu lassen, ohne Codeänderungen vornehmen zu müssen.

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

Er erkennt `next-intl` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/next-intl`
- verschiebt `next-intl` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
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

Installieren Sie die Intlayer-Kernpakete und den Kompatibilitätsadapter `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Lassen Sie `next-intl` installiert: Der Adapter führt es als Peer Dependency und nutzt dessen Typen (`devDependencies` genügt). Der Adapter übernimmt auch das **URL-Routing** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' entspricht der ICU-Platzhalter-Syntax von next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** ordnet einer Locale ihre JSON-Datei zu, ausgehend vom Projektstamm. Intlayer überwacht diese Dateien in der Entwicklung. `format: 'next-intl'` parst ICU-Platzhalter wie `{name}` und `{count, plural, one {# item} other {# items}}`.

> Eine vollständige Liste der Konfigurationsoptionen finden Sie in der [Konfigurations-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurations-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

</Step>
<Step number={4} title="Das Intlayer-Plugin in Next.js integrieren">

Kapseln Sie Ihre bestehende Next.js-Konfiguration mit `createNextIntlPlugin` aus `@intlayer/next-intl/plugin`. Dieser Wrapper wendet `withIntlayer` an **und** registriert den Alias `next-intl` → `@intlayer/next-intl` für Sie:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* Ihre bestehenden Konfigurationsoptionen */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` umschließt `withIntlayer`: Es erkennt **Webpack** oder **Turbopack**, überwacht Inhalte, kompiliert Dictionaries und **injiziert Aliase**, die Ihre `import … from 'next-intl'`-Aufrufe, einschließlich `/server`, `/routing`, `/navigation` und `/middleware`, zur Build-Zeit auf `@intlayer/next-intl` leiten. Keine Änderungen am Quellcode nötig.
>
> Mit dem einfachen `withIntlayer` aus `next-intlayer/server` werden die Dictionaries kompiliert, aber die `next-intl`-Aliase **nicht** hinzugefügt: Benennen Sie die Imports selbst um (Schritt 5).

> **Sie brauchen `getRequestConfig` und `loadMessages` nicht mehr.** Intlayer kompiliert alle Dictionaries zur **Build-Zeit**, Sie können also die `src/i18n.ts` löschen, die bei jedem Request JSON-Bundles geladen hat (behalten Sie nur ihre Routing-Teile, falls Sie noch `createNavigation` verwenden).

</Step>

</Steps>

Das war's für die schnelle Migration. Ihre App läuft nun auf Intlayer, während alle Importe und `next-intl`-APIs intakt bleiben.

> **Typisierte Übersetzungsschlüssel.** Sobald Ihre Dictionaries kompiliert sind, importieren Sie `useTranslations` aus `@intlayer/next-intl` und `getTranslations` aus `@intlayer/next-intl/server` (siehe Schritt 5), um sie anhand Ihrer Inhalte zu typisieren: Ihre IDE vervollständigt Schlüssel, und ungültige Pfade sind TypeScript-Fehler zur Build-Zeit. Unveränderte `next-intl`-Importe behalten die Typen der ursprünglichen Bibliothek. Eine weitere Einrichtung ist nicht nötig.
>
> ```tsx
> // Client-Komponente, 'about' ist ein registrierter Dictionary-Schlüssel
> const t = useTranslations("about");
> t("counter.label"); // ✓ autovervollständigt
> t("does.not.exist"); // ✗ TypeScript-Fehler
>
> // Server-Komponente
> const t = await getTranslations("about");
> t("counter.label"); // ✓ typisiert
> ```

## Vollständige Migration

Die folgenden Schritte sind optional und können inkrementell durchgeführt werden. Sie schalten die volle Funktionalität von Intlayer frei: visueller Editor, Intlayer Studio, typisierte Inhaltsdateien, KI-gestützte Übersetzung und mehr.

<Steps>
<Step number={5} title="Importe explizit umbenennen (Optional)" isOptional={true}>

`createNextIntlPlugin()` setzt im Bundler bereits den Alias `next-intl` → `@intlayer/next-intl`. Um die Abhängigkeit im Quellcode explizit zu machen (und das einfache `withIntlayer`-Plugin zu nutzen), benennen Sie die Imports um:

| Vorher                                                | Nachher                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Auch für die Routing-Imports gibt es Adapter-Versionen, benennen Sie sie genauso um. `createMiddleware` liest die Locales aus `intlayer.config.ts` und ignoriert sein Argument:
>
> ```ts
> // Adapter-Versionen der Routing-Imports von next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` aus `@intlayer/next-intl/routing` übernimmt die Locale-Konfiguration aus Ihrer `intlayer.config.ts` automatisch.

</Step>
<Step number={6} title="Aktivieren der KI-gestützten Übersetzungsautomatisierung" isOptional={true}>

Sobald Intlayer konfiguriert ist, können Sie die CLI verwenden, um fehlende Übersetzungen automatisch mithilfe des LLM Ihrer Wahl aufzufüllen:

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

Fügen Sie einen `OPENAI_API_KEY` (oder den Schlüssel Ihres bevorzugten Anbieters) zu Ihrer `.env`-Datei hinzu und erweitern Sie Ihre `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

Sobald `@intlayer/next-intl` eingerichtet ist, kann der folgende Standard-`next-intl`-Code gelöscht werden:

| Datei / Muster                                          | Warum er nicht mehr benötigt wird                                                                                                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getRequestConfig`-Export in `src/i18n.ts`              | Intlayer kompiliert die Wörterbücher zur Build-Zeit; es gibt kein Laden von Nachrichten pro Request. Behalten Sie die Datei nur, wenn sie auch Hilfsfunktionen für `createNavigation` exportiert. |
| Aufruf von `loadMessages()` / `getMessages()` im Layout | Der `NextIntlClientProvider` aus `@intlayer/next-intl` liest aus dem kompilierten Output; das `messages`-Prop ist nicht erforderlich.                                                             |
| Importe von `locales/{locale}/*.json` im Layout         | JSON-Bundles werden nur benötigt, solange eine Inhaltsregel sie liest. Sobald Sie zu `.content.ts`-Dateien migriert sind, können Sie den JSON-Ordner löschen.                                     |

Darüber hinaus **findet Intlayer jede `.content.ts`- und `.content.json`-Datei** in Ihrer Codebase (überall im Projekt, außer in `node_modules` und Build-Ausgaben). Legen Sie `about.content.ts` neben `about/page.tsx`, und sie wird zur Build-Zeit erfasst: ohne Konfiguration, Import, Registrierung oder zentralen Index.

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

<Question title="Ändern sich meine URLs, wenn ich von next-intl zu Intlayer migriere?">

Das ist möglich. Die Middleware und die Navigations-APIs des Adapters folgen `routing.mode` in `intlayer.config.ts`. Der Standard `'prefix-no-default'` entspricht `localePrefix: 'as-needed'`. next-intl verwendet standardmäßig `'always'`, setzen Sie also `mode: 'prefix-all'`, um `/en/about` beizubehalten. Verwenden Sie `'no-prefix'` für `'never'`.

</Question>

<Question title="Warum funktionieren die Locale-Redirects von next-intl nach intlayer init nicht mehr?">

In einer neuen Konfiguration für eine App, die bereits eine i18n-Bibliothek hat, schreibt `intlayer init` `routing.enableProxy: false`. Das `createMiddleware` des Adapters nutzt den Intlayer-Proxy, der dann jeden Request durchreicht. Entfernen Sie die Zeile oder setzen Sie sie auf `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Wie migriere ich lokalisierte Pathnames von next-intl?">

Verschieben Sie sie nach `routing.rewrite`. Der Adapter akzeptiert `pathnames` aus Gründen der API-Kompatibilität, wendet es aber nicht an. Deklarieren Sie jeden übersetzten Pfad mit `nextjsRewrite` aus `intlayer/routing` und verwenden Sie das Segment `[locale]` in Ihren Mustern. Siehe [eigene URL-Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md).

</Question>

<Question title="Behalten Besucher nach einer Migration von next-intl ihre gespeicherte Sprache?">

Standardmäßig nicht. next-intl speichert die Wahl im Cookie `NEXT_LOCALE`, Intlayer liest dagegen `INTLAYER_LOCALE`. Die Middleware des Adapters schreibt weiterhin `NEXT_LOCALE`, um aber vorhandene Cookies zu lesen, nennen Sie es in der Storage-Konfiguration: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Weiterführende Themen

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Intlayer mit Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md)
