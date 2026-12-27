---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Intlayer-Kompatibilitätsadapter für i18n-Bibliotheken"
description: "Migrieren Sie Ihre bestehende i18n-Lösung mit null Reibung zu Intlayer mithilfe von Compat-Adaptern."
keywords:
  - compat
  - migration
  - Internationalisierung
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# Intlayer Compat Adapter

Intlayer bietet **Kompatibilitätsadapter** für die beliebtesten i18n-Bibliotheken, sodass Sie eine große Anwendung migrieren können, ohne sie neu zu schreiben.

Diese Adapter-Pakete stellen die **exakt gleiche öffentliche API** wie Ihre bestehenden i18n-Bibliotheken bereit, delegieren jedoch die gesamte Übersetzungsarbeit zur Laufzeit an Intlayer.

## Funktionsweise

Wenn Sie einen Compat-Adapter verwenden, müssen Sie die Imports Ihrer Anwendung nicht umschreiben oder ändern, wie Sie Ihre Übersetzungs-Hooks und -Komponenten verwenden. Stattdessen aliasieren Intlayers Bundler-Plugins automatisch Ihre bestehenden Imports auf die Intlayer Compat-Pakete.

Zum Beispiel ersetzt ein Entwickler `import { useTranslation } from 'react-i18next'` durch `import { useTranslation } from '@intlayer/react-i18next'` (dies geschieht automatisch über das Bundler-Plugin), und die Anwendung funktioniert weiterhin, wobei Übersetzungen nun aus Intlayer-Wörterbüchern bereitgestellt werden. Die Schlüssel werden auch anhand Ihrer Intlayer-Wörterbücher typisiert, wenn Sie aus dem Paket `@intlayer/*` importieren: TypeScript folgt dem Bundler-Alias nicht.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

## Verfügbare Compat-Adapter

Wählen Sie Ihre bestehende Bibliothek unten aus, um zu sehen, wie Sie nahtlos migrieren können:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)

Die Schritt-für-Schritt-Leitfäden sind in der [Migrationsübersicht](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration.md) aufgeführt.

## Häufig gestellte Fragen

<FAQ>

<Question title="Funktionieren die Compat-Adapter von Intlayer nur mit Vite?">

Nein. `next-intl` und `next-i18next` bringen ein Next.js-Plugin mit, `@nuxtjs/i18n` wird durch ein Nuxt-Modul ersetzt, und `ngx-translate` hat neben dem Vite-Plugin ein esbuild-Plugin für die Angular CLI. Andernorts können Sie die Imports auf das Package `@intlayer/*` umbenennen und das Intlayer-Plugin Ihres Bundlers hinzufügen, wie in den [Migrationsleitfäden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration.md) beschrieben. Für Astro exportiert `astro-intlayer/compat` eine Integration pro Adapter.

</Question>

<Question title="Was ist der Unterschied zwischen einem Compat-Adapter und einer vollständigen Migration zu Intlayer?">

Ein Compat-Adapter behält Ihre aktuellen Aufrufe wie `t()` oder `<FormattedMessage>` bei und bedient sie aus Intlayer-Dictionaries. Eine vollständige Migration ersetzt diese Aufrufe durch `useIntlayer` und verschiebt die Inhalte in `.content.ts`-Dateien neben Ihren Komponenten. Sie können mit dem Adapter beginnen und eine Komponente nach der anderen umstellen.

</Question>

<Question title="Muss ich meine JSON-Übersetzungsdateien konvertieren, um einen Compat-Adapter zu nutzen?">

Nein. Eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) richtet Intlayer auf Ihre vorhandenen Nachrichtendateien und deklariert deren `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` oder `po`. Intlayer kompiliert sie zur Build-Zeit in Dictionaries, sodass Ihre Übersetzer weiter in denselben Dateien arbeiten können.

</Question>

</FAQ>
