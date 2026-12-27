---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: Kompatibilitätsadapter für react-i18next"
description: "Behalten Sie Ihren react-i18next-Code und liefern Sie ihn mit Intlayer aus: @intlayer/react-i18next installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `reactI18next()` umbenannt"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/react-i18next: Kompatibilitätsadapter für react-i18next

Für ein vollständiges und detailliertes Schritt-für-Schritt-Tutorial lesen Sie bitte unsere vollständige [react-i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md).

- [react-i18next Migrationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_react-i18next_to_intlayer.md)

Die Verwendung des Compat-Adapters von Intlayer ermöglicht Ihnen die Migration von `react-i18next` ohne Änderungen an den Imports Ihres Quellcodes.

## Was zu tun ist

Um das Projekt zu initialisieren, führen Sie aus:

```bash
npx intlayer init --interactive
```

Während der Initialisierung installiert Intlayer `@intlayer/react-i18next` und erstellt `intlayer.config.ts`. Wenden Sie in Ihrem Bundler (wie Vite) das Intlayer-Plugin an:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Verwenden Sie mit Astro die Integration aus `astro-intlayer/compat`. Sie ersetzt `intlayer()` und das Vite-Plugin, und Ihre `react-i18next`-Imports bleiben unverändert:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Was im Hintergrund geschieht

Das `reactI18next()` umhüllt das Kern-`vite-intlayer`-Plugin und injiziert Auflösungs-Aliase für `react-i18next` und `i18next`, die sie zu `@intlayer/react-i18next` und `@intlayer/i18next` weiterleiten.

- **`useTranslation` & `withTranslation`:** Auf Basis von Intlayers nativen Hooks neu geschrieben, mit TypeScript-Vervollständigung für Ihre Wörterbuchschlüssel. Unterstützt Namespaces (z.B. `t('namespace:key')`) und das `fallbackNS` der mit `initReactI18next` registrierten i18next-Instanz. Auch Schlüssel aus den Namespaces, die in `CustomTypeOptions['fallbackNS']` von i18next deklariert sind, bestehen die Typprüfung. Interpolierte Werte werden nicht HTML-escaped, da React gerenderten Text selbst escaped.
- **Plurale & Kontext:** Behandelt i18nexts suffixbasierte Pluralisierung (`key_one`, `key_other`) mithilfe nativer `Intl.PluralRules` und Kontextsuffixe (`key_male`).
- **`<Trans>`-Komponente:** Neu implementiert, mit Unterstützung für das `components`-Prop, Objekt- und Array-Formen und nummerierte Tags `<1>...</1>`, die direkt Ihren React-Knoten zugeordnet werden, einschließlich verschachtelter Tags (`<1>a <1>b</1></1>`). Ohne `defaults` dienen die Children als Standardnachricht und, wenn kein `i18nKey` vorhanden ist, als Schlüssel. In `values` übergebene Werte werden als Text gerendert: Markup in einem Wert wird nie zu einem Element, wie bei react-i18next.
- **`i18n`-Instanz:** Löst Schlüssel direkt aus Intlayer auf, ohne große JSON-Dateien abzurufen, was zu deutlich kleineren Bundle-Größen führt. Die Sprache der mit `initReactI18next` registrierten oder an `I18nextProvider` übergebenen Instanz steuert die Komponenten: `init({ lng })` und `i18n.changeLanguage()` wechseln die Locale, und die Locale des Intlayer-Providers (Routing, Speicherung) bleibt damit synchron.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich `initReactI18next` und `I18nextProvider` mit Intlayer behalten?">

Ja. Die Sprache der mit `initReactI18next` registrierten oder an `I18nextProvider` übergebenen Instanz steuert Ihre Komponenten, und `i18n.changeLanguage()` wechselt die Locale. Der Intlayer-Provider wird damit synchron gehalten. Entfernen Sie die Option `resources` und ihre JSON-Imports: Der Adapter ignoriert sie und liest die kompilierten Dictionaries.

</Question>

<Question title="Warum wird mein übersetzter Wert mit `useTranslation` nicht HTML-escaped?">

`useTranslation` und `<Trans>` lassen interpolierte Werte unescaped, weil React den gerenderten Text bereits escaped. Doppeltes Escaping würde also Entities wie `&amp;` auf dem Bildschirm anzeigen. Über `values` an `<Trans>` übergebene Werte werden ebenfalls als Text gerendert, sodass Markup in einem vom Nutzer gelieferten Wert nie zu einem Element wird.

</Question>

<Question title="Brauche ich einen eigenen Vite-Alias für `react-i18next` und `i18next`?">

Nein. `reactI18next()` aus `@intlayer/react-i18next/plugin` fügt beide Aliase hinzu und führt den Intlayer-Build aus, Ihre Imports bleiben also unverändert. TypeScript folgt einem Bundler-Alias nicht: Importieren Sie aus `@intlayer/react-i18next`, wo Keys gegen Ihre Dictionaries geprüft werden sollen.

</Question>

</FAQ>
