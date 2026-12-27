---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: Kompatibilitätsadapter für @nuxtjs/i18n"
description: "Behalten Sie Ihren @nuxtjs/i18n-Code und liefern Sie ihn mit Intlayer aus: @intlayer/nuxtjs-i18n installieren, Imports umleiten und sehen, was der Adapter intern ändert."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: Kompatibilitätsadapter für @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` ist ein Nuxt-Modul, das `@nuxtjs/i18n` ersetzt, um Ihre App auf Intlayer umzustellen.

## Was zu tun ist

Um das Projekt zu initialisieren, führen Sie aus:

```bash
npx intlayer init --interactive
```

Dadurch wird `intlayer.config.ts` erstellt. Ersetzen Sie dann `@nuxtjs/i18n` im `modules`-Array von `nuxt.config.ts` durch `@intlayer/nuxtjs-i18n`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## Was im Hintergrund geschieht

`@nuxtjs/i18n` umhüllt `vue-i18n` und stellt Nuxt-spezifische Routing-Composables bereit (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Übersetzungen:** Der Composer von `@intlayer/vue-i18n` übernimmt sie (`vue-i18n`-Formate, Pipe-Plurale, Reaktivität). Das Modul auto-importiert `useI18n()` und setzt einen Alias für `#i18n`, aber nicht für `vue-i18n`: Benennen Sie diese Importe in `@intlayer/vue-i18n` um.
- **Routing:** Spiegelt die Routing-Composables mithilfe der lokalisierten URL-Helfer von Intlayer.
- **Konfiguration:** Locales, Standard-Locale und Routing kommen aus `intlayer.config.ts`; ein verbliebener `i18n`-Schlüssel in `nuxt.config.ts` wird ignoriert.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie entsprechen die Strategien von `@nuxtjs/i18n` den Routing-Modi von Intlayer?">

Setzen Sie anstelle von `strategy` die Option `routing.mode` in `intlayer.config.ts`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

Intlayer bietet außerdem einen Modus `search-params`, den der Adapter als `no_prefix` meldet.

</Question>

<Question title="Funktioniert `defineI18nRoute` noch für lokalisierte Seitenpfade?">

Der Aufruf kompiliert, bewirkt aber nichts, vorhandene Seiten brechen also nicht. Deklarieren Sie lokalisierte Pfade in der Einstellung `routing.rewrite` von `intlayer.config.ts`, beschrieben unter [eigene URL-Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/custom_url_rewrites.md). Auch `useSetI18nParams()` ist ein No-op, und über `i18n.config.ts` definierte Nachrichtenkataloge werden nie geladen.

</Question>

<Question title="Kann ich meine `locales/*.json`-Dateien in Nuxt mit Intlayer behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "vue-i18n"` und einem Pfad wie `./locales/${locale}.json`. Intlayer kompiliert die Dateien zur Build-Zeit in Dictionaries und überwacht sie in der Entwicklung. Lazy-Loading-Einträge im Key `i18n` von `nuxt.config.ts` werden nicht mehr gelesen, die Regel ersetzt sie also.

</Question>

</FAQ>
