---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar de Svelte I18n a Intlayer"
description: "Aprende cómo migrar tu aplicación Svelte desde svelte-i18n a Intlayer usando el adaptador de compatibilidad."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Migrar de Svelte I18n a Intlayer

Mover tu aplicación Svelte desde `svelte-i18n` a Intlayer toma solo un momento usando el adaptador de compatibilidad.

## Qué hacer

Ejecuta el comando init en tu proyecto:

```bash
npx intlayer init --interactive
```

Esto genera `intlayer.config.ts`. Luego añade `svelteI18n()` de `@intlayer/svelte-i18n/plugin` a tus plugins de SvelteKit / Vite: crea el alias de `svelte-i18n` a `@intlayer/svelte-i18n`. En la regla de contenido, define `format: "icu"`: `init` escribe actualmente `i18next`, que imprime `{name}` como texto plano.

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

Con Astro, usa la integración de `astro-intlayer/compat`. Sustituye a `intlayer()` y al plugin de Vite, y tus imports de `svelte-i18n` quedan tal cual:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Qué hace bajo el capó

svelte-i18n se basa en stores (`$_`, `$t`, `$format`, etc.) y en ICU MessageFormat.

Bajo el capó:

- **Stores:** `@intlayer/svelte-i18n` los reimplementa. `$_` es un store derivado de la locale actual que devuelve un resolver de Intlayer.
- **Claves:** En una clave plana como `$_('home.title')`, el primer segmento da nombre al diccionario de Intlayer.
- **Sintaxis ICU:** La analiza el resolver ICU compartido, como `intl-messageformat`.
- **Formateadores:** `$date`, `$time` y `$number` usan instancias en caché de `Intl.DateTimeFormat` / `Intl.NumberFormat` y respetan tus formatos con nombre.
- **Análisis Babel/SWC:** El analizador de Intlayer lee las llamadas a los stores (`$_`) en tus archivos `.svelte` en tiempo de compilación para saber qué diccionarios y campos usas.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

Para una configuración paso a paso, lee la [guía de migración de svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_svelte-i18n_to_intlayer.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar mis archivos JSON de svelte-i18n con Intlayer?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "icu"`, ya que svelte-i18n usa ICU MessageFormat. Intlayer lee los archivos en tiempo de build. Con un archivo por namespace, `$_('home.title')` lee `title` de `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="¿`addMessages`, `register` y `waitLocale` siguen funcionando con Intlayer?">

Sí, para los mensajes que mantienes fuera de Intlayer, como catálogos obtenidos en tiempo de ejecución. `addMessages()` compila su sintaxis ICU, `register()` los carga de forma asíncrona y `waitLocale()` se resuelve cuando terminan los loaders. Los diccionarios de Intlayer no necesitan ninguna de estas llamadas, y `$isLoading` siempre es `false`.

</Question>

<Question title="¿Qué muestra `$_` cuando falta una traducción?">

Sigue el orden de svelte-i18n: el idioma solicitado, luego el `fallbackLocale` pasado a `init()`, luego tu callback `handleMissingMessage`, luego el valor `default` de la llamada y, por último, el propio id. Ver `home.title` en pantalla suele significar que ningún diccionario `home` tiene un campo `title`.

</Question>

</FAQ>
