---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migration von Lingui zu Intlayer"
description: "Erfahren Sie, wie Sie Ihre Anwendung von Lingui zu Intlayer mithilfe des Compat-Adapters migrieren."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Astro-Einrichtung hinzugefügt"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# Migration von Lingui zu Intlayer

Beim Umstieg von Lingui auf Intlayer behalten Sie Ihren Makro-Workflow: Die Makros bleiben, und Intlayers JSON-Kompilierung liefert die Nachrichten.

## Was zu tun ist

Um zu beginnen, initialisieren Sie Intlayer in Ihrem Projekt:

```bash
npx intlayer init --interactive
```

Dies erstellt Ihre `intlayer.config.ts`. Behalten Sie `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` in Ihrem Build, ausgeführt _vor_ dem Intlayer-Compiler. Fügen Sie dann `lingui()` aus `@intlayer/lingui/plugin` zu Ihrer Vite-Konfiguration hinzu: Es leitet `@lingui/core` und `@lingui/react` per Alias auf `@intlayer/lingui` um.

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

### Astro

Verwenden Sie mit Astro die Integration aus `astro-intlayer/compat`. Sie ersetzt `intlayer()` und das Vite-Plugin, und Ihre `@lingui/*`-Imports bleiben unverändert:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Was im Hintergrund geschieht

Lingui verwendet Makros (wie `` t`Hello ${name}` `` und `<Trans>`), die in Laufzeitaufrufe wie `i18n._(id, values)` kompiliert werden.

Im Hintergrund:

- **Makros:** Sie werden wie bisher kompiliert, Ihr Quellcode ändert sich also nicht.
- **Laufzeitübersetzung:** Das per Alias ersetzte `i18n._()` liest Intlayer-Wörterbücher, die eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) aus Ihren Katalogen erzeugt. Verwenden Sie explizite Message-IDs: Aus dem Quelltext erzeugte IDs werden nicht in den Katalogen aufgelöst.
- **ICU-Fähigkeiten:** Intlayers ICU-Parser verarbeitet Plural, Select und die anderen ICU-Varianten mit derselben Ausgabe.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [Lingui-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_lingui_to_intlayer.md).

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich meine `.po`-Kataloge von Lingui mit Intlayer behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "lingui"`. Eine Datei wie `locales/en/messages.po` wird zum Dictionary `messages`, und JSON-Kataloge aus `@lingui/format-json` funktionieren mit derselben Regel.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Funktioniert `i18n.load()` nach dem Wechsel zu `@intlayer/lingui` noch?">

Ja, als Fallback. An `i18n.load()` oder `loadAndActivate()` übergebene Nachrichten werden verwendet, wenn eine id in den kompilierten Dictionaries fehlt, die Vorrang haben. Diese Kataloge werden weiterhin in Ihrem Bundle ausgeliefert, und der Adapter gibt in der Entwicklung eine Warnung aus. Entfernen Sie die Imports also, sobald Ihre Content Rule sie abdeckt.

</Question>

<Question title="Warum zeigt meine App die Quellnachricht statt der Übersetzung?">

Die id wurde nicht gefunden, daher fällt der Adapter auf die in Ihrem Code geschriebene `message` zurück und dann auf die id. Die übliche Ursache ist eine aus dem Quelltext generierte id. Geben Sie jeder Nachricht eine explizite id, die zu Ihrem Katalog passt, etwa `t({ id: "hero.title", message: "Welcome" })` oder `<Trans id="hero.title">`.

</Question>

</FAQ>
