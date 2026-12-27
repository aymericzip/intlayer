---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar de Lingui a Intlayer"
description: "Aprende cómo migrar tu aplicación desde Lingui a Intlayer usando el adaptador de compatibilidad."
keywords:
  - lingui
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Se añadió la configuración de Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Migrar de Lingui a Intlayer

Al pasar de Lingui a Intlayer conservas tu flujo de trabajo con macros: las macros se mantienen y la compilación JSON de Intlayer sirve los mensajes.

## Qué hacer

Para comenzar, inicializa Intlayer en tu proyecto:

```bash
npx intlayer init --interactive
```

Esto crea tu `intlayer.config.ts`. Mantén `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` en tu build, ejecutándose _antes_ del compilador de Intlayer. Luego añade `lingui()` de `@intlayer/lingui/plugin` a tu configuración de Vite: crea los alias de `@lingui/core` y `@lingui/react` hacia `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Con Astro, usa la integración de `astro-intlayer/compat`. Sustituye a `intlayer()` y al plugin de Vite, y tus imports de `@lingui/*` quedan tal cual:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Qué hace bajo el capó

Lingui utiliza macros (como `` t`Hello ${name}` `` y `<Trans>`) que se compilan en llamadas de runtime como `i18n._(id, values)`.

Bajo el capó:

- **Macros:** Se compilan como antes, así que tu código fuente no cambia.
- **Traducción de runtime:** El `i18n._()` con alias lee los diccionarios de Intlayer, generados a partir de tus catálogos por una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). Usa ids de mensaje explícitos: los ids generados a partir del texto fuente no se resuelven en los catálogos.
- **Capacidades ICU:** El parser ICU de Intlayer gestiona plural, select y las demás variantes ICU, con el mismo resultado renderizado.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

Para una configuración paso a paso, lee la [guía de migración de Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_lingui_to_intlayer.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar mis catálogos `.po` de Lingui con Intlayer?">

Sí. Declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "lingui"`. Un archivo como `locales/en/messages.po` se convierte en el diccionario `messages`, y los catálogos JSON de `@lingui/format-json` funcionan con la misma regla.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="¿`i18n.load()` sigue funcionando después de cambiar a `@intlayer/lingui`?">

Sí, como fallback. Los mensajes pasados a `i18n.load()` o `loadAndActivate()` se usan cuando un id no está en los diccionarios compilados, que tienen prioridad. Esos catálogos siguen incluyéndose en tu bundle y el adaptador muestra una advertencia en desarrollo, así que quita los imports cuando tu regla de contenido los cubra.

</Question>

<Question title="¿Por qué mi aplicación muestra el mensaje original en lugar de la traducción?">

No se encontró el id, así que el adaptador recurre al `message` escrito en tu código y después al id. La causa habitual es un id generado a partir del texto original. Da a cada mensaje un id explícito que coincida con tu catálogo, como `t({ id: "hero.title", message: "Welcome" })` o `<Trans id="hero.title">`.

</Question>

</FAQ>
