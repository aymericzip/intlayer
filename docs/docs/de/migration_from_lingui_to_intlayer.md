---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Von Lingui zu Intlayer migrieren"
description: "Migriere eine React-App Schritt für Schritt von Lingui zu Intlayer. Deine Lingui-Makros, useLingui und <Trans> funktionieren mit dem Compat Adapter @intlayer/lingui weiter."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Einrichtung der Makros mit `@rolldown/plugin-babel` für `@vitejs/plugin-react` 6. Die Nachrichtendateien mit einer Inhaltsregel statt mit dem Plugin `syncJSON` / `syncPO` lesen"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Von Lingui zu Intlayer migrieren

## Warum von Lingui zu Intlayer migrieren?

<AccordionGroup>
<Accordion header="Bundle-Größe">

Lingui lädt pro Locale einen kompilierten Katalog mit allen Nachrichten der App. Intlayer teilt den Content pro Dictionary auf und liefert nur, was jede Seite nutzt.

In einem statischen TanStack-Start-Build (React) lädt eine Seite mit `react-intlayer` **135,0 KB** JavaScript (gzipped), mit Lingui 181,6 KB. Ist der Content pro Seite und Locale aufgeteilt, ist die Lingui-Seite leichter: 121,8 KB gegenüber 127,8 KB ([Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Wartbarkeit">

Intlayer-Dictionaries sind **vollständig typisiert** und können neben den Komponenten liegen, die sie nutzen. Kein `compile`-Schritt mehr, an den man denken muss: Das Bundler-Plugin baut die Dictionaries, und `.content.ts`-Dateien brauchen auch kein `extract`.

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

1. **Compat Adapter (empfohlen für bestehende Apps)**: Installiere `@intlayer/lingui`. Er stellt dieselbe API wie `@lingui/core` und `@lingui/react` bereit (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) und liefert die Nachrichten aus Intlayer-Dictionaries. Deine Makros (`` t`…` ``, `<Trans>`, `msg`, `plural`) kompilieren genau wie vorher.
2. **Vollständige Migration**: Ersetze Lingui-Aufrufe schrittweise durch `useIntlayer` und `.content.ts`-Dateien neben deinen Komponenten.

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

Er erkennt Lingui und schaltet Intlayer dahinter, ohne Ihre Komponenten zu ändern:

- installiert Intlayer und den Adapter `@intlayer/lingui`
- verschiebt Lingui in die `devDependencies`, da der Adapter seinen Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre vorhandenen Nachrichtendateien zeigt
- lässt den Import des Lingui-Vite-Plugins auf `@intlayer/lingui/plugin` zeigen
- lässt Ihre Routen, Provider und Layouts unverändert

Mit `--interactive` können Sie außerdem optionale Tools hinzufügen: KI-Übersetzung, GitHub-Actions-Workflows, Agent-Skills, MCP-Server, VS-Code-Erweiterung und Studio.

> KI-Agenten und CI-Jobs können keine Prompts beantworten: Führen Sie `npx intlayer init` ohne `--interactive` aus.

Der Befehl überspringt, was bereits eingerichtet ist, und kann daher gefahrlos erneut ausgeführt werden. Alle Optionen und Unterbefehle finden Sie in der [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md).

- [Referenz des Befehls `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)

Wenn Sie `init` ausgeführt haben, sind die Schritte 2 bis 4 erledigt: Prüfen Sie die generierten Dateien, um die schnelle Migration abzuschließen.

</Step>
<Step number={2} title="Intlayer-Pakete installieren">

Installieren Sie die Intlayer-Pakete und den Kompatibilitätsadapter:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Lass `@lingui/core`, `@lingui/react` (≥ 6.3) und dein Makro-Plugin (`@lingui/babel-plugin-lingui-macro` oder `@lingui/swc-plugin`) installiert. Die Makros laufen weiterhin, und die Lingui-Packages liefern die TypeScript-Typen.

</Step>
<Step number={3} title="Intlayer konfigurieren">

Intlayer liest Ihre Lingui-Kataloge als Source of Truth. Beim Standardlayout von Lingui (`src/locales/{locale}/messages.po`) verweisen Sie eine Inhaltsregel darauf:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="JSON-Kataloge verwenden">

Mit `@lingui/format-json` verweisen Sie die Regel auf die JSON-Dateien:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Verwende explizite Nachrichten-IDs (`t({ id: "hero.title", message: "Welcome" })` oder `<Trans id="hero.title">`). Aus dem Quelltext generierte IDs werden nicht gegen die Kataloge aufgelöst.

</Step>
<Step number={4} title="Das Lingui-Vite-Plugin ersetzen">

Ersetze `@lingui/vite-plugin` durch `@intlayer/lingui/plugin`. Das Binding bleibt `lingui()`: Es führt den Intlayer-Build aus und setzt Aliase von `@lingui/core` und `@lingui/react` auf `@intlayer/lingui`, ohne Änderungen an deinen Quelldateien.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Lass das Makro-Plugin im React-Plugin (Babel oder `@lingui/swc-plugin`), damit Makros zu `i18n._()`-Aufrufen kompiliert werden, bevor Intlayer sie auflöst.

`@vitejs/plugin-react` 6 (Vite 8) hat keine `babel`-Option. Führen Sie das Makro-Plugin stattdessen über `@rolldown/plugin-babel` aus:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Das Makro-Plugin liest `lingui.config.js` und schlägt ohne diese Datei fehl: Behalten Sie sie, auch wenn `lingui compile` nicht mehr benötigt wird.

</Step>
</Steps>

Deine Komponenten funktionieren unverändert weiter:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Der Locale-Wechsel läuft weiterhin über `i18n.activate(locale)`, das jeden `useLingui()`-Consumer aktualisiert.

## Vollständige Migration

<Steps>
<Step number={5} title="Laden der Kataloge zur Laufzeit entfernen" isOptional={true}>

Die Nachrichten kommen jetzt aus Intlayer-Dictionaries, die beim Build kompiliert werden. Aufrufe von `i18n.load()` / `i18n.loadAndActivate()` dienen nur noch als Fallback, und `i18n.load()` gibt im Development eine Warnung aus. Ersetze sie durch `i18n.activate(locale)` und entferne den Schritt `lingui compile`. Behalte `lingui extract`, um neue Nachrichten-IDs zu sammeln.

</Step>
<Step number={6} title="Explizites Umbenennen der Imports (optional)" isOptional={true}>

Das Vite-Plugin übernimmt das Aliasing bereits. Um die Abhängigkeit explizit zu machen:

| Vorher                                             | Nachher                                               |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Content in .content.ts-Dateien verschieben" isOptional={true}>

Neue Komponenten können nativen Intlayer-Content nutzen, parallel zu bestehenden Lingui-Aufrufen:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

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

Ergänzte Übersetzungen werden in deine Lingui-Kataloge zurückgeschrieben. Siehe die [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) für die KI-Konfiguration.

</Step>
</Steps>

## Was du nach der Migration löschen kannst

| Datei / Muster                                  | Warum es nicht mehr benötigt wird                            |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `i18n.load()` / dynamische Katalog-Imports      | Die Dictionaries werden von Intlayer kompiliert und geladen. |
| `lingui compile` und kompilierte `.js`-Kataloge | Intlayer baut die Dictionaries direkt aus deinen Katalogen.  |
| `@lingui/vite-plugin`                           | Ersetzt durch `lingui()` aus `@intlayer/lingui/plugin`.      |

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

<Question title="Warum zeigen meine Lingui-Nachrichten nach der Migration zu Intlayer den Quelltext an?">

Meist hat die Nachricht keine explizite id. Von Lingui aus dem Quelltext generierte ids werden nicht gegen die Kataloge aufgelöst, daher fällt der Adapter auf die Quellnachricht zurück. Schreiben Sie `t({ id: "hero.title", message: "Welcome" })` oder `<Trans id="hero.title">` und führen Sie dann `lingui extract` aus, um die Kataloge zu aktualisieren.

</Question>

<Question title="Brauche ich nach der Migration noch lingui extract und lingui compile?">

Behalten Sie `lingui extract`: Es sammelt weiterhin neue Message-ids in Ihren Katalogen. Entfernen Sie `lingui compile`, da Intlayer die Dictionaries direkt aus den PO- oder JSON-Katalogen baut. Behalten Sie auch `lingui.config.js` und das Macro-Plugin, denn Macros müssen weiterhin zu `i18n._()`-Aufrufen kompiliert werden.

</Question>

<Question title="Wie verwende ich @intlayer/lingui mit Vite 8 und @vitejs/plugin-react 6?">

Version 6 von `@vitejs/plugin-react` hat die Option `babel` entfernt. Führen Sie das Lingui-Macro-Plugin also über `@rolldown/plugin-babel` aus und fügen Sie danach `lingui()` aus `@intlayer/lingui/plugin` hinzu:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui Compat Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)
- [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md)
- [Intlayer mit Vite und React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
