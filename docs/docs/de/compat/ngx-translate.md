---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migration von NGX-Translate zu Intlayer"
description: "Erfahren Sie, wie Sie Ihre Angular-Anwendung von ngx-translate zu Intlayer mithilfe des Compat-Adapters migrieren."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Verlauf initialisiert"
author: aymericzip
---

# Migration von NGX-Translate zu Intlayer

Der Compat-Adapter stellt Ihre Angular-Anwendung von `ngx-translate` auf Intlayer um, ohne dass Sie Ihre Templates neu schreiben.

## Was zu tun ist

Beginnen Sie mit der Ausführung von:

```bash
npx intlayer init --interactive
```

Dies erstellt `intlayer.config.ts`. Leiten Sie dann `@ngx-translate/core` auf `@intlayer/ngx-translate` um, mit `ngxTranslateVitePlugin` aus `@intlayer/ngx-translate/plugin` (Vite, Analog) oder mit `@intlayer/ngx-translate/esbuild` (Angular CLI). Ersetzen Sie `TranslateModule.forRoot()` durch `provideTranslateService()`: Der Adapter hat kein `TranslateModule`.

## Was im Hintergrund geschieht

`ngx-translate` verwendet `TranslateService` (`instant`, `get`, `stream`) neben der `{{ 'KEY' | translate:params }}`-Pipe und der `[translate]`-Direktive.

Im Hintergrund:

- **Services:** `TranslateService` kapselt `getIntlayer` und ein Locale-Observable, mit denselben Methoden.
- **Pipes & Direktiven:** Neu geschrieben, sodass sie Intlayer-Wörterbücher lesen.
- **Loader:** Intlayer kompiliert Ihre Wörterbücher zur Build-Zeit (oder lädt sie mit dynamischen Imports), Sie brauchen also keinen HTTP-Loader: Entfernen Sie die Option `loader` und `TranslateHttpLoader`. Ein Loader, den Sie behalten, läuft weiterhin, und seine Übersetzungen haben Vorrang vor den Wörterbüchern.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [ngx-translate-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_ngx-translate_to_intlayer.md).
