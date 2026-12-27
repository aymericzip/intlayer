---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Von svelte-i18n zu Intlayer migrieren"
description: "Migriere eine Svelte- oder SvelteKit-App Schritt für Schritt von svelte-i18n zu Intlayer. Die Stores $_, $date und $number funktionieren mit dem Compat Adapter @intlayer/svelte-i18n weiter."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Von svelte-i18n zu Intlayer migrieren

## Warum von svelte-i18n zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Intlayer liefert nur die Dictionaries aus, die jede Seite nutzt, keine kompletten Locale-Dateien. Die native Library `svelte-intlayer` wiegt **3,8 KiB** gzipped, gegenüber 16,6 KiB bei `svelte-i18n`. In derselben App mit 10 Seiten und 10 Sprachen lädt eine Seite **42,7 KB** JavaScript statt 55,9 KB beim gescopten dynamischen Laden und 62,2 KB statt 106,3 KB beim statischen Laden ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/svelte.md)). Diese Werte messen das native `svelte-intlayer`, nicht den Compat-Adapter.

![Bibliotheksgröße, gemessen mit Svelte, gzip: 3,8 KiB für svelte-intlayer, 16,6 KiB für svelte-i18n, 1,8 KiB für paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Wartbarkeit">

Die Dictionaries sind **typisiert**: Mit `useIntlayer` ist ein falscher Key oder ein falsches Feld ein TypeScript-Fehler. `$_`-IDs bleiben einfache Strings. Inhalte können neben den Komponenten liegen, die sie verwenden.

</Accordion>
<Accordion header="KI-Agent">

Co-lokalisierter Content **reduziert den nötigen Kontext** für LLMs. Intlayer liefert eine **CLI** zum Prüfen fehlender Übersetzungen, einen **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**, einen **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)** und **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**.

</Accordion>
<Accordion header="Automatisierung">

Übersetze fehlende Nachrichten in deiner CI/CD-Pipeline mit dem LLM deiner Wahl oder im Hintergrund mit der [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md).

</Accordion>
<Accordion header="Skalieren mit Nicht-Entwicklern">

Intlayer bietet einen selbst gehosteten **[visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)** und **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)**, damit Übersetzer und Texter Inhalte in Echtzeit bearbeiten können.

</Accordion>
</AccordionGroup>

> Um zu verstehen, woher diese Bibliotheken kommen, lies [die Geschichte von JavaScript-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md).

## Migrationsstrategien

1. **Compat Adapter (empfohlen für bestehende Apps)**: Installiere `@intlayer/svelte-i18n`. Er stellt dieselbe API wie `svelte-i18n` bereit (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) und liefert die Nachrichten aus Intlayer-Dictionaries. ICU MessageFormat funktioniert wie bisher.
2. **Vollständige Migration**: Ersetze svelte-i18n-Stores schrittweise durch `useIntlayer` aus `svelte-intlayer` und `.content.ts`-Dateien neben deinen Komponenten.

## Inhaltsverzeichnis

<TOC/>

## Schnelle Migration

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

Er erkennt `svelte-i18n` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/svelte-i18n`
- verschiebt `svelte-i18n` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- fügt `svelteI18n()` zu `vite.config.ts` hinzu
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien und fahren Sie mit Schritt 5 fort. Setzen Sie in der Content-Regel `format: "icu"`: `init` schreibt derzeit `i18next`, wodurch `{name}` als reiner Text ausgegeben wird.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Pakete und den Kompatibilitätsadapter:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Lass `svelte-i18n` installiert (`devDependencies` genügt): Unveränderte `svelte-i18n`-Imports beziehen ihre TypeScript-Typen daraus.

</Step>
<Step number={3} title="Intlayer konfigurieren">

Verweisen Sie eine Inhaltsregel auf Ihre vorhandenen Übersetzungsdateien. Bei einer Datei pro Namespace (`src/locales/en/home.json`) wird jede Datei zu einem Wörterbuch:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` wird zum Feld `title` des Dictionarys `home` aufgelöst. Wenn du eine einzige Datei pro Locale (`src/locales/en.json`) mit verschachtelten Namespaces nutzt, verwende stattdessen `content: ({ locale }) => \`./src/locales/${locale}.json\``: Jeder Top-Level-Key wird zu einem Dictionary.

</Step>
<Step number={4} title="Das Vite-Plugin hinzufügen">

`svelteI18n()` führt den Intlayer-Build aus und setzt einen Alias von `svelte-i18n` auf `@intlayer/svelte-i18n`, ohne Änderungen an deinen Quelldateien.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Für SvelteKit füge `svelteI18n()` nach `sveltekit()` im selben `plugins`-Array hinzu.

</Step>
<Step number={5} title="Das i18n-Setup vereinfachen">

Behalte `init()`, entferne aber `register()` und `addMessages()`: Die Nachrichten kommen aus Intlayer-Dictionaries.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Deine Komponenten funktionieren unverändert weiter:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

`$locale = 'fr'` wechselt die Sprache sowohl für die svelte-i18n-Stores als auch für `useIntlayer`.

## Vollständige Migration

<Steps>
<Step number={6} title="Explizites Umbenennen der Imports (optional)" isOptional={true}>

Das Vite-Plugin übernimmt das Aliasing bereits. Um die Abhängigkeit explizit zu machen:

| Vorher                                       | Nachher                                                |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Content in .content.ts-Dateien verschieben" isOptional={true}>

Neue Komponenten können nativen Intlayer-Content nutzen, parallel zu bestehenden svelte-i18n-Aufrufen:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="KI-gestützte Übersetzung aktivieren" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Ergänzte Übersetzungen werden in deine JSON-Dateien zurückgeschrieben. Siehe die [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) für die KI-Konfiguration.

</Step>
</Steps>

## Was du nach der Migration löschen kannst

| Datei / Muster                             | Warum es nicht mehr benötigt wird                              |
| ------------------------------------------ | -------------------------------------------------------------- |
| Aufrufe von `register()` / `addMessages()` | Die Dictionaries werden von Intlayer kompiliert und geladen.   |
| `waitLocale()` vor dem Rendern             | Die Nachrichten sind verfügbar, sobald die Locale gesetzt ist. |

## TypeScript konfigurieren

Nimm die generierten Typen in deine `tsconfig.json` auf:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git-Konfiguration

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich weiterhin Nachrichten zur Laufzeit mit register() von svelte-i18n laden?">

Ja. Der Adapter behält `register()`, `addMessages()` und `waitLocale()` für Kataloge, die außerhalb von Intlayer liegen, etwa Nachrichten aus Ihrer eigenen API. Nachrichten aus den Dateien Ihrer Content Rule brauchen nichts davon, entfernen Sie also die Loader, die diese Dateien importiert haben.

</Question>

<Question title="Wie wechsle ich in Svelte von einer einzigen en.json-Datei zu Inhalten pro Komponente?">

Beginnen Sie mit ``content: ({ locale }) => `./src/locales/${locale}.json` ``, sodass jeder Key der ersten Ebene zu einem Dictionary wird und die `$_`-Aufrufe gleich bleiben. Verschieben Sie dann einen Key nach dem anderen in eine `.content.ts`-Datei neben seiner Komponente, lesen Sie ihn mit `useIntlayer` aus `svelte-intlayer` und löschen Sie den Key aus jeder JSON-Datei.

</Question>

</FAQ>

## Go Further

- [svelte-i18n Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)
- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Intlayer mit Vite und Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+svelte.md)
- [Intlayer mit SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_svelte_kit.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
