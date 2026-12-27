---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: adaptador de compatibilidad para vue-i18n"
description: "Conserva tu código de vue-i18n y sírvelo con Intlayer: instala @intlayer/vue-i18n, redirige los imports y descubre qué cambia el adaptador internamente."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# @intlayer/vue-i18n: adaptador de compatibilidad para vue-i18n

Si tu aplicación usa `vue-i18n`, el adaptador de compatibilidad replica su API, así que puedes pasar a Intlayer sin reescribir tus componentes ni tus hooks de traducción.

## Qué hacer

Para comenzar, simplemente ejecuta el comando de inicialización en tu proyecto:

```bash
npx intlayer init --interactive
```

Esto crea `intlayer.config.ts`. Después, añade el plugin de Intlayer a tu configuración de Vite para redirigir las importaciones de `vue-i18n`, y conserva `createI18n()` y `app.use(i18n)`: registran `$t`, `<i18n-t>` y `v-t`.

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

Con Astro, usa la integración de `astro-intlayer/compat`. Sustituye a `intlayer()` y al plugin de Vite, y tus imports de `vue-i18n` quedan tal cual:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Qué hace bajo el capó

El `vueI18n()` inyecta un alias de módulo en tu empaquetador. Cualquier importación de `vue-i18n` en tu base de código será transparentemente redireccionada a `@intlayer/vue-i18n`.

**Bajo el capó, el adaptador maneja la sintaxis compleja de `vue-i18n` nativamente:**

- **Interpolación y plurales:** Resuelve interpolaciones `{name}` y lista `{0}`. Los plurales de tubería (`"car | cars"`) se convierten en nodos de enumeración/plural de Intlayer basados en semántica posicional.
- **Formatos:** Funciones como `d()` y `n()` envuelven `Intl` bajo el capó, honrando los `datetimeFormats` y `numberFormats` definidos en tus opciones.
- **Estado global y local:** `global.locale` se asigna a una `WritableComputedRef` respaldada por el cliente de Intlayer, por lo que la reactividad se comporta exactamente como se esperaba (p. ej. `locale.value = 'fr'`).
- **Directivas:** La directiva `v-t` se registra y funciona normalmente.

Tu aplicación se renderiza como antes, con el contenido de tus diccionarios de Intlayer, un bundle mejor optimizado e integración con Studio. Las claves se comprueban con tipos cuando importas `useI18n` desde `@intlayer/vue-i18n` y pasas un `namespace`.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar mis archivos JSON de idioma de vue-i18n con Intlayer?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "vue-i18n"`, que interpreta los placeholders `{name}` y los plurales con pipe. Intlayer lee los archivos en tiempo de build y los vigila en desarrollo.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="¿Qué pasa con la opción `messages` de `createI18n()`?">

El adaptador todavía la lee como fallback de búsqueda, así que una aplicación migrada a medias sigue renderizando. Esos imports de JSON permanecen en tu bundle, así que quítalos cuando tus diccionarios cubran las mismas claves. Los setters en tiempo de ejecución como `setLocaleMessage()` y `mergeLocaleMessage()` solo muestran una advertencia, porque los diccionarios se compilan en tiempo de build.

</Question>

<Question title="¿La Legacy API (`$t`, `this.$i18n`) funciona con `@intlayer/vue-i18n`?">

Sí. `app.use(i18n)` registra `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` y `$i18n` en la aplicación, además de los componentes `<i18n-t>`, `<i18n-n>` e `<i18n-d>` y la directiva `v-t`. Al asignar `this.$i18n.locale` se cambia el idioma a través del cliente de Intlayer, así que ambas API comparten un único idioma activo.

</Question>

</FAQ>
