---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migration von Svelte I18n zu Intlayer"
description: "Erfahren Sie, wie Sie Ihre Svelte-Anwendung von svelte-i18n zu Intlayer mithilfe des Compat-Adapters migrieren."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `svelteI18n()` umbenannt"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# Migration von Svelte I18n zu Intlayer

Das Verschieben Ihrer Svelte-Anwendung von `svelte-i18n` zu Intlayer dauert mit dem Compat-Adapter nur einen Moment.

## Was zu tun ist

Führen Sie den init-Befehl in Ihrem Projekt aus:

```bash
npx intlayer init --interactive
```

Dies erzeugt `intlayer.config.ts`. Fügen Sie dann `svelteI18n()` aus `@intlayer/svelte-i18n/plugin` zu Ihren SvelteKit-/Vite-Plugins hinzu: Es leitet `svelte-i18n` per Alias auf `@intlayer/svelte-i18n` um. Setzen Sie in der Content-Regel `format: "icu"`: `init` schreibt derzeit `i18next`, wodurch `{name}` als reiner Text ausgegeben wird.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Verwenden Sie mit Astro die Integration aus `astro-intlayer/compat`. Sie ersetzt `intlayer()` und das Vite-Plugin, und Ihre `svelte-i18n`-Imports bleiben unverändert:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Was im Hintergrund geschieht

svelte-i18n basiert auf Stores (`$_`, `$t`, `$format` usw.) und ICU MessageFormat.

Im Hintergrund:

- **Stores:** `@intlayer/svelte-i18n` implementiert sie neu. `$_` ist ein von der aktuellen Locale abgeleiteter Store, der einen Intlayer-Resolver zurückgibt.
- **Schlüssel:** Bei einem flachen Schlüssel wie `$_('home.title')` benennt das erste Segment das Intlayer-Wörterbuch.
- **ICU-Syntax:** Der gemeinsame ICU-Resolver parst sie, wie `intl-messageformat`.
- **Formatter:** `$date`, `$time` und `$number` nutzen gecachte `Intl.DateTimeFormat`-/`Intl.NumberFormat`-Instanzen und berücksichtigen Ihre benannten Formate.
- **Babel/SWC-Analyse:** Der Intlayer-Analyzer liest zur Build-Zeit die Store-Aufrufe (`$_`) in Ihren `.svelte`-Dateien, um zu wissen, welche Wörterbücher und Felder Sie verwenden.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [svelte-i18n-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_svelte-i18n_to_intlayer.md).

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich meine JSON-Dateien von svelte-i18n mit Intlayer behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "icu"`, da svelte-i18n ICU MessageFormat verwendet. Intlayer liest die Dateien zur Build-Zeit. Bei einer Datei pro Namespace liest `$_('home.title')` das Feld `title` aus `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="Funktionieren `addMessages`, `register` und `waitLocale` mit Intlayer noch?">

Ja, für Nachrichten, die Sie außerhalb von Intlayer halten, etwa zur Laufzeit abgerufene Kataloge. `addMessages()` kompiliert deren ICU-Syntax, `register()` lädt sie asynchron, und `waitLocale()` wird aufgelöst, sobald die Loader fertig sind. Intlayer-Dictionaries brauchen keinen dieser Aufrufe, und `$isLoading` ist immer `false`.

</Question>

<Question title="Was zeigt `$_` an, wenn eine Übersetzung fehlt?">

Es folgt der Reihenfolge von svelte-i18n: die angeforderte Locale, dann die an `init()` übergebene `fallbackLocale`, dann Ihr Callback `handleMissingMessage`, dann der Wert `default` des Aufrufs und schließlich die id selbst. Sehen Sie `home.title` auf dem Bildschirm, hat meist kein Dictionary `home` ein Feld `title`.

</Question>

</FAQ>
