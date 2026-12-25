---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## Was im Hintergrund geschieht

Lingui verwendet Makros (wie `` t`Hello ${name}` `` und `<Trans>`), die in Laufzeitaufrufe wie `i18n._(id, values)` kompiliert werden.

Im Hintergrund:

- **Makros:** Sie werden wie bisher kompiliert, Ihr Quellcode ändert sich also nicht.
- **Laufzeitübersetzung:** Das per Alias ersetzte `i18n._()` liest Intlayer-Wörterbücher, die eine [Content-Regel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) aus Ihren Katalogen erzeugt. Verwenden Sie explizite Message-IDs: Aus dem Quelltext erzeugte IDs werden nicht in den Katalogen aufgelöst.
- **ICU-Fähigkeiten:** Intlayers ICU-Parser verarbeitet Plural, Select und die anderen ICU-Varianten mit derselben Ausgabe.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [Lingui-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_lingui_to_intlayer.md).
