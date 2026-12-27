---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin in `ngxTranslate()` umbenannt"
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

Dies erstellt `intlayer.config.ts`. Leiten Sie dann `@ngx-translate/core` auf `@intlayer/ngx-translate` um, mit `ngxTranslate()` aus `@intlayer/ngx-translate/plugin` (Vite, Analog) oder mit `@intlayer/ngx-translate/esbuild` (Angular CLI). Ersetzen Sie `TranslateModule.forRoot()` durch `provideTranslateService()`: Der Adapter hat kein `TranslateModule`.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## Was im Hintergrund geschieht

`ngx-translate` verwendet `TranslateService` (`instant`, `get`, `stream`) neben der `{{ 'KEY' | translate:params }}`-Pipe und der `[translate]`-Direktive.

Im Hintergrund:

- **Services:** `TranslateService` kapselt `getIntlayer` und ein Locale-Observable, mit denselben Methoden.
- **Pipes & Direktiven:** Neu geschrieben, sodass sie Intlayer-Wörterbücher lesen.
- **Loader:** Intlayer kompiliert Ihre Wörterbücher zur Build-Zeit (oder lädt sie mit dynamischen Imports), Sie brauchen also keinen HTTP-Loader: Entfernen Sie die Option `loader` und `TranslateHttpLoader`. Ein Loader, den Sie behalten, läuft weiterhin, und seine Übersetzungen haben Vorrang vor den Wörterbüchern.

> Um zu verstehen, woher diese Bibliotheken kommen, lesen Sie die Geschichte von i18n in JavaScript.

- [Die Geschichte von i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/history_of_i18n.md)

Eine Schritt-für-Schritt-Einrichtung findest du im [ngx-translate-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_ngx-translate_to_intlayer.md).

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann ich meine `i18n/*.json`-Dateien von ngx-translate mit Intlayer behalten?">

Ja. Deklarieren Sie eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) mit `format: "i18next"`, was zu den Platzhaltern `{{name}}` von ngx-translate passt. Fügen Sie bei einer verschachtelten Datei pro Locale `splitKeys: true` hinzu, damit jeder Key der obersten Ebene zu einem Dictionary wird.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="Wechselt `TranslateService.use()` noch die Sprache?">

Ja. `use('fr')` setzt die Intlayer-Locale und löst `onLangChange` aus, sodass Pipes, Directives und `useIntlayer`-Inhalte eine gemeinsame aktive Sprache haben. Mit `provideChildTranslateService()` erstellte Services delegieren `use()` an ihren Parent, was zu lazy geladenen Routen passt.

</Question>

<Question title="Warum gibt die translate-Pipe den Key statt des Textes aus?">

Weder in der aktuellen Sprache noch in den Fallback-Sprachen wurde eine Übersetzung gefunden. Mit Intlayer benennt das erste Segment eines Keys das Dictionary, `'home.title' | translate` braucht also ein Dictionary `home` mit einem Feld `title`. Ein eigener `missingTranslationHandler` erhält diese Keys, was Ihnen hilft, die Lücken während der Migration aufzulisten.

</Question>

</FAQ>
