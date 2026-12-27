---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: Kompatibilitätsadapter für vue-i18n"
description: "Behalten Sie Ihren vue-i18n-Code und liefern Sie ihn mit Intlayer aus: @intlayer/vue-i18n installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `vueI18n()` umbenannt"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/vue-i18n: Kompatibilitätsadapter für vue-i18n

Wenn Ihre App `vue-i18n` verwendet, bildet der Compat-Adapter dessen API nach, sodass Sie zu Intlayer wechseln können, ohne Komponenten oder Übersetzungs-Hooks neu zu schreiben.

## Was zu tun ist

Um zu beginnen, führen Sie einfach den Initialisierungsbefehl in Ihrem Projekt aus:

```bash
npx intlayer init --interactive
```

Dadurch wird `intlayer.config.ts` erstellt. Fügen Sie dann das Intlayer-Plugin zu Ihrer Vite-Konfiguration hinzu, um die `vue-i18n`-Importe umzuleiten, und behalten Sie `createI18n()` und `app.use(i18n)` bei: Sie registrieren `$t`, `<i18n-t>` und `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Verwenden Sie mit Astro die Integration aus `astro-intlayer/compat`. Sie ersetzt `intlayer()` und das Vite-Plugin, und Ihre `vue-i18n`-Imports bleiben unverändert:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Was im Hintergrund geschieht

Das `vueI18n()` injiziert einen Modul-Alias in Ihren Bundler. Jeder Import von `vue-i18n` in Ihrem Codebase wird transparent zu `@intlayer/vue-i18n` weitergeleitet.

**Im Hintergrund behandelt der Adapter die komplexe `vue-i18n`-Syntax nativ:**

- **Interpolation & Plurale:** Löst `{name}`- und Listen-`{0}`-Interpolationen auf. Pipe-Plurale (`"car | cars"`) werden basierend auf positionaler Semantik in Intlayer-Enumerations-/Plural-Knoten umgewandelt.
- **Formate:** Funktionen wie `d()` und `n()` umhüllen `Intl` im Hintergrund und berücksichtigen die in Ihren Optionen definierten `datetimeFormats` und `numberFormats`.
- **Globaler & lokaler Zustand:** `global.locale` wird einem `WritableComputedRef` zugeordnet, das vom Intlayer-Client unterstützt wird, sodass sich die Reaktivität genau wie erwartet verhält (z.B. `locale.value = 'fr'`).
- **Direktiven:** Die `v-t`-Direktive ist registriert und funktioniert normal.

Ihre App rendert wie zuvor, mit Inhalten aus Ihren Intlayer-Wörterbüchern, besserer Bundle-Optimierung und Studio-Integration. Die Schlüssel werden typgeprüft, sobald Sie `useI18n` aus `@intlayer/vue-i18n` importieren und einen `namespace` übergeben.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich meine JSON-Locale-Dateien von vue-i18n mit Intlayer behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "vue-i18n"`, das `{name}`-Platzhalter und Pipe-Plurale parst. Intlayer liest die Dateien zur Build-Zeit und überwacht sie in der Entwicklung.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Was passiert mit der Option `messages` von `createI18n()`?">

Der Adapter liest sie weiterhin als Lookup-Fallback, sodass eine teilweise migrierte App weiter rendert. Diese JSON-Imports bleiben in Ihrem Bundle, entfernen Sie sie also, sobald Ihre Dictionaries dieselben Keys abdecken. Laufzeit-Setter wie `setLocaleMessage()` und `mergeLocaleMessage()` geben nur eine Warnung aus, weil Dictionaries zur Build-Zeit kompiliert werden.

</Question>

<Question title="Funktioniert die Legacy-API (`$t`, `this.$i18n`) mit `@intlayer/vue-i18n`?">

Ja. `app.use(i18n)` registriert `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` und `$i18n` in der App, dazu die Komponenten `<i18n-t>`, `<i18n-n>` und `<i18n-d>` sowie die Directive `v-t`. Das Setzen von `this.$i18n.locale` ändert die Locale über den Intlayer-Client, sodass beide APIs eine gemeinsame aktive Sprache haben.

</Question>

</FAQ>
