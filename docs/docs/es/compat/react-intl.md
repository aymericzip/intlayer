---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar de React Intl a Intlayer"
description: "Aprende cómo migrar tu aplicación React desde react-intl a Intlayer usando el adaptador de compatibilidad."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Migrar de React Intl a Intlayer

El adaptador de compatibilidad gestiona ICU MessageFormat y todos los componentes `Formatted*` de `react-intl` (FormatJS), para que puedas pasar tu aplicación React a Intlayer.

## Qué hacer

Comienza ejecutando el comando de inicialización en tu proyecto:

```bash
npx intlayer init --interactive
```

Con Vite, añade `reactIntl()`: redirige `react-intl` a `@intlayer/react-intl` en el build. Con otro bundler, por ejemplo con Next.js, cambia tú mismo las importaciones y añade el plugin de Intlayer de tu bundler (`withIntlayer` de `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Con Astro, usa la integración de `astro-intlayer/compat`. Sustituye a `intlayer()` y al plugin de Vite, y tus imports de `react-intl` quedan tal cual:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Qué hace bajo el capó

Conservas tu `IntlProvider`, sin su prop `messages`: el build extrae las claves y los mensajes vienen de los diccionarios de Intlayer en tiempo de ejecución. Las importaciones que sigan como `react-intl` conservan sus tipos: importa desde `@intlayer/react-intl` para tipar los id de los mensajes.

- **ICU MessageFormat:** Intlayer utiliza el resolvedor `resolveMessage(..., 'icu')` que soporta completamente pluralización ICU, selección, formateo de fechas/números y etiquetas de texto rico nativamente.
- **Llamadores de método y JSX:** `intl.formatMessage({ id: 'a.b' })` y `<FormattedMessage id="a.b">` son identificados por los plugins del compilador de Intlayer (`@intlayer/babel` / `@intlayer/swc`), convirtiendo claves con puntos planos para que el primer segmento se resuelva correctamente a la clave del diccionario de Intlayer.
- **Formateadores:** `<FormattedNumber>`, `<FormattedDate>`, etc., se puenten a los `core/formatters` nativos usando `Intl`.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

Para una configuración paso a paso, lee la [guía de migración de react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-intl_to_intlayer.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar mis archivos `lang/en.json` de react-intl?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "react-intl"`, apuntando a archivos como `./src/lang/${locale}.json`. El primer segmento de cada id se convierte en un diccionario de Intlayer, así que `home.title` vive en el diccionario `home`. Cuando Intlayer vuelve a escribir las traducciones, el archivo conserva su estructura plana.

</Question>

<Question title="¿`createIntl` funciona fuera de los componentes de React con Intlayer?">

Sí. `createIntl` de `@intlayer/react-intl` devuelve un `IntlShape` respaldado por los diccionarios compilados, que puedes usar en una ruta de servidor o en una utilidad. Los argumentos `messages` y `cache` se aceptan pero no se usan.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="¿Siguen aplicándose `formats`, `defaultRichTextElements` y `onError`?">

Sí. Sigue pasándolos a `IntlProvider` o `createIntl`, junto con `timeZone`: se aplican a todos los mensajes y formateadores. `messages` y `onWarn` se aceptan por compatibilidad de la API y no hacen nada, ya que Intlayer carga los mensajes desde sus propios diccionarios. Quita los imports de JSON que usabas para alimentar `messages`, para que queden fuera del bundle.

</Question>

</FAQ>
