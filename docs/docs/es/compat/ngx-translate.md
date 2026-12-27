---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar de NGX-Translate a Intlayer"
description: "Aprende cómo migrar tu aplicación Angular desde ngx-translate a Intlayer usando el adaptador de compatibilidad."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Migrar de NGX-Translate a Intlayer

El adaptador de compatibilidad pasa tu aplicación Angular de `ngx-translate` a Intlayer sin reescribir tus templates.

## Qué hacer

Comienza ejecutando:

```bash
npx intlayer init --interactive
```

Esto crea `intlayer.config.ts`. Luego crea el alias de `@ngx-translate/core` a `@intlayer/ngx-translate` con `ngxTranslate()` de `@intlayer/ngx-translate/plugin` (Vite, Analog) o con `@intlayer/ngx-translate/esbuild` (Angular CLI). Reemplaza `TranslateModule.forRoot()` por `provideTranslateService()`: el adaptador no tiene `TranslateModule`.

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

## Qué hace bajo el capó

`ngx-translate` utiliza `TranslateService` (`instant`, `get`, `stream`) junto con el pipe `{{ 'KEY' | translate:params }}` y la directiva `[translate]`.

Bajo el capó:

- **Servicios:** `TranslateService` envuelve `getIntlayer` y un observable de locale, con los mismos métodos.
- **Pipes y directivas:** Reescritos para leer los diccionarios de Intlayer.
- **Cargadores:** Intlayer compila tus diccionarios en tiempo de compilación (o los carga con importaciones dinámicas), así que no necesitas ningún cargador HTTP: elimina la opción `loader` y `TranslateHttpLoader`. Un cargador que conserves se sigue ejecutando, y sus traducciones tienen prioridad sobre los diccionarios.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

Para una configuración paso a paso, lee la [guía de migración de ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_ngx-translate_to_intlayer.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar mis archivos `i18n/*.json` de ngx-translate con Intlayer?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "i18next"`, que coincide con los placeholders `{{name}}` de ngx-translate. Con un archivo anidado por idioma, añade `splitKeys: true` para que cada clave de primer nivel se convierta en un diccionario.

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

<Question title="¿`TranslateService.use()` sigue cambiando el idioma?">

Sí. `use('fr')` establece el idioma de Intlayer y emite `onLangChange`, así que las pipes, las directivas y el contenido de `useIntlayer` comparten un único idioma activo. Los servicios creados con `provideChildTranslateService()` delegan `use()` en su padre, lo que encaja con las rutas con lazy loading.

</Question>

<Question title="¿Por qué la pipe translate muestra la clave en lugar del texto?">

No se encontró ninguna traducción en el idioma actual ni en los idiomas de fallback. Con Intlayer, el primer segmento de una clave nombra el diccionario, así que `'home.title' | translate` necesita un diccionario `home` con un campo `title`. Un `missingTranslationHandler` personalizado recibe estas claves, lo que te ayuda a listar los huecos durante la migración.

</Question>

</FAQ>
