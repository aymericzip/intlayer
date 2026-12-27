---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migration von React Intl zu Intlayer"
description: "Erfahren Sie, wie Sie Ihre React-Anwendung von react-intl zu Intlayer mithilfe des Compat-Adapters migrieren."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `reactIntl()` umbenannt"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# Migration von React Intl zu Intlayer

Der Compat-Adapter unterstützt ICU MessageFormat und alle vorhandenen `Formatted*`-Komponenten von `react-intl` (FormatJS), sodass Sie Ihre React-App auf Intlayer umstellen können.

## Was zu tun ist

Beginnen Sie mit der Ausführung des Initialisierungsbefehls in Ihrem Projekt:

```bash
npx intlayer init --interactive
```

Mit Vite fügen Sie `reactIntl()` hinzu: Es leitet `react-intl` beim Build auf `@intlayer/react-intl` um. Bei einem anderen Bundler, etwa mit Next.js, benennen Sie die Importe selbst um und fügen das Intlayer-Plugin Ihres Bundlers hinzu (`withIntlayer` aus `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Verwenden Sie mit Astro die Integration aus `astro-intlayer/compat`. Sie ersetzt `intlayer()` und das Vite-Plugin, und Ihre `react-intl`-Imports bleiben unverändert:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Was im Hintergrund geschieht

Sie behalten Ihren `IntlProvider`, ohne dessen Prop `messages`: Der Build extrahiert die Schlüssel, und die Nachrichten kommen zur Laufzeit aus den Intlayer-Wörterbüchern. Als `react-intl` belassene Importe behalten dessen Typen: Importieren Sie aus `@intlayer/react-intl`, um die Message-IDs zu typisieren.

- **ICU MessageFormat:** Intlayer verwendet den `resolveMessage(..., 'icu')`-Resolver, der die ICU-Pluralisierung, Auswahl, Datums-/Zahlenformatierung und Rich-Text-Tags vollständig nativ unterstützt.
- **Methoden- & JSX-Aufrufer:** `intl.formatMessage({ id: 'a.b' })` und `<FormattedMessage id="a.b">` werden durch die Intlayer-Compiler-Plugins (`@intlayer/babel` / `@intlayer/swc`) identifiziert, wobei flache, gepunktete Schlüssel so konvertiert werden, dass das erste Segment korrekt zum Intlayer-Wörterbuchschlüssel aufgelöst wird.
- **Formatter:** `<FormattedNumber>`, `<FormattedDate>` etc. überbrücken zu den nativen `core/formatters` mithilfe von `Intl`.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [react-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-intl_to_intlayer.md).

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich meine `lang/en.json`-Dateien von react-intl behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "react-intl"`, die auf Dateien wie `./src/lang/${locale}.json` zeigt. Das erste Segment jeder id wird zu einem Intlayer-Dictionary, `home.title` liegt also im Dictionary `home`. Wenn Intlayer Übersetzungen zurückschreibt, behält die Datei ihre flache Struktur.

</Question>

<Question title="Funktioniert `createIntl` mit Intlayer außerhalb von React-Komponenten?">

Ja. `createIntl` aus `@intlayer/react-intl` gibt ein `IntlShape` zurück, das auf den kompilierten Dictionaries basiert und in einer Server-Route oder einem Utility verwendet werden kann. Die Argumente `messages` und `cache` werden akzeptiert, aber nicht genutzt.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Greifen `formats`, `defaultRichTextElements` und `onError` weiterhin?">

Ja. Übergeben Sie sie weiterhin an `IntlProvider` oder `createIntl`, zusammen mit `timeZone`: Sie gelten für jede Nachricht und jeden Formatter. `messages` und `onWarn` werden aus Gründen der API-Kompatibilität akzeptiert und tun nichts, da Intlayer Nachrichten aus eigenen Dictionaries lädt. Entfernen Sie die JSON-Imports, mit denen Sie `messages` befüllt haben, damit sie nicht im Bundle landen.

</Question>

</FAQ>
