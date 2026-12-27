---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Von react-intl (FormatJS) zu Intlayer migrieren"
description: "Migriere eine React-App Schritt für Schritt von react-intl zu Intlayer. useIntl, FormattedMessage und alle Formatted*-Komponenten funktionieren mit dem Compat Adapter @intlayer/react-intl weiter."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Von react-intl (FormatJS) zu Intlayer migrieren

## Warum von react-intl zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Mit react-intl werden alle Nachrichten der Locale an `IntlProvider` übergeben, sodass jede Seite den gesamten Katalog mitbringt. Intlayer lädt nur die Inhalte, die jede Seite braucht. In einer TanStack-Start-App (React) mit 10 Seiten und 10 Sprachen lädt eine Seite im statischen Modus mit `react-intlayer` **135,0 KB** JavaScript (gzip), gegenüber 196,7 KB mit `react-intl` und 117,3 KB ohne i18n-Library. Mit nach Seite und Sprache aufgeteiltem Content schrumpft der Abstand auf 127,8 gegenüber 132,9 KB ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)). Die Zahlen gelten für die native `react-intlayer`-API (Schritt 7). Der Adapter `@intlayer/react-intl` wurde nicht gemessen, und die für andere Libraries gemessenen Adapter (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) erreichen diese Werte nicht.

![Pro Seite heruntergeladenes JavaScript mit 13 i18n-Setups für TanStack Start, static und scoped dynamic: von 120,8 KB mit lingo.dev bis 199,3 KB mit @intlayer/use-intl, gegenüber 117,3 KB ohne i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Wartbarkeit">

Message-IDs sind anhand Ihrer Dictionaries **typisiert**, sobald Sie aus `@intlayer/react-intl` importieren (Schritt 6): Ungültige IDs scheitern an der Typprüfung. Content kann neben den Komponenten liegen, die ihn verwenden.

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

1. **Compat Adapter (empfohlen für bestehende Apps)**: Installiere `@intlayer/react-intl`. Er stellt dieselbe API wie `react-intl` bereit (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) und liefert die Nachrichten aus Intlayer-Dictionaries. ICU MessageFormat, Plurale, Selects und Rich-Text-Tags funktionieren wie bisher.
2. **Vollständige Migration**: Ersetze react-intl-Aufrufe schrittweise durch `useIntlayer` und `.content.ts`-Dateien neben deinen Komponenten.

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

Er erkennt `react-intl` und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/react-intl`
- verschiebt `react-intl` in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- fügt `reactIntl()` zu `vite.config.ts` hinzu
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien und fahren Sie mit Schritt 5 fort.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Pakete und den Kompatibilitätsadapter:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Lassen Sie `react-intl` installiert: Der Adapter führt es als Peer Dependency und nutzt dessen Typen (`devDependencies` genügt).

</Step>
<Step number={3} title="Intlayer konfigurieren">

Verweisen Sie eine Inhaltsregel auf Ihre vorhandenen Nachrichtendateien. react-intl-Kataloge sind flache Maps mit Punkt-Ids:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → Wörterbuch `home`, Schlüssel `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Das erste Segment jeder ID (`home`) wird zu einem Intlayer-Dictionary, sodass jede Seite nur die Dictionaries lädt, die sie nutzt. Wenn Intlayer Übersetzungen zurückschreibt, behält die Datei ihre flache Struktur.

</Step>
<Step number={4} title="Das Vite-Plugin hinzufügen">

`reactIntl()` führt den Intlayer-Build aus und setzt einen Alias von `react-intl` auf `@intlayer/react-intl`, ohne Änderungen an deinen Quelldateien.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Du nutzt einen anderen Bundler? Benenne die Imports in `@intlayer/react-intl` um (siehe Schritt 6) und verwende das Intlayer-Plugin für deinen Bundler, zum Beispiel `withIntlayer` aus `next-intlayer/server` für Next.js.

</Step>
<Step number={5} title="Keine Nachrichten mehr an IntlProvider übergeben">

`IntlProvider` funktioniert weiter, aber die Nachrichten werden jetzt von Intlayer geladen. Entferne die Prop `messages` und den Katalog-Import:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Wird `messages` weiterhin übergeben, wird es ignoriert und im Development eine Warnung ausgegeben.

</Step>
</Steps>

Ihre Komponenten funktionieren unverändert weiter (zu typisierten IDs siehe Schritt 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Vollständige Migration

<Steps>
<Step number={6} title="Explizites Umbenennen der Imports (optional)" isOptional={true}>

Das Vite-Plugin übernimmt das Aliasing bereits. Benennen Sie die Imports um, um die Abhängigkeit explizit zu machen und Message-IDs anhand Ihrer Dictionaries zu typisieren:

| Vorher                                          | Nachher                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Content in .content.ts-Dateien verschieben" isOptional={true}>

Neue Komponenten können nativen Intlayer-Content nutzen, parallel zu bestehenden react-intl-Aufrufen:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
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

| Datei / Muster                               | Warum es nicht mehr benötigt wird                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| Prop `messages` und Laden des Katalogs       | Die Dictionaries werden von Intlayer kompiliert und geladen.                        |
| Schritt `formatjs compile`                   | Intlayer parst ICU-Nachrichten direkt aus den JSON-Dateien.                         |
| ID-Generierung durch `babel-plugin-formatjs` | Verwende explizite IDs mit Punkten, damit jede ID einem Dictionary zugeordnet wird. |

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

<Question title="Warum fehlen meine react-intl-Nachrichten nach der Migration zu Intlayer?">

Prüfen Sie die Message-ids. Das erste durch Punkt getrennte Segment einer id benennt das Dictionary, `home.title` liest also `title` in `home`. Von `babel-plugin-formatjs` generierte ids sind Hashes, die zu keinem Eintrag in Ihren Katalogen passen. Geben Sie jeder Nachricht eine explizite id mit Punkten. Eine fehlende Nachricht fällt auf `defaultMessage` und dann auf die id zurück.

</Question>

<Question title="Kann ich in einem Next.js- oder Webpack-Projekt von react-intl migrieren?">

Ja, mit einem zusätzlichen Schritt. `reactIntl()` deckt nur Vite ab. Benennen Sie andernorts die Imports von `react-intl` in `@intlayer/react-intl` um und fügen Sie das Intlayer-Plugin Ihres Bundlers hinzu, um die Dictionaries zu bauen, etwa `withIntlayer` aus `next-intlayer/server` für Next.js.

</Question>

<Question title="Sollte ich IntlProvider nach der Migration von react-intl behalten?">

Ja. `IntlProvider` liefert den Komponenten weiterhin Locale und Formatierungseinstellungen, übergeben Sie also weiter `locale` und `defaultLocale`. Nur die Prop `messages` entfällt: Intlayer lädt Nachrichten aus seinen Dictionaries, ignoriert die Prop und warnt in der Entwicklung. Sie können dann den Code löschen, der pro Locale einen Katalog importiert hat.

</Question>

</FAQ>

## Go Further

- [react-intl Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md)
- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Intlayer mit Vite und React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [Migration von react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
